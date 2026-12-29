-- Migration 08: Phase-05..11 schema extensions, public affiliate link projection,
-- narrowly scoped analytics ingestion RPCs, and GIN indexes for cross-content lookups.

-- 1. Phase-05 editorial & pricing extensions on public.resources
ALTER TABLE public.resources
  ADD COLUMN IF NOT EXISTS experience_note text CHECK (
    experience_note IS NULL OR char_length(experience_note) <= 500
  ),
  ADD COLUMN IF NOT EXISTS billing_interval text CHECK (
    billing_interval IS NULL OR billing_interval IN (
      'one_time', 'monthly', 'yearly', 'usage_based', 'custom'
    )
  ),
  ADD COLUMN IF NOT EXISTS practical_use_cases text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS last_reviewed_at timestamptz;

-- 2. Phase-06 programme operational & restriction extensions on public.affiliate_programs
ALTER TABLE public.affiliate_programs
  ADD COLUMN IF NOT EXISTS recurring_period text CHECK (
    recurring_period IS NULL OR recurring_period IN ('monthly', 'yearly', 'lifetime', 'custom')
  ),
  ADD COLUMN IF NOT EXISTS direct_link_required boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS custom_params_permitted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS coupon_promotion_permitted boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS approved_creative_assets text,
  ADD COLUMN IF NOT EXISTS compliance_notes text;

-- 3. Phase-10 UTM content/term and placement page types
ALTER TABLE public.resource_views
  DROP CONSTRAINT IF EXISTS resource_views_page_type_check;

ALTER TABLE public.resource_views
  ADD CONSTRAINT resource_views_page_type_check CHECK (
    page_type IN (
      'listing',
      'detail',
      'category',
      'collection',
      'card_impression',
      'blog_recommendation',
      'portfolio_project',
      'related_service'
    )
  ),
  ADD COLUMN IF NOT EXISTS utm_content text CHECK (utm_content IS NULL OR char_length(utm_content) <= 120),
  ADD COLUMN IF NOT EXISTS utm_term text CHECK (utm_term IS NULL OR char_length(utm_term) <= 120);

ALTER TABLE public.resource_clicks
  ADD COLUMN IF NOT EXISTS utm_content text CHECK (utm_content IS NULL OR char_length(utm_content) <= 120),
  ADD COLUMN IF NOT EXISTS utm_term text CHECK (utm_term IS NULL OR char_length(utm_term) <= 120);

-- 4. Phase-11 GIN indexes for reverse blog / project / service lookups
CREATE INDEX IF NOT EXISTS resources_related_blog_gin_idx
  ON public.resources USING gin (related_blog_slugs);

CREATE INDEX IF NOT EXISTS resources_related_project_gin_idx
  ON public.resources USING gin (related_project_slugs);

CREATE INDEX IF NOT EXISTS resources_related_service_gin_idx
  ON public.resources USING gin (related_service_slugs);

-- 5. Update public_resources projection (safe additive columns at end)
DROP VIEW IF EXISTS public.public_resource_links;
DROP VIEW IF EXISTS public.public_resources;

CREATE VIEW public.public_resources AS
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
  r.updated_at,
  r.experience_note,
  r.billing_interval,
  r.practical_use_cases,
  r.last_reviewed_at,
  r.created_at
FROM public.resources r
JOIN public.resource_categories c ON c.id = r.category_id
WHERE r.status IN ('published', 'scheduled')
  AND r.published_at IS NOT NULL
  AND r.published_at <= timezone('utc', now())
  AND r.archived_at IS NULL
  AND c.is_active = true;

-- Safe public links projection:
-- Non-affiliate links are public when active & within date window.
-- Affiliate links are ONLY projected when verified AND their programme is active,
-- approval_confirmed, commission_enabled, and within programme activation/expiry window.
-- Private programme notes, commission rates, and account refs are NEVER projected.
CREATE VIEW public.public_resource_links AS
SELECT
  l.id,
  l.resource_id,
  l.link_type,
  l.url,
  l.label,
  l.is_primary,
  l.sort_order,
  (l.link_type = 'affiliate_link') AS is_affiliate,
  COALESCE(p.allows_redirect AND NOT p.direct_link_required, false) AS allows_redirect
FROM public.resource_links l
JOIN public.resources r ON r.id = l.resource_id
JOIN public.resource_categories c ON c.id = r.category_id
LEFT JOIN public.affiliate_programs p ON p.id = l.affiliate_program_id
WHERE l.is_active = true
  AND (l.starts_at IS NULL OR l.starts_at <= timezone('utc', now()))
  AND (l.expires_at IS NULL OR l.expires_at > timezone('utc', now()))
  AND r.status IN ('published', 'scheduled')
  AND r.published_at IS NOT NULL
  AND r.published_at <= timezone('utc', now())
  AND r.archived_at IS NULL
  AND c.is_active = true
  AND (
    l.link_type IN ('official_website', 'documentation', 'github_repo', 'tutorial', 'download')
    OR (
      l.link_type = 'affiliate_link'
      AND l.is_verified = true
      AND p.id IS NOT NULL
      AND p.status = 'active'
      AND p.approval_confirmed = true
      AND p.commission_enabled = true
      AND (p.activated_at IS NULL OR p.activated_at <= timezone('utc', now()))
      AND (p.expires_at IS NULL OR p.expires_at > timezone('utc', now()))
    )
  );

REVOKE ALL ON public.public_resources FROM PUBLIC;
REVOKE ALL ON public.public_resource_links FROM PUBLIC;
GRANT SELECT ON public.public_resources TO anon, authenticated;
GRANT SELECT ON public.public_resource_links TO anon, authenticated;

-- 6. Narrowly scoped analytics ingestion RPCs (no direct table writes for anon)
CREATE OR REPLACE FUNCTION public.record_resource_view(
  p_resource_id uuid,
  p_page_type text,
  p_source text DEFAULT NULL,
  p_medium text DEFAULT NULL,
  p_campaign text DEFAULT NULL,
  p_utm_content text DEFAULT NULL,
  p_utm_term text DEFAULT NULL,
  p_referrer_host text DEFAULT NULL,
  p_event_id uuid DEFAULT gen_random_uuid()
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.public_resources pr WHERE pr.id = p_resource_id) THEN
    RETURN false;
  END IF;

  INSERT INTO public.resource_views (
    resource_id,
    page_type,
    source,
    medium,
    campaign,
    utm_content,
    utm_term,
    referrer_host,
    event_id
  ) VALUES (
    p_resource_id,
    p_page_type,
    left(nullif(trim(p_source), ''), 100),
    left(nullif(trim(p_medium), ''), 100),
    left(nullif(trim(p_campaign), ''), 120),
    left(nullif(trim(p_utm_content), ''), 120),
    left(nullif(trim(p_utm_term), ''), 120),
    left(nullif(trim(p_referrer_host), ''), 120),
    p_event_id
  )
  ON CONFLICT (event_id) DO NOTHING;

  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.record_resource_click(
  p_resource_id uuid,
  p_resource_link_id uuid,
  p_link_type text,
  p_cta_placement text,
  p_utm_source text DEFAULT NULL,
  p_utm_medium text DEFAULT NULL,
  p_utm_campaign text DEFAULT NULL,
  p_utm_content text DEFAULT NULL,
  p_utm_term text DEFAULT NULL,
  p_referrer_host text DEFAULT NULL,
  p_is_affiliate boolean DEFAULT false,
  p_event_id uuid DEFAULT gen_random_uuid()
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.public_resources pr WHERE pr.id = p_resource_id) THEN
    RETURN false;
  END IF;

  IF p_resource_link_id IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM public.resource_links rl
    WHERE rl.id = p_resource_link_id
      AND rl.resource_id = p_resource_id
  ) THEN
    RETURN false;
  END IF;

  INSERT INTO public.resource_clicks (
    resource_id,
    resource_link_id,
    link_type,
    cta_placement,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_content,
    utm_term,
    referrer_host,
    is_affiliate,
    event_id
  ) VALUES (
    p_resource_id,
    p_resource_link_id,
    p_link_type,
    left(coalesce(nullif(trim(p_cta_placement), ''), 'primary_cta'), 60),
    left(nullif(trim(p_utm_source), ''), 100),
    left(nullif(trim(p_utm_medium), ''), 100),
    left(nullif(trim(p_utm_campaign), ''), 120),
    left(nullif(trim(p_utm_content), ''), 120),
    left(nullif(trim(p_utm_term), ''), 120),
    left(nullif(trim(p_referrer_host), ''), 120),
    p_is_affiliate,
    p_event_id
  )
  ON CONFLICT (event_id) DO NOTHING;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.record_resource_view(uuid, text, text, text, text, text, text, text, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.record_resource_click(uuid, uuid, text, text, text, text, text, text, text, text, boolean, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_resource_view(uuid, text, text, text, text, text, text, text, uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_resource_click(uuid, uuid, text, text, text, text, text, text, text, text, boolean, uuid) TO anon, authenticated;
