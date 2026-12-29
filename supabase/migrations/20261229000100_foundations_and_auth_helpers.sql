-- Migration 01: Foundations, private schema, owner identity, and authorization helpers
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
REVOKE ALL ON SCHEMA private FROM anon;
REVOKE ALL ON SCHEMA private FROM authenticated;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

CREATE TABLE public.admin_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'owner' CHECK (role = 'owner'),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  last_login_at timestamptz
);

-- Enforce single-owner semantics at the database level
CREATE UNIQUE INDEX admin_users_single_owner_idx
  ON public.admin_users (role)
  WHERE role = 'owner';

CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Non-recursive owner check (SECURITY DEFINER avoids RLS recursion on admin_users)
CREATE OR REPLACE FUNCTION private.is_active_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.id = auth.uid()
      AND au.role = 'owner'
      AND au.is_active = true
  );
$$;

-- Mandatory MFA assurance level (AAL2) check for privileged administrative mutations
CREATE OR REPLACE FUNCTION private.has_owner_mfa_assurance()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT COALESCE((auth.jwt() ->> 'aal') = 'aal2', false);
$$;

REVOKE ALL ON FUNCTION private.is_active_owner() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.has_owner_mfa_assurance() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_active_owner() TO authenticated;
GRANT EXECUTE ON FUNCTION private.has_owner_mfa_assurance() TO authenticated;
