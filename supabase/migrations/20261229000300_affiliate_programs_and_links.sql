-- Migration 03: Affiliate programmes and resource links

CREATE TABLE public.affiliate_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 120),
  network text CHECK (network IS NULL OR char_length(network) <= 80),
  merchant_name text NOT NULL CHECK (char_length(trim(merchant_name)) BETWEEN 2 AND 120),
  status text NOT NULL DEFAULT 'not_applied' CHECK (
    status IN (
      'not_applied',
      'applied',
      'pending_approval',
      'approved',
      'active',
      'paused',
      'rejected',
      'expired'
    )
  ),
  approval_confirmed boolean NOT NULL DEFAULT false,
  commission_enabled boolean NOT NULL DEFAULT false,
  commission_type text NOT NULL DEFAULT 'percentage' CHECK (
    commission_type IN ('percentage', 'fixed', 'recurring', 'custom')
  ),
  commission_rate numeric(6, 2) CHECK (
    commission_rate IS NULL OR (commission_rate >= 0 AND commission_rate <= 100)
  ),
  fixed_commission_amount numeric(12, 2) CHECK (
    fixed_commission_amount IS NULL OR fixed_commission_amount >= 0
  ),
  commission_currency char(3) DEFAULT 'INR' CHECK (
    commission_currency IS NULL OR commission_currency ~ '^[A-Z]{3}$'
  ),
  cookie_window_days integer CHECK (cookie_window_days IS NULL OR cookie_window_days >= 0),
  allows_redirect boolean NOT NULL DEFAULT false,
  affiliate_account_ref text,
  programme_url text CHECK (programme_url IS NULL OR programme_url ~ '^https://'),
  terms_url text CHECK (terms_url IS NULL OR terms_url ~ '^https://'),
  approved_at timestamptz,
  activated_at timestamptz,
  expires_at timestamptz,
  last_verified_at timestamptz,
  private_notes text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),

  CONSTRAINT affiliate_programs_active_requires_approval CHECK (
    status <> 'active' OR approval_confirmed = true
  ),
  CONSTRAINT affiliate_programs_commission_requires_active CHECK (
    commission_enabled = false OR (status = 'active' AND approval_confirmed = true)
  )
);

CREATE TRIGGER trg_affiliate_programs_updated_at
  BEFORE UPDATE ON public.affiliate_programs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.resource_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  affiliate_program_id uuid REFERENCES public.affiliate_programs(id) ON DELETE SET NULL,
  link_type text NOT NULL CHECK (
    link_type IN (
      'official_website',
      'affiliate_link',
      'documentation',
      'github_repo',
      'tutorial',
      'download',
      'promotional_offer'
    )
  ),
  url text NOT NULL CHECK (url ~ '^https://'),
  label text NOT NULL CHECK (char_length(trim(label)) BETWEEN 1 AND 80),
  is_primary boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  is_verified boolean NOT NULL DEFAULT false,
  verified_at timestamptz,
  starts_at timestamptz,
  expires_at timestamptz,
  sort_order integer NOT NULL DEFAULT 100 CHECK (sort_order >= 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),

  CONSTRAINT resource_links_valid_period CHECK (
    starts_at IS NULL OR expires_at IS NULL OR expires_at > starts_at
  ),
  CONSTRAINT resource_links_affiliate_requires_program CHECK (
    link_type <> 'affiliate_link' OR affiliate_program_id IS NOT NULL
  )
);

CREATE UNIQUE INDEX resource_links_one_primary_per_type_idx
  ON public.resource_links (resource_id, link_type)
  WHERE is_primary = true;

CREATE TRIGGER trg_resource_links_updated_at
  BEFORE UPDATE ON public.resource_links
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
