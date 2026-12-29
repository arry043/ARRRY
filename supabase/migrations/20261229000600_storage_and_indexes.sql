-- Migration 06: Storage buckets, storage RLS policies, and performance indexes

-- Private staging bucket for draft resource images (never publicly readable)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resource-drafts',
  'resource-drafts',
  false,
  2097152,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public approved asset bucket for published resource images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resource-assets',
  'resource-assets',
  true,
  2097152,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage RLS policies
CREATE POLICY resource_drafts_owner_read ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'resource-drafts' AND private.is_active_owner() AND private.has_owner_mfa_assurance());

CREATE POLICY resource_drafts_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'resource-drafts' AND private.is_active_owner() AND private.has_owner_mfa_assurance());

CREATE POLICY resource_drafts_owner_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'resource-drafts' AND private.is_active_owner() AND private.has_owner_mfa_assurance());

CREATE POLICY resource_drafts_owner_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'resource-drafts' AND private.is_active_owner() AND private.has_owner_mfa_assurance());

CREATE POLICY resource_assets_public_read ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'resource-assets');

CREATE POLICY resource_assets_owner_insert ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'resource-assets' AND private.is_active_owner() AND private.has_owner_mfa_assurance());

CREATE POLICY resource_assets_owner_update ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'resource-assets' AND private.is_active_owner() AND private.has_owner_mfa_assurance());

CREATE POLICY resource_assets_owner_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'resource-assets' AND private.is_active_owner() AND private.has_owner_mfa_assurance());

-- ============================================================================
-- Performance Indexes (no time-dependent now() predicates)
-- ============================================================================

CREATE INDEX resource_categories_active_order_idx
  ON public.resource_categories (is_active, sort_order, name);

CREATE INDEX resources_category_status_pub_idx
  ON public.resources (category_id, status, published_at DESC);

CREATE INDEX resources_featured_pub_idx
  ON public.resources (is_featured, sort_order, published_at DESC)
  WHERE status IN ('published', 'scheduled') AND archived_at IS NULL;

CREATE INDEX resource_links_resource_active_idx
  ON public.resource_links (resource_id, is_active, sort_order);

CREATE INDEX resource_links_program_idx
  ON public.resource_links (affiliate_program_id)
  WHERE affiliate_program_id IS NOT NULL;

CREATE INDEX affiliate_programs_status_idx
  ON public.affiliate_programs (status, approval_confirmed);

CREATE INDEX resource_views_resource_time_idx
  ON public.resource_views (resource_id, occurred_at DESC);

CREATE INDEX resource_clicks_resource_time_idx
  ON public.resource_clicks (resource_id, occurred_at DESC);

CREATE INDEX resource_clicks_link_time_idx
  ON public.resource_clicks (resource_link_id, occurred_at DESC)
  WHERE resource_link_id IS NOT NULL;

CREATE INDEX admin_audit_logs_created_idx
  ON public.admin_audit_logs (created_at DESC);
