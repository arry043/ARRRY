-- Migration 10 (Phase-14C Revision): Replace mandatory TOTP MFA (AAL2) with
-- verified Email OTP-only owner authorization at the database boundary.

-- 1. Verify trusted JWT authentication method reference (amr) contains 'otp'
CREATE OR REPLACE FUNCTION private.has_owner_email_otp_assurance()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    COALESCE((auth.jwt() ->> 'role') = 'authenticated', false)
    AND NOT COALESCE((auth.jwt() ->> 'is_anonymous')::boolean, false)
    AND EXISTS (
      SELECT 1
      FROM jsonb_array_elements(COALESCE(auth.jwt() -> 'amr', '[]'::jsonb)) AS entry
      WHERE (
        jsonb_typeof(entry) = 'object'
        AND entry ->> 'method' = 'otp'
      ) OR (
        jsonb_typeof(entry) = 'string'
        AND entry #>> '{}' = 'otp'
      )
    );
$$;

REVOKE ALL ON FUNCTION private.has_owner_email_otp_assurance() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_owner_email_otp_assurance() TO authenticated;

-- 2. Replace table RLS policies to require active owner + Email OTP assurance
DROP POLICY IF EXISTS resource_categories_owner_all ON public.resource_categories;
CREATE POLICY resource_categories_owner_all ON public.resource_categories
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resources_owner_all ON public.resources;
CREATE POLICY resources_owner_all ON public.resources
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS affiliate_programs_owner_all ON public.affiliate_programs;
CREATE POLICY affiliate_programs_owner_all ON public.affiliate_programs
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_links_owner_all ON public.resource_links;
CREATE POLICY resource_links_owner_all ON public.resource_links
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_views_owner_read ON public.resource_views;
CREATE POLICY resource_views_owner_read ON public.resource_views
  FOR SELECT
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_clicks_owner_read ON public.resource_clicks;
CREATE POLICY resource_clicks_owner_read ON public.resource_clicks
  FOR SELECT
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS admin_audit_logs_owner_read ON public.admin_audit_logs;
CREATE POLICY admin_audit_logs_owner_read ON public.admin_audit_logs
  FOR SELECT
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_slug_history_owner_all ON public.resource_slug_history;
CREATE POLICY resource_slug_history_owner_all ON public.resource_slug_history
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

-- 3. Replace Storage RLS policies to require active owner + Email OTP assurance
DROP POLICY IF EXISTS resource_drafts_owner_read ON storage.objects;
CREATE POLICY resource_drafts_owner_read ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'resource-drafts' AND private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_drafts_owner_insert ON storage.objects;
CREATE POLICY resource_drafts_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'resource-drafts' AND private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_drafts_owner_update ON storage.objects;
CREATE POLICY resource_drafts_owner_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'resource-drafts' AND private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_drafts_owner_delete ON storage.objects;
CREATE POLICY resource_drafts_owner_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'resource-drafts' AND private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_assets_owner_insert ON storage.objects;
CREATE POLICY resource_assets_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'resource-assets' AND private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_assets_owner_update ON storage.objects;
CREATE POLICY resource_assets_owner_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'resource-assets' AND private.is_active_owner() AND private.has_owner_email_otp_assurance());

DROP POLICY IF EXISTS resource_assets_owner_delete ON storage.objects;
CREATE POLICY resource_assets_owner_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'resource-assets' AND private.is_active_owner() AND private.has_owner_email_otp_assurance());

-- 4. Update record_owner_login() for Email OTP-only owner sessions and revoke legacy MFA helpers
CREATE OR REPLACE FUNCTION public.record_owner_login()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_email_otp_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized: active owner with Email OTP assurance required';
  END IF;

  UPDATE public.admin_users
  SET last_login_at = timezone('utc', now())
  WHERE id = auth.uid()
    AND role = 'owner'
    AND is_active = true;
END;
$$;

REVOKE ALL ON FUNCTION public.record_owner_login() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_owner_login() TO authenticated;

REVOKE ALL ON FUNCTION public.complete_owner_mfa_bootstrap() FROM PUBLIC, authenticated;
REVOKE ALL ON FUNCTION private.has_owner_mfa_assurance() FROM PUBLIC, authenticated;
