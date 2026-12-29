-- Migration 05: Row Level Security, explicit grants, and safe public projections

-- Enable RLS on all V1 application tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Revoke broad default privileges from public/anon/authenticated
REVOKE ALL ON TABLE public.admin_users FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.resource_categories FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.resources FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.affiliate_programs FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.resource_links FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.resource_views FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.resource_clicks FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.admin_audit_logs FROM PUBLIC, anon, authenticated;

-- Grant minimal table privileges to authenticated (gated by RLS)
GRANT SELECT ON TABLE public.admin_users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.resource_categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.resources TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.affiliate_programs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.resource_links TO authenticated;
GRANT SELECT ON TABLE public.resource_views TO authenticated;
GRANT SELECT ON TABLE public.resource_clicks TO authenticated;
GRANT SELECT ON TABLE public.admin_audit_logs TO authenticated;

-- 1. admin_users: restricted self-read only for active owner; no client writes
CREATE POLICY admin_users_self_read ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() AND is_active = true);

-- 2. resource_categories: active owner + MFA can manage; authenticated non-owners have no base-table access
CREATE POLICY resource_categories_owner_all ON public.resource_categories
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_mfa_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_mfa_assurance());

-- 3. resources: active owner + MFA can manage
CREATE POLICY resources_owner_all ON public.resources
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_mfa_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_mfa_assurance());

-- 4. affiliate_programs: strictly active owner + MFA only
CREATE POLICY affiliate_programs_owner_all ON public.affiliate_programs
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_mfa_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_mfa_assurance());

-- 5. resource_links: strictly active owner + MFA only on base table
CREATE POLICY resource_links_owner_all ON public.resource_links
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_mfa_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_mfa_assurance());

-- 6. resource_views & resource_clicks: owner read-only
CREATE POLICY resource_views_owner_read ON public.resource_views
  FOR SELECT
  TO authenticated
  USING (private.is_active_owner());

CREATE POLICY resource_clicks_owner_read ON public.resource_clicks
  FOR SELECT
  TO authenticated
  USING (private.is_active_owner());

-- 7. admin_audit_logs: owner read-only (inserts happen via SECURITY DEFINER triggers)
CREATE POLICY admin_audit_logs_owner_read ON public.admin_audit_logs
  FOR SELECT
  TO authenticated
  USING (private.is_active_owner());

-- ============================================================================
-- Safe Public Projections (Views owned by postgres; anon/authenticated read-only)
-- ============================================================================

CREATE OR REPLACE VIEW public.public_resource_categories AS
SELECT
  c.id,
  c.name,
  c.slug,
  c.description,
  c.icon,
  c.sort_order
FROM public.resource_categories c
WHERE c.is_active = true;

CREATE OR REPLACE VIEW public.public_resources AS
SELECT
  r.id,
  r.title,
  r.slug,
  r.tagline,
  r.summary,
  r.category_id,
  c.slug AS category_slug,
  c.name AS category_name,
  r.review_body,
  r.personal_recommendation,
  r.best_for,
  r.think_twice_if,
  r.pros,
  r.cons,
  r.key_features,
  r.experience_level,
  r.pricing_model,
  r.license_type,
  r.pricing_note,
  r.starting_price,
  r.pricing_currency,
  r.pricing_checked_at,
  r.logo_path,
  r.logo_alt,
  r.cover_image_path,
  r.cover_image_alt,
  r.published_at,
  r.is_featured,
  r.sort_order,
  r.related_blog_slugs,
  r.related_project_slugs,
  r.related_service_slugs,
  r.seo_title,
  r.seo_description,
  r.updated_at
FROM public.resources r
JOIN public.resource_categories c ON c.id = r.category_id
WHERE r.status IN ('published', 'scheduled')
  AND r.published_at IS NOT NULL
  AND r.published_at <= timezone('utc', now())
  AND r.archived_at IS NULL
  AND c.is_active = true;

-- Phase-02: Public links exclude affiliate_link and promotional_offer until Phase-09 disclosure gate
CREATE OR REPLACE VIEW public.public_resource_links AS
SELECT
  l.id,
  l.resource_id,
  l.link_type,
  l.url,
  l.label,
  l.is_primary,
  l.sort_order
FROM public.resource_links l
JOIN public.resources r ON r.id = l.resource_id
JOIN public.resource_categories c ON c.id = r.category_id
WHERE l.is_active = true
  AND l.link_type IN ('official_website', 'documentation', 'github_repo', 'tutorial', 'download')
  AND (l.starts_at IS NULL OR l.starts_at <= timezone('utc', now()))
  AND (l.expires_at IS NULL OR l.expires_at > timezone('utc', now()))
  AND r.status IN ('published', 'scheduled')
  AND r.published_at IS NOT NULL
  AND r.published_at <= timezone('utc', now())
  AND r.archived_at IS NULL
  AND c.is_active = true;

REVOKE ALL ON public.public_resource_categories FROM PUBLIC;
REVOKE ALL ON public.public_resources FROM PUBLIC;
REVOKE ALL ON public.public_resource_links FROM PUBLIC;

GRANT SELECT ON public.public_resource_categories TO anon, authenticated;
GRANT SELECT ON public.public_resources TO anon, authenticated;
GRANT SELECT ON public.public_resource_links TO anon, authenticated;
