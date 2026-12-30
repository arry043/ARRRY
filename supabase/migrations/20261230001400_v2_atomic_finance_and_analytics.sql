-- Migration 14 (Phase-15B): Database-level unlimited financial aggregation,
-- atomic payout reconciliation & reversal, atomic CSV import, and V2 engagement summary.

-- 1. Unlimited database-level financial summary (respects RLS; never capped at 200/500 rows)
CREATE OR REPLACE FUNCTION public.get_v2_earnings_summary()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_reporting_currency text := 'INR';
  v_now timestamptz := timezone('utc', now());
  v_cur_month_start timestamptz := date_trunc('month', v_now);
  v_prev_month_start timestamptz := date_trunc('month', v_now) - interval '1 month';
  v_year_start timestamptz := date_trunc('year', v_now);
  v_pending numeric(14, 2) := 0;
  v_confirmed numeric(14, 2) := 0;
  v_settled numeric(14, 2) := 0;
  v_reversed numeric(14, 2) := 0;
  v_cur_month numeric(14, 2) := 0;
  v_prev_month numeric(14, 2) := 0;
  v_ytd numeric(14, 2) := 0;
  v_lifetime numeric(14, 2) := 0;
  v_payouts_received numeric(14, 2) := 0;
  v_fees_base numeric(14, 2) := 0;
  v_net_received numeric(14, 2) := 0;
  v_outstanding numeric(14, 2) := 0;
  v_tx_total bigint := 0;
  v_payout_total bigint := 0;
  v_by_currency jsonb := '[]'::jsonb;
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_email_otp_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT COALESCE(rs.default_reporting_currency, 'INR')
  INTO v_reporting_currency
  FROM public.resource_settings rs
  WHERE rs.id = 1;

  SELECT
    COUNT(*),
    COALESCE(SUM(t.base_currency_amount) FILTER (WHERE t.status = 'pending'), 0),
    COALESCE(SUM(t.base_currency_amount) FILTER (WHERE t.status IN ('confirmed', 'partially_settled', 'settled')), 0),
    COALESCE(SUM(t.base_currency_amount) FILTER (WHERE t.status = 'settled'), 0),
    COALESCE(SUM(ABS(t.base_currency_amount)) FILTER (WHERE t.status = 'reversed'), 0),
    COALESCE(SUM(t.base_currency_amount) FILTER (WHERE t.status IN ('confirmed', 'partially_settled', 'settled') AND t.transaction_date >= v_cur_month_start), 0),
    COALESCE(SUM(t.base_currency_amount) FILTER (WHERE t.status IN ('confirmed', 'partially_settled', 'settled') AND t.transaction_date >= v_prev_month_start AND t.transaction_date < v_cur_month_start), 0),
    COALESCE(SUM(t.base_currency_amount) FILTER (WHERE t.status IN ('confirmed', 'partially_settled', 'settled') AND t.transaction_date >= v_year_start), 0),
    COALESCE(SUM(t.base_currency_amount) FILTER (WHERE t.status IN ('confirmed', 'partially_settled', 'settled')), 0)
  INTO
    v_tx_total,
    v_pending,
    v_confirmed,
    v_settled,
    v_reversed,
    v_cur_month,
    v_prev_month,
    v_ytd,
    v_lifetime
  FROM public.affiliate_transactions t;

  SELECT
    COUNT(*),
    COALESCE(SUM(p.base_currency_amount) FILTER (WHERE p.status = 'received'), 0),
    COALESCE(SUM(ROUND((p.fees + p.withholding_amount) * p.exchange_rate, 2)) FILTER (WHERE p.status = 'received'), 0),
    COALESCE(SUM(ROUND((p.gross_amount - p.fees - p.withholding_amount) * p.exchange_rate, 2)) FILTER (WHERE p.status = 'received'), 0)
  INTO
    v_payout_total,
    v_payouts_received,
    v_fees_base,
    v_net_received
  FROM public.affiliate_payouts p;

  -- Exact outstanding confirmed balance: confirmed/partially_settled/settled minus allocated items on non-reversed payouts
  SELECT GREATEST(
    0,
    v_confirmed - COALESCE((
      SELECT SUM(api.allocated_base_amount)
      FROM public.affiliate_payout_items api
      INNER JOIN public.affiliate_payouts ap ON ap.id = api.payout_id
      WHERE ap.status NOT IN ('reversed', 'cancelled', 'failed')
    ), 0)
  )
  INTO v_outstanding;

  SELECT COALESCE(jsonb_agg(row_to_json(c)), '[]'::jsonb)
  INTO v_by_currency
  FROM (
    SELECT
      t.currency,
      ROUND(SUM(t.commission_amount), 2) AS "originalTotal",
      COUNT(*) AS count
    FROM public.affiliate_transactions t
    GROUP BY t.currency
    ORDER BY t.currency
  ) c;

  RETURN jsonb_build_object(
    'reportingCurrency', v_reporting_currency,
    'pendingBase', v_pending,
    'confirmedBase', v_confirmed,
    'settledBase', v_settled,
    'reversedBase', v_reversed,
    'outstandingConfirmedBase', v_outstanding,
    'totalPayoutsReceivedBase', v_payouts_received,
    'totalFeesBase', v_fees_base,
    'netReceivedBase', v_net_received,
    'currentMonthBase', v_cur_month,
    'previousMonthBase', v_prev_month,
    'ytdBase', v_ytd,
    'lifetimeEarnedBase', v_lifetime,
    'transactionCount', v_tx_total,
    'payoutCount', v_payout_total,
    'byCurrency', v_by_currency
  );
END;
$$;

-- 2. Atomic Payout + Reconciliation Items Creation (rolls back payout on any allocation failure)
CREATE OR REPLACE FUNCTION public.create_payout_atomic(
  p_affiliate_program_id uuid,
  p_external_payout_reference text,
  p_payout_date timestamptz,
  p_gross_amount numeric,
  p_fees numeric,
  p_withholding_amount numeric,
  p_currency char(3),
  p_exchange_rate numeric,
  p_exchange_rate_source text,
  p_exchange_rate_date date,
  p_base_currency char(3),
  p_base_currency_amount numeric,
  p_payment_method text,
  p_status text,
  p_notes text,
  p_allocations jsonb DEFAULT '[]'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_payout_id uuid;
  v_item jsonb;
  v_tx_id uuid;
  v_alloc_amt numeric(14, 2);
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_email_otp_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.affiliate_payouts (
    affiliate_program_id,
    external_payout_reference,
    payout_date,
    gross_amount,
    fees,
    withholding_amount,
    currency,
    exchange_rate,
    exchange_rate_source,
    exchange_rate_date,
    base_currency,
    base_currency_amount,
    payment_method,
    status,
    notes
  ) VALUES (
    p_affiliate_program_id,
    nullif(btrim(p_external_payout_reference), ''),
    p_payout_date,
    p_gross_amount,
    p_fees,
    p_withholding_amount,
    p_currency,
    p_exchange_rate,
    nullif(btrim(p_exchange_rate_source), ''),
    p_exchange_rate_date,
    p_base_currency,
    p_base_currency_amount,
    p_payment_method,
    p_status,
    nullif(btrim(p_notes), '')
  )
  RETURNING id INTO v_payout_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(COALESCE(p_allocations, '[]'::jsonb))
  LOOP
    v_tx_id := (v_item ->> 'transactionId')::uuid;
    v_alloc_amt := (v_item ->> 'allocatedBaseAmount')::numeric(14, 2);

    INSERT INTO public.affiliate_payout_items (
      payout_id,
      transaction_id,
      allocated_base_amount
    ) VALUES (
      v_payout_id,
      v_tx_id,
      v_alloc_amt
    );
  END LOOP;

  RETURN v_payout_id;
END;
$$;

-- 3. Atomic Payout Reversal (restores allocated transaction statuses accurately)
CREATE OR REPLACE FUNCTION public.reverse_affiliate_payout(
  p_payout_id uuid,
  p_reason text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_cur_status text;
  v_tx_id uuid;
  v_remaining_alloc numeric(14, 2);
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_email_otp_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT status INTO v_cur_status
  FROM public.affiliate_payouts
  WHERE id = p_payout_id
  FOR UPDATE;

  IF v_cur_status IS NULL THEN
    RAISE EXCEPTION 'Payout not found';
  END IF;
  IF v_cur_status = 'reversed' THEN
    RAISE EXCEPTION 'Payout is already reversed';
  END IF;

  UPDATE public.affiliate_payouts
  SET
    status = 'reversed',
    notes = CASE
      WHEN nullif(btrim(p_reason), '') IS NOT NULL
      THEN COALESCE(notes || E'\n', '') || 'Reversed: ' || btrim(p_reason)
      ELSE notes
    END
  WHERE id = p_payout_id;

  -- Remove allocations for this reversed payout and recompute each affected transaction status
  FOR v_tx_id IN
    SELECT transaction_id FROM public.affiliate_payout_items WHERE payout_id = p_payout_id
  LOOP
    DELETE FROM public.affiliate_payout_items
    WHERE payout_id = p_payout_id AND transaction_id = v_tx_id;

    SELECT COALESCE(SUM(allocated_base_amount), 0)
    INTO v_remaining_alloc
    FROM public.affiliate_payout_items
    WHERE transaction_id = v_tx_id;

    UPDATE public.affiliate_transactions
    SET status = CASE
      WHEN v_remaining_alloc > 0 THEN 'partially_settled'
      ELSE 'confirmed'
    END
    WHERE id = v_tx_id AND status IN ('settled', 'partially_settled');
  END LOOP;
END;
$$;

-- 4. Atomic Transactional CSV Import (all-or-nothing on validation/DB error; skips exact external ID duplicates)
CREATE OR REPLACE FUNCTION public.import_affiliate_transactions_atomic(p_rows jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_item jsonb;
  v_inserted integer := 0;
  v_skipped integer := 0;
  v_ext_id text;
  v_prog_id uuid;
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_email_otp_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(COALESCE(p_rows, '[]'::jsonb))
  LOOP
    v_prog_id := (v_item ->> 'affiliate_program_id')::uuid;
    v_ext_id := nullif(btrim(v_item ->> 'external_transaction_id'), '');

    IF v_ext_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM public.affiliate_transactions
      WHERE affiliate_program_id = v_prog_id AND external_transaction_id = v_ext_id
    ) THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    INSERT INTO public.affiliate_transactions (
      affiliate_program_id,
      resource_id,
      external_transaction_id,
      transaction_date,
      transaction_type,
      commission_amount,
      currency,
      exchange_rate,
      base_currency,
      base_currency_amount,
      status,
      source,
      notes
    ) VALUES (
      v_prog_id,
      nullif(v_item ->> 'resource_id', '')::uuid,
      v_ext_id,
      (v_item ->> 'transaction_date')::timestamptz,
      COALESCE(v_item ->> 'transaction_type', 'commission'),
      (v_item ->> 'commission_amount')::numeric(14, 2),
      v_item ->> 'currency',
      (v_item ->> 'exchange_rate')::numeric(14, 6),
      v_item ->> 'base_currency',
      (v_item ->> 'base_currency_amount')::numeric(14, 2),
      COALESCE(v_item ->> 'status', 'pending'),
      'csv_import',
      nullif(btrim(v_item ->> 'notes'), '')
    );
    v_inserted := v_inserted + 1;
  END LOOP;

  RETURN jsonb_build_object(
    'insertedCount', v_inserted,
    'skippedDuplicateCount', v_skipped
  );
END;
$$;

-- 5. V2 Engagement Summary RPC for Advanced Analytics
CREATE OR REPLACE FUNCTION public.get_v2_engagement_summary(
  p_start timestamptz,
  p_end timestamptz
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_email_otp_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT jsonb_build_object(
    'collectionViews', COUNT(*) FILTER (WHERE event_type = 'collection_view'),
    'offerViews', COUNT(*) FILTER (WHERE event_type = 'offer_view'),
    'couponCopies', COUNT(*) FILTER (WHERE event_type = 'coupon_copy'),
    'collectionResourceClicks', COUNT(*) FILTER (WHERE event_type = 'collection_resource_click'),
    'offerRedemptionClicks', COUNT(*) FILTER (WHERE event_type = 'offer_redemption_click')
  )
  INTO v_result
  FROM public.resource_engagement_events
  WHERE occurred_at >= p_start AND occurred_at <= p_end;

  RETURN COALESCE(v_result, '{}'::jsonb);
END;
$$;

REVOKE ALL ON FUNCTION public.get_v2_earnings_summary() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.create_payout_atomic(uuid, text, timestamptz, numeric, numeric, numeric, char, numeric, text, date, char, numeric, text, text, text, jsonb) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.reverse_affiliate_payout(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.import_affiliate_transactions_atomic(jsonb) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_v2_engagement_summary(timestamptz, timestamptz) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.get_v2_earnings_summary() TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_payout_atomic(uuid, text, timestamptz, numeric, numeric, numeric, char, numeric, text, date, char, numeric, text, text, text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reverse_affiliate_payout(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.import_affiliate_transactions_atomic(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_v2_engagement_summary(timestamptz, timestamptz) TO authenticated;
