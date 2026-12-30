-- Phase-12: Historical Slug Redirect Support for Published Resources
-- Records previous published slugs so URL changes preserve SEO equity via permanent redirects
-- without ever exposing draft, archived, or inactive-category records.

CREATE TABLE IF NOT EXISTS public.resource_slug_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id uuid NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  old_slug text NOT NULL UNIQUE CHECK (
    old_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
    AND char_length(old_slug) BETWEEN 2 AND 120
  ),
  created_at timestamptz NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS resource_slug_history_resource_idx
  ON public.resource_slug_history (resource_id);

ALTER TABLE public.resource_slug_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS resource_slug_history_public_read ON public.resource_slug_history;
CREATE POLICY resource_slug_history_public_read
  ON public.resource_slug_history
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.public_resources pr
      WHERE pr.id = resource_id
    )
  );

DROP POLICY IF EXISTS resource_slug_history_owner_all ON public.resource_slug_history;
CREATE POLICY resource_slug_history_owner_all
  ON public.resource_slug_history
  FOR ALL
  TO authenticated
  USING (private.is_active_owner() AND private.has_owner_mfa_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_mfa_assurance());

GRANT SELECT ON public.resource_slug_history TO anon, authenticated;
