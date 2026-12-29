-- Migration 07 (Phase-03 Correction): Enforce AAL2 MFA on analytics & audit logs,
-- and add controlled MFA bootstrap window on admin_users.

-- 1. Restrict resource_views, resource_clicks, and admin_audit_logs to AAL2 owner
DROP POLICY IF EXISTS resource_views_owner_read ON public.resource_views;
CREATE POLICY resource_views_owner_read ON public.resource_views
  FOR SELECT
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_mfa_assurance());

DROP POLICY IF EXISTS resource_clicks_owner_read ON public.resource_clicks;
CREATE POLICY resource_clicks_owner_read ON public.resource_clicks
  FOR SELECT
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_mfa_assurance());

DROP POLICY IF EXISTS admin_audit_logs_owner_read ON public.admin_audit_logs;
CREATE POLICY admin_audit_logs_owner_read ON public.admin_audit_logs
  FOR SELECT
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_mfa_assurance());

-- 2. Controlled initial MFA bootstrap window on admin_users
ALTER TABLE public.admin_users
  ADD COLUMN IF NOT EXISTS mfa_bootstrap_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS mfa_enrolled_at timestamptz;

-- Close MFA bootstrap window after the owner's first AAL2 TOTP verification
CREATE OR REPLACE FUNCTION public.complete_owner_mfa_bootstrap()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_mfa_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized: active owner with AAL2 assurance required';
  END IF;

  UPDATE public.admin_users
  SET
    mfa_bootstrap_enabled = false,
    mfa_enrolled_at = COALESCE(mfa_enrolled_at, timezone('utc', now())),
    last_login_at = timezone('utc', now())
  WHERE id = auth.uid()
    AND role = 'owner'
    AND is_active = true;
END;
$$;

-- Record owner AAL2 login timestamp
CREATE OR REPLACE FUNCTION public.record_owner_login()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_mfa_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized: active owner with AAL2 assurance required';
  END IF;

  UPDATE public.admin_users
  SET last_login_at = timezone('utc', now())
  WHERE id = auth.uid()
    AND role = 'owner'
    AND is_active = true;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_owner_mfa_bootstrap() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.record_owner_login() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_owner_mfa_bootstrap() TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_owner_login() TO authenticated;
