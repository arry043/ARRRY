-- Migration 02: Resource categories and resources tables

CREATE TABLE public.resource_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 80),
  slug text NOT NULL UNIQUE CHECK (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    AND char_length(slug) BETWEEN 2 AND 80
  ),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 320),
  icon text NOT NULL DEFAULT 'Folder' CHECK (char_length(trim(icon)) BETWEEN 1 AND 60),
  sort_order integer NOT NULL DEFAULT 100 CHECK (sort_order >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_resource_categories_updated_at
  BEFORE UPDATE ON public.resource_categories
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 160),
  slug text NOT NULL UNIQUE CHECK (
    slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    AND char_length(slug) BETWEEN 2 AND 120
    AND slug NOT IN (
      'category',
      'collections',
      'admin',
      'api',
      'auth',
      'go',
      'disclosure',
      'new',
      'edit',
      'preview'
    )
  ),
  tagline text CHECK (tagline IS NULL OR char_length(tagline) <= 200),
  summary text CHECK (summary IS NULL OR char_length(summary) <= 500),
  category_id uuid NOT NULL REFERENCES public.resource_categories(id) ON DELETE RESTRICT,

  -- Editorial
  review_body text,
  personal_recommendation text,
  best_for text[] NOT NULL DEFAULT '{}',
  think_twice_if text[] NOT NULL DEFAULT '{}',
  pros text[] NOT NULL DEFAULT '{}',
  cons text[] NOT NULL DEFAULT '{}',
  key_features text[] NOT NULL DEFAULT '{}',
  experience_level text NOT NULL DEFAULT 'personally_used' CHECK (
    experience_level IN (
      'personally_used',
      'production_tested',
      'currently_exploring',
      'research_based',
      'arrry_product'
    )
  ),

  -- Pricing & Licensing (independent)
  pricing_model text NOT NULL DEFAULT 'freemium' CHECK (
    pricing_model IN ('free', 'freemium', 'paid', 'custom')
  ),
  license_type text CHECK (
    license_type IS NULL OR char_length(trim(license_type)) BETWEEN 1 AND 60
  ),
  pricing_note text CHECK (pricing_note IS NULL OR char_length(pricing_note) <= 240),
  starting_price numeric(12, 2) CHECK (starting_price IS NULL OR starting_price >= 0),
  pricing_currency char(3) CHECK (
    pricing_currency IS NULL OR pricing_currency ~ '^[A-Z]{3}$'
  ),
  pricing_checked_at timestamptz,

  -- Media
  logo_path text,
  logo_alt text CHECK (logo_alt IS NULL OR char_length(logo_alt) <= 200),
  cover_image_path text,
  cover_image_alt text CHECK (cover_image_alt IS NULL OR char_length(cover_image_alt) <= 200),

  -- Publication
  status text NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'scheduled', 'published', 'archived')
  ),
  published_at timestamptz,
  archived_at timestamptz,
  is_featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 100 CHECK (sort_order >= 0),

  -- Cross-content relationships
  related_blog_slugs text[] NOT NULL DEFAULT '{}',
  related_project_slugs text[] NOT NULL DEFAULT '{}',
  related_service_slugs text[] NOT NULL DEFAULT '{}',

  -- SEO
  seo_title text CHECK (seo_title IS NULL OR char_length(seo_title) <= 160),
  seo_description text CHECK (seo_description IS NULL OR char_length(seo_description) <= 320),

  -- Audit metadata
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,

  -- Consistency constraints
  CONSTRAINT resources_price_currency_consistency CHECK (
    (starting_price IS NULL AND pricing_currency IS NULL)
    OR (starting_price IS NOT NULL AND pricing_currency IS NOT NULL)
  ),
  CONSTRAINT resources_logo_alt_required CHECK (
    logo_path IS NULL OR (logo_alt IS NOT NULL AND char_length(trim(logo_alt)) >= 3)
  ),
  CONSTRAINT resources_cover_alt_required CHECK (
    cover_image_path IS NULL OR (cover_image_alt IS NOT NULL AND char_length(trim(cover_image_alt)) >= 3)
  ),
  CONSTRAINT resources_publication_date_required CHECK (
    status NOT IN ('published', 'scheduled') OR published_at IS NOT NULL
  ),
  CONSTRAINT resources_published_fields_required CHECK (
    status <> 'published'
    OR (
      tagline IS NOT NULL AND char_length(trim(tagline)) >= 3
      AND summary IS NOT NULL AND char_length(trim(summary)) >= 10
    )
  )
);

CREATE TRIGGER trg_resources_updated_at
  BEFORE UPDATE ON public.resources
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
