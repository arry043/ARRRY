-- Migration 12 (Phase-15): V2 Additive Schema for Collections, Offers,
-- Affiliate Transactions, Payouts, Campaigns, Link Health, Relationships & Settings

-- 1. Additive extensions to existing V1 tables
ALTER TABLE public.affiliate_programs
  DROP CONSTRAINT IF EXISTS affiliate_programs_status_check;

ALTER TABLE public.affiliate_programs
  ADD CONSTRAINT affiliate_programs_status_check CHECK (
    status IN (
      'not_applied',
      'applied',
      'pending_approval',
      'approved',
      'active',
      'paused',
      'rejected',
      'expired',
      'terminated'
    )
  ),
  ADD COLUMN IF NOT EXISTS application_date timestamptz,
  ADD COLUMN IF NOT EXISTS recurring_duration text,
  ADD COLUMN IF NOT EXISTS minimum_payout numeric(12, 2) CHECK (minimum_payout IS NULL OR minimum_payout >= 0),
  ADD COLUMN IF NOT EXISTS payment_schedule text,
  ADD COLUMN IF NOT EXISTS allows_coupons boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS direct_link_required boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS last_review_date timestamptz;

ALTER TABLE public.resources
  ADD COLUMN IF NOT EXISTS faq jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS alternatives text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS secondary_tags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS last_reviewed_at timestamptz;

ALTER TABLE public.resource_views
  DROP CONSTRAINT IF EXISTS resource_views_page_type_check;

ALTER TABLE public.resource_views
  ADD CONSTRAINT resource_views_page_type_check CHECK (
    page_type IN ('listing', 'detail', 'category', 'collection', 'offer')
  );

ALTER TABLE public.resource_clicks
  DROP CONSTRAINT IF EXISTS resource_clicks_link_type_check;

ALTER TABLE public.resource_clicks
  ADD CONSTRAINT resource_clicks_link_type_check CHECK (
    link_type IN (
      'official_website',
      'affiliate_link',
      'documentation',
      'github_repo',
      'tutorial',
      'download',
      'promotional_offer',
      'offer_redemption',
      'coupon_copy',
      'collection_resource',
      'related_resource',
      'blog_to_resource',
      'portfolio_to_resource'
    )
  );

-- 2. Resource Collections
CREATE TABLE IF NOT EXISTS public.resource_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    AND char_length(slug) BETWEEN 2 AND 120
  ),
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 160),
  subtitle text CHECK (subtitle IS NULL OR char_length(subtitle) <= 220),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 500),
  introduction text,
  cover_image_path text,
  cover_image_alt text CHECK (cover_image_alt IS NULL OR char_length(cover_image_alt) <= 200),
  icon text NOT NULL DEFAULT 'Layers3' CHECK (char_length(trim(icon)) BETWEEN 1 AND 60),
  status text NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'scheduled', 'published', 'archived')
  ),
  is_featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 100 CHECK (sort_order >= 0),
  published_at timestamptz,
  archived_at timestamptz,
  seo_title text CHECK (seo_title IS NULL OR char_length(seo_title) <= 160),
  seo_description text CHECK (seo_description IS NULL OR char_length(seo_description) <= 320),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  CONSTRAINT resource_collections_pub_date_req CHECK (
    status NOT IN ('published', 'scheduled') OR published_at IS NOT NULL
  ),
  CONSTRAINT resource_collections_cover_alt_req CHECK (
    cover_image_path IS NULL OR (cover_image_alt IS NOT NULL AND char_length(trim(cover_image_alt)) >= 3)
  )
);

CREATE TRIGGER trg_resource_collections_updated_at
  BEFORE UPDATE ON public.resource_collections
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.collection_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.resource_collections(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  editorial_note text CHECK (editorial_note IS NULL OR char_length(editorial_note) <= 400),
  sort_order integer NOT NULL DEFAULT 100 CHECK (sort_order >= 0),
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (collection_id, resource_id)
);

CREATE INDEX IF NOT EXISTS collection_resources_order_idx
  ON public.collection_resources (collection_id, sort_order, created_at);

CREATE TRIGGER trg_collection_resources_updated_at
  BEFORE UPDATE ON public.collection_resources
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. Resource Offers & Coupons
CREATE TABLE IF NOT EXISTS public.resource_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  affiliate_program_id uuid REFERENCES public.affiliate_programs(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE CHECK (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    AND char_length(slug) BETWEEN 2 AND 120
  ),
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 160),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  offer_type text NOT NULL DEFAULT 'percentage_discount' CHECK (
    offer_type IN (
      'percentage_discount',
      'fixed_discount',
      'free_trial',
      'free_credits',
      'extended_trial',
      'student_discount',
      'lifetime_deal',
      'seasonal_promotion',
      'bundle_offer',
      'other'
    )
  ),
  discount_type text NOT NULL DEFAULT 'percentage' CHECK (
    discount_type IN ('percentage', 'fixed', 'trial', 'credits', 'none')
  ),
  discount_value numeric(12, 2) CHECK (discount_value IS NULL OR discount_value >= 0),
  currency char(3) CHECK (currency IS NULL OR currency ~ '^[A-Z]{3}$'),
  coupon_code text CHECK (
    coupon_code IS NULL OR (char_length(trim(coupon_code)) BETWEEN 2 AND 64 AND coupon_code !~ '\s')
  ),
  destination_url text NOT NULL CHECK (destination_url ~ '^https://'),
  redemption_instructions text CHECK (
    redemption_instructions IS NULL OR char_length(redemption_instructions) <= 600
  ),
  terms text CHECK (terms IS NULL OR char_length(terms) <= 1000),
  terms_url text CHECK (terms_url IS NULL OR terms_url ~ '^https://'),
  eligibility text CHECK (eligibility IS NULL OR char_length(eligibility) <= 240),
  starts_at timestamptz,
  expires_at timestamptz,
  status text NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'scheduled', 'active', 'paused', 'expired', 'archived')
  ),
  is_featured boolean NOT NULL DEFAULT false,
  last_verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT resource_offers_valid_period CHECK (
    starts_at IS NULL OR expires_at IS NULL OR expires_at > starts_at
  ),
  CONSTRAINT resource_offers_pct_bounds CHECK (
    discount_type <> 'percentage' OR discount_value IS NULL OR (discount_value > 0 AND discount_value <= 100)
  ),
  CONSTRAINT resource_offers_fixed_bounds CHECK (
    discount_type <> 'fixed' OR (discount_value IS NOT NULL AND discount_value > 0 AND currency IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS resource_offers_resource_status_idx
  ON public.resource_offers (resource_id, status, expires_at);

CREATE TRIGGER trg_resource_offers_updated_at
  BEFORE UPDATE ON public.resource_offers
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Campaigns
CREATE TABLE IF NOT EXISTS public.resource_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 140),
  slug text NOT NULL UNIQUE CHECK (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    AND char_length(slug) BETWEEN 2 AND 120
  ),
  resource_id uuid REFERENCES public.resources(id) ON DELETE SET NULL,
  collection_id uuid REFERENCES public.resource_collections(id) ON DELETE SET NULL,
  offer_id uuid REFERENCES public.resource_offers(id) ON DELETE SET NULL,
  utm_source text NOT NULL CHECK (char_length(trim(utm_source)) BETWEEN 1 AND 80),
  utm_medium text NOT NULL CHECK (char_length(trim(utm_medium)) BETWEEN 1 AND 80),
  utm_campaign text NOT NULL CHECK (char_length(trim(utm_campaign)) BETWEEN 1 AND 120),
  utm_content text CHECK (utm_content IS NULL OR char_length(utm_content) <= 120),
  utm_term text CHECK (utm_term IS NULL OR char_length(utm_term) <= 120),
  destination_path text NOT NULL CHECK (destination_path ~ '^/'),
  status text NOT NULL DEFAULT 'active' CHECK (
    status IN ('draft', 'active', 'paused', 'completed', 'archived')
  ),
  starts_at timestamptz,
  ends_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT resource_campaigns_valid_dates CHECK (
    starts_at IS NULL OR ends_at IS NULL OR ends_at >= starts_at
  )
);

CREATE TRIGGER trg_resource_campaigns_updated_at
  BEFORE UPDATE ON public.resource_campaigns
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 5. Affiliate Transactions (Exact numeric accounting)
CREATE TABLE IF NOT EXISTS public.affiliate_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_program_id uuid NOT NULL REFERENCES public.affiliate_programs(id) ON DELETE RESTRICT,
  resource_id uuid REFERENCES public.resources(id) ON DELETE SET NULL,
  resource_link_id uuid REFERENCES public.resource_links(id) ON DELETE SET NULL,
  campaign_id uuid REFERENCES public.resource_campaigns(id) ON DELETE SET NULL,
  external_transaction_id text CHECK (
    external_transaction_id IS NULL OR char_length(trim(external_transaction_id)) BETWEEN 1 AND 120
  ),
  transaction_date timestamptz NOT NULL DEFAULT timezone('utc', now()),
  conversion_date timestamptz,
  transaction_type text NOT NULL DEFAULT 'commission' CHECK (
    transaction_type IN ('commission', 'bonus', 'adjustment', 'reversal')
  ),
  order_amount numeric(14, 2) CHECK (order_amount IS NULL OR order_amount >= 0),
  commission_amount numeric(14, 2) NOT NULL,
  currency char(3) NOT NULL DEFAULT 'USD' CHECK (currency ~ '^[A-Z]{3}$'),
  exchange_rate numeric(14, 6) NOT NULL DEFAULT 1.000000 CHECK (exchange_rate > 0),
  exchange_rate_source text CHECK (exchange_rate_source IS NULL OR char_length(exchange_rate_source) <= 80),
  exchange_rate_date date,
  base_currency char(3) NOT NULL DEFAULT 'INR' CHECK (base_currency ~ '^[A-Z]{3}$'),
  base_currency_amount numeric(14, 2) NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'confirmed', 'rejected', 'reversed', 'partially_settled', 'settled')
  ),
  confirmation_date timestamptz,
  reversal_date timestamptz,
  source text NOT NULL DEFAULT 'manual' CHECK (
    source IN ('manual', 'csv_import', 'api', 'webhook')
  ),
  notes text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE UNIQUE INDEX IF NOT EXISTS affiliate_transactions_prog_ext_id_uniq
  ON public.affiliate_transactions (affiliate_program_id, external_transaction_id)
  WHERE external_transaction_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS affiliate_transactions_status_date_idx
  ON public.affiliate_transactions (status, transaction_date DESC);

CREATE TRIGGER trg_affiliate_transactions_updated_at
  BEFORE UPDATE ON public.affiliate_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6. Affiliate Payouts & Payout Reconciliation Items
CREATE TABLE IF NOT EXISTS public.affiliate_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_program_id uuid NOT NULL REFERENCES public.affiliate_programs(id) ON DELETE RESTRICT,
  external_payout_reference text CHECK (
    external_payout_reference IS NULL OR char_length(trim(external_payout_reference)) BETWEEN 1 AND 120
  ),
  payout_date timestamptz NOT NULL DEFAULT timezone('utc', now()),
  gross_amount numeric(14, 2) NOT NULL CHECK (gross_amount >= 0),
  fees numeric(14, 2) NOT NULL DEFAULT 0 CHECK (fees >= 0),
  withholding_amount numeric(14, 2) NOT NULL DEFAULT 0 CHECK (withholding_amount >= 0),
  net_amount numeric(14, 2) GENERATED ALWAYS AS (gross_amount - fees - withholding_amount) STORED,
  currency char(3) NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  exchange_rate numeric(14, 6) NOT NULL DEFAULT 1.000000 CHECK (exchange_rate > 0),
  exchange_rate_source text CHECK (exchange_rate_source IS NULL OR char_length(exchange_rate_source) <= 80),
  exchange_rate_date date,
  base_currency char(3) NOT NULL DEFAULT 'INR' CHECK (base_currency ~ '^[A-Z]{3}$'),
  base_currency_amount numeric(14, 2) NOT NULL CHECK (base_currency_amount >= 0),
  payment_method text NOT NULL DEFAULT 'bank_transfer' CHECK (
    char_length(trim(payment_method)) BETWEEN 2 AND 60
  ),
  status text NOT NULL DEFAULT 'expected' CHECK (
    status IN ('expected', 'processing', 'received', 'failed', 'cancelled', 'reversed')
  ),
  attachment_path text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT affiliate_payouts_non_negative_net CHECK (gross_amount >= fees + withholding_amount)
);

CREATE UNIQUE INDEX IF NOT EXISTS affiliate_payouts_prog_ref_uniq
  ON public.affiliate_payouts (affiliate_program_id, external_payout_reference)
  WHERE external_payout_reference IS NOT NULL;

CREATE TRIGGER trg_affiliate_payouts_updated_at
  BEFORE UPDATE ON public.affiliate_payouts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.affiliate_payout_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payout_id uuid NOT NULL REFERENCES public.affiliate_payouts(id) ON DELETE CASCADE,
  transaction_id uuid NOT NULL REFERENCES public.affiliate_transactions(id) ON DELETE RESTRICT,
  allocated_base_amount numeric(14, 2) NOT NULL CHECK (allocated_base_amount > 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (payout_id, transaction_id)
);

-- Prevent over-allocation beyond confirmed base_currency_amount and prevent deleting settled transactions
CREATE OR REPLACE FUNCTION private.validate_payout_allocation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_tx_amount numeric(14, 2);
  v_tx_status text;
  v_already_allocated numeric(14, 2);
BEGIN
  SELECT t.base_currency_amount, t.status
  INTO v_tx_amount, v_tx_status
  FROM public.affiliate_transactions t
  WHERE t.id = NEW.transaction_id
  FOR UPDATE;

  IF v_tx_status IS NULL THEN
    RAISE EXCEPTION 'Transaction not found';
  END IF;

  IF v_tx_status NOT IN ('confirmed', 'partially_settled') THEN
    RAISE EXCEPTION 'Only confirmed or partially settled transactions can be allocated to payouts';
  END IF;

  SELECT COALESCE(SUM(api.allocated_base_amount), 0)
  INTO v_already_allocated
  FROM public.affiliate_payout_items api
  WHERE api.transaction_id = NEW.transaction_id
    AND api.id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);

  IF v_already_allocated + NEW.allocated_base_amount > v_tx_amount THEN
    RAISE EXCEPTION 'Allocation exceeds remaining outstanding commission balance';
  END IF;

  UPDATE public.affiliate_transactions
  SET status = CASE
    WHEN v_already_allocated + NEW.allocated_base_amount >= v_tx_amount THEN 'settled'
    ELSE 'partially_settled'
  END
  WHERE id = NEW.transaction_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_payout_allocation
  BEFORE INSERT OR UPDATE ON public.affiliate_payout_items
  FOR EACH ROW
  EXECUTE FUNCTION private.validate_payout_allocation();

-- 7. Link Health Checks
CREATE TABLE IF NOT EXISTS public.resource_link_health_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_link_id uuid NOT NULL REFERENCES public.resource_links(id) ON DELETE CASCADE,
  checked_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  result text NOT NULL CHECK (
    result IN ('healthy', 'redirected', 'broken', 'timeout', 'blocked', 'unverified')
  ),
  http_status integer,
  response_time_ms integer CHECK (response_time_ms IS NULL OR response_time_ms >= 0),
  failure_reason text,
  consecutive_failures integer NOT NULL DEFAULT 0 CHECK (consecutive_failures >= 0),
  next_check_at timestamptz
);

CREATE INDEX IF NOT EXISTS resource_link_health_latest_idx
  ON public.resource_link_health_checks (resource_link_id, checked_at DESC);

-- 8. Resource Relationships
CREATE TABLE IF NOT EXISTS public.resource_relationships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  target_resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  relationship_type text NOT NULL CHECK (
    relationship_type IN ('alternative', 'complementary', 'upgrade', 'prerequisite')
  ),
  sort_order integer NOT NULL DEFAULT 100 CHECK (sort_order >= 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT resource_relationships_no_self CHECK (source_resource_id <> target_resource_id),
  UNIQUE (source_resource_id, target_resource_id, relationship_type)
);

-- 9. Singleton Resource Settings
CREATE TABLE IF NOT EXISTS public.resource_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  default_reporting_currency char(3) NOT NULL DEFAULT 'INR' CHECK (default_reporting_currency ~ '^[A-Z]{3}$'),
  owner_timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  review_interval_days integer NOT NULL DEFAULT 90 CHECK (review_interval_days BETWEEN 7 AND 730),
  analytics_retention_days integer NOT NULL DEFAULT 365 CHECK (analytics_retention_days BETWEEN 30 AND 3650),
  offer_expiry_reminder_days integer NOT NULL DEFAULT 7 CHECK (offer_expiry_reminder_days BETWEEN 1 AND 90),
  default_listing_sort text NOT NULL DEFAULT 'recommended' CHECK (
    default_listing_sort IN ('recommended', 'recent', 'updated', 'alpha')
  ),
  disclosure_summary text NOT NULL DEFAULT 'Some outbound links may be affiliate links that earn a commission at no extra cost to you.',
  link_health_check_interval_hours integer NOT NULL DEFAULT 168 CHECK (link_health_check_interval_hours BETWEEN 6 AND 720),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

INSERT INTO public.resource_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TRIGGER trg_resource_settings_updated_at
  BEFORE UPDATE ON public.resource_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 10. Lightweight V2 Engagement Events (Collections, Offers, Coupons)
CREATE TABLE IF NOT EXISTS public.resource_engagement_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL CHECK (
    event_type IN (
      'collection_view',
      'offer_view',
      'coupon_copy',
      'collection_resource_click',
      'offer_redemption_click'
    )
  ),
  entity_id uuid,
  resource_id uuid REFERENCES public.resources(id) ON DELETE SET NULL,
  utm_source text CHECK (utm_source IS NULL OR char_length(utm_source) <= 100),
  utm_medium text CHECK (utm_medium IS NULL OR char_length(utm_medium) <= 100),
  utm_campaign text CHECK (utm_campaign IS NULL OR char_length(utm_campaign) <= 120),
  referrer_host text CHECK (referrer_host IS NULL OR char_length(referrer_host) <= 120),
  event_id uuid NOT NULL UNIQUE,
  occurred_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS resource_engagement_events_type_time_idx
  ON public.resource_engagement_events (event_type, occurred_at DESC);

-- 11. Audit Triggers on New V2 Entities
CREATE TRIGGER trg_audit_resource_collections
  AFTER INSERT OR UPDATE OR DELETE ON public.resource_collections
  FOR EACH ROW
  EXECUTE FUNCTION private.log_admin_mutation('collection');

CREATE TRIGGER trg_audit_resource_offers
  AFTER INSERT OR UPDATE OR DELETE ON public.resource_offers
  FOR EACH ROW
  EXECUTE FUNCTION private.log_admin_mutation('offer');

CREATE TRIGGER trg_audit_affiliate_transactions
  AFTER INSERT OR UPDATE OR DELETE ON public.affiliate_transactions
  FOR EACH ROW
  EXECUTE FUNCTION private.log_admin_mutation('affiliate_transaction');

CREATE TRIGGER trg_audit_affiliate_payouts
  AFTER INSERT OR UPDATE OR DELETE ON public.affiliate_payouts
  FOR EACH ROW
  EXECUTE FUNCTION private.log_admin_mutation('affiliate_payout');

CREATE TRIGGER trg_audit_resource_settings
  AFTER UPDATE ON public.resource_settings
  FOR EACH ROW
  EXECUTE FUNCTION private.log_admin_mutation('settings');
