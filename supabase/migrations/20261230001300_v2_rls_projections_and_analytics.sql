-- Migration 13 (Phase-15): RLS Policies, Safe Public Projections & V2 Engagement RPC

-- 1. Enable RLS on all new V2 tables
ALTER TABLE public.resource_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_payout_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_link_health_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_engagement_events ENABLE ROW LEVEL SECURITY;

-- 2. Revoke default public/anon/authenticated access; grant narrowly to authenticated for RLS-protected owner access
REVOKE ALL ON public.resource_collections FROM PUBLIC, anon;
REVOKE ALL ON public.collection_resources FROM PUBLIC, anon;
REVOKE ALL ON public.resource_offers FROM PUBLIC, anon;
REVOKE ALL ON public.resource_campaigns FROM PUBLIC, anon;
REVOKE ALL ON public.affiliate_transactions FROM PUBLIC, anon;
REVOKE ALL ON public.affiliate_payouts FROM PUBLIC, anon;
REVOKE ALL ON public.affiliate_payout_items FROM PUBLIC, anon;
REVOKE ALL ON public.resource_link_health_checks FROM PUBLIC, anon;
REVOKE ALL ON public.resource_relationships FROM PUBLIC, anon;
REVOKE ALL ON public.resource_settings FROM PUBLIC, anon;
REVOKE ALL ON public.resource_engagement_events FROM PUBLIC, anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.resource_collections TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.collection_resources TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resource_offers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resource_campaigns TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_payouts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.affiliate_payout_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resource_link_health_checks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resource_relationships TO authenticated;
GRANT SELECT, UPDATE ON public.resource_settings TO authenticated;
GRANT SELECT ON public.resource_engagement_events TO authenticated;

-- 3. Owner-only RLS policies (active owner + verified Email OTP assurance)
CREATE POLICY resource_collections_owner_all ON public.resource_collections
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY collection_resources_owner_all ON public.collection_resources
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY resource_offers_owner_all ON public.resource_offers
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY resource_campaigns_owner_all ON public.resource_campaigns
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY affiliate_transactions_owner_all ON public.affiliate_transactions
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY affiliate_payouts_owner_all ON public.affiliate_payouts
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY affiliate_payout_items_owner_all ON public.affiliate_payout_items
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY resource_link_health_checks_owner_all ON public.resource_link_health_checks
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY resource_relationships_owner_all ON public.resource_relationships
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY resource_settings_owner_read ON public.resource_settings
  FOR SELECT TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY resource_settings_owner_update ON public.resource_settings
  FOR UPDATE TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY resource_engagement_events_owner_read ON public.resource_engagement_events
  FOR SELECT TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance());

-- 4. Safe Public Projections (Zero private affiliate/financial/draft data)
CREATE OR REPLACE VIEW public.public_resource_collections AS
SELECT
  c.id,
  c.slug,
  c.title,
  c.subtitle,
  c.description,
  c.introduction,
  c.cover_image_path,
  c.cover_image_alt,
  c.icon,
  c.is_featured,
  c.sort_order,
  c.published_at,
  c.updated_at,
  c.seo_title,
  c.seo_description
FROM public.resource_collections c
WHERE c.archived_at IS NULL
  AND (
    c.status = 'published'
    OR (c.status = 'scheduled' AND c.published_at <= timezone('utc', now()))
  );

CREATE OR REPLACE VIEW public.public_collection_resources AS
SELECT
  cr.id,
  cr.collection_id,
  cr.resource_id,
  cr.editorial_note,
  cr.sort_order,
  cr.is_featured
FROM public.collection_resources cr
INNER JOIN public.public_resource_collections pc ON pc.id = cr.collection_id
INNER JOIN public.public_resources pr ON pr.id = cr.resource_id;

CREATE OR REPLACE VIEW public.public_resource_offers AS
SELECT
  o.id,
  o.resource_id,
  o.slug,
  o.title,
  o.description,
  o.offer_type,
  o.discount_type,
  o.discount_value,
  o.currency,
  o.coupon_code,
  o.destination_url,
  o.redemption_instructions,
  o.terms,
  o.terms_url,
  o.eligibility,
  o.starts_at,
  o.expires_at,
  o.is_featured,
  o.last_verified_at,
  o.updated_at,
  (
    o.affiliate_program_id IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.affiliate_programs ap
      WHERE ap.id = o.affiliate_program_id
        AND ap.status = 'active'
        AND ap.approval_confirmed = true
        AND ap.commission_enabled = true
        AND (ap.expires_at IS NULL OR ap.expires_at > timezone('utc', now()))
    )
  ) AS is_affiliate_eligible
FROM public.resource_offers o
INNER JOIN public.public_resources pr ON pr.id = o.resource_id
WHERE (
    o.status = 'active'
    OR (o.status = 'scheduled' AND o.starts_at IS NOT NULL AND o.starts_at <= timezone('utc', now()))
  )
  AND (o.starts_at IS NULL OR o.starts_at <= timezone('utc', now()))
  AND (o.expires_at IS NULL OR o.expires_at > timezone('utc', now()));

GRANT SELECT ON public.public_resource_collections TO anon, authenticated;
GRANT SELECT ON public.public_collection_resources TO anon, authenticated;
GRANT SELECT ON public.public_resource_offers TO anon, authenticated;

-- 5. Safe V2 Engagement Recorder RPC (idempotent on event_id; never exposes PII)
CREATE OR REPLACE FUNCTION public.record_resource_engagement(
  p_event_type text,
  p_entity_id uuid,
  p_resource_id uuid,
  p_event_id uuid,
  p_utm_source text DEFAULT NULL,
  p_utm_medium text DEFAULT NULL,
  p_utm_campaign text DEFAULT NULL,
  p_referrer_host text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_event_type NOT IN (
    'collection_view',
    'offer_view',
    'coupon_copy',
    'collection_resource_click',
    'offer_redemption_click'
  ) THEN
    RETURN false;
  END IF;

  INSERT INTO public.resource_engagement_events (
    event_type,
    entity_id,
    resource_id,
    utm_source,
    utm_medium,
    utm_campaign,
    referrer_host,
    event_id
  ) VALUES (
    p_event_type,
    p_entity_id,
    p_resource_id,
    left(nullif(btrim(p_utm_source), ''), 100),
    left(nullif(btrim(p_utm_medium), ''), 100),
    left(nullif(btrim(p_utm_campaign), ''), 120),
    left(nullif(btrim(p_referrer_host), ''), 120),
    p_event_id
  )
  ON CONFLICT (event_id) DO NOTHING;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.record_resource_engagement(text, uuid, uuid, uuid, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_resource_engagement(text, uuid, uuid, uuid, text, text, text, text) TO anon, authenticated;
