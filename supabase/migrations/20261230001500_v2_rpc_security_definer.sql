-- Phase-15B: Ensure V2 atomic finance & analytics RPCs run as SECURITY DEFINER
-- so authenticated owner sessions can evaluate private.is_active_owner() and
-- private.has_owner_email_otp_assurance() without exposing schema private.

ALTER FUNCTION public.get_v2_earnings_summary()
  SECURITY DEFINER
  SET search_path = public, private, auth, pg_temp;

ALTER FUNCTION public.create_payout_atomic(
  uuid, text, timestamptz, numeric, numeric, numeric, char(3), numeric, text, date, char(3), numeric, text, text, text, jsonb
)
  SECURITY DEFINER
  SET search_path = public, private, auth, pg_temp;

ALTER FUNCTION public.reverse_affiliate_payout(uuid, text)
  SECURITY DEFINER
  SET search_path = public, private, auth, pg_temp;

ALTER FUNCTION public.import_affiliate_transactions_atomic(jsonb)
  SECURITY DEFINER
  SET search_path = public, private, auth, pg_temp;

ALTER FUNCTION public.get_v2_engagement_summary(timestamptz, timestamptz)
  SECURITY DEFINER
  SET search_path = public, private, auth, pg_temp;
