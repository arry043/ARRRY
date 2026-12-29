-- Migration 04: Analytics events (views & clicks) and append-only admin audit logs

CREATE TABLE public.resource_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE RESTRICT,
  page_type text NOT NULL CHECK (
    page_type IN ('listing', 'detail', 'category', 'collection')
  ),
  source text CHECK (source IS NULL OR char_length(source) <= 100),
  medium text CHECK (medium IS NULL OR char_length(medium) <= 100),
  campaign text CHECK (campaign IS NULL OR char_length(campaign) <= 120),
  referrer_host text CHECK (referrer_host IS NULL OR char_length(referrer_host) <= 120),
  event_id uuid NOT NULL UNIQUE,
  occurred_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.resource_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE RESTRICT,
  resource_link_id uuid REFERENCES public.resource_links(id) ON DELETE SET NULL,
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
  cta_placement text NOT NULL DEFAULT 'primary_cta' CHECK (
    char_length(trim(cta_placement)) BETWEEN 1 AND 60
  ),
  utm_source text CHECK (utm_source IS NULL OR char_length(utm_source) <= 100),
  utm_medium text CHECK (utm_medium IS NULL OR char_length(utm_medium) <= 100),
  utm_campaign text CHECK (utm_campaign IS NULL OR char_length(utm_campaign) <= 120),
  referrer_host text CHECK (referrer_host IS NULL OR char_length(referrer_host) <= 120),
  is_affiliate boolean NOT NULL DEFAULT false,
  event_id uuid NOT NULL UNIQUE,
  occurred_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (char_length(trim(action)) BETWEEN 2 AND 80),
  entity_type text NOT NULL CHECK (char_length(trim(entity_type)) BETWEEN 2 AND 60),
  entity_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Prevent updates or deletes on audit logs (append-only)
CREATE OR REPLACE FUNCTION private.prevent_audit_log_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'admin_audit_logs is append-only and cannot be modified or deleted';
END;
$$;

CREATE TRIGGER trg_admin_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.admin_audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION private.prevent_audit_log_mutation();

-- Automatic database-generated audit events for core administrative mutations
CREATE OR REPLACE FUNCTION private.log_admin_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_entity_id uuid;
  v_action text;
  v_meta jsonb;
BEGIN
  v_entity_id := COALESCE(NEW.id, OLD.id);
  v_action := lower(TG_ARGV[0] || '.' || TG_OP);
  v_meta := jsonb_build_object(
    'table', TG_TABLE_NAME,
    'operation', TG_OP
  );

  INSERT INTO public.admin_audit_logs (
    admin_user_id,
    action,
    entity_type,
    entity_id,
    metadata
  ) VALUES (
    auth.uid(),
    v_action,
    TG_ARGV[0],
    v_entity_id,
    v_meta
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_audit_resource_categories
  AFTER INSERT OR UPDATE OR DELETE ON public.resource_categories
  FOR EACH ROW
  EXECUTE FUNCTION private.log_admin_mutation('category');

CREATE TRIGGER trg_audit_resources
  AFTER INSERT OR UPDATE OR DELETE ON public.resources
  FOR EACH ROW
  EXECUTE FUNCTION private.log_admin_mutation('resource');

CREATE TRIGGER trg_audit_affiliate_programs
  AFTER INSERT OR UPDATE OR DELETE ON public.affiliate_programs
  FOR EACH ROW
  EXECUTE FUNCTION private.log_admin_mutation('affiliate_program');

CREATE TRIGGER trg_audit_resource_links
  AFTER INSERT OR UPDATE OR DELETE ON public.resource_links
  FOR EACH ROW
  EXECUTE FUNCTION private.log_admin_mutation('resource_link');
