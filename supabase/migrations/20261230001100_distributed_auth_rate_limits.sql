-- Migration 11 (Phase-14D): Distributed PostgreSQL authentication rate limiting
-- Private state tables with zero anon/authenticated grants and server-secret-guarded
-- atomic RPC for pre-authentication OTP request and verification limiting.

CREATE TABLE IF NOT EXISTS private.auth_rate_limit_config (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  secret_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS private.auth_rate_limits (
  namespace text NOT NULL,
  key_hash text NOT NULL,
  window_started_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  attempt_count integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  PRIMARY KEY (namespace, key_hash)
);

CREATE INDEX IF NOT EXISTS auth_rate_limits_expires_at_idx
  ON private.auth_rate_limits (expires_at);

REVOKE ALL ON TABLE private.auth_rate_limit_config FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE private.auth_rate_limits FROM PUBLIC, anon, authenticated;

-- Configure or rotate the hashed server-only rate-limit secret (service/postgres only)
CREATE OR REPLACE FUNCTION private.set_auth_rate_limit_secret(p_secret text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_trimmed text;
BEGIN
  v_trimmed := btrim(COALESCE(p_secret, ''));
  IF length(v_trimmed) < 16 THEN
    RAISE EXCEPTION 'Rate limit secret must be at least 16 characters';
  END IF;

  INSERT INTO private.auth_rate_limit_config (id, secret_hash, updated_at)
  VALUES (
    1,
    encode(extensions.digest(v_trimmed, 'sha256'), 'hex'),
    timezone('utc', now())
  )
  ON CONFLICT (id) DO UPDATE
  SET
    secret_hash = EXCLUDED.secret_hash,
    updated_at = EXCLUDED.updated_at;
END;
$$;

REVOKE ALL ON FUNCTION private.set_auth_rate_limit_secret(text) FROM PUBLIC, anon, authenticated;

-- Atomic server-side rate-limit check & increment with server-controlled windows/limits
CREATE OR REPLACE FUNCTION public.check_auth_rate_limit(
  p_namespace text,
  p_key_hash text,
  p_record_hit boolean,
  p_server_secret text
)
RETURNS TABLE (
  allowed boolean,
  retry_after_seconds integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := timezone('utc', now());
  v_expected_hash text;
  v_supplied_hash text;
  v_window_seconds integer;
  v_max_attempts integer;
  v_existing_count integer;
  v_existing_expires timestamptz;
  v_new_count integer;
  v_new_expires timestamptz;
BEGIN
  SELECT cfg.secret_hash
  INTO v_expected_hash
  FROM private.auth_rate_limit_config cfg
  WHERE cfg.id = 1;

  IF v_expected_hash IS NULL THEN
    RAISE EXCEPTION 'Rate limit configuration missing';
  END IF;

  v_supplied_hash := encode(extensions.digest(COALESCE(p_server_secret, ''), 'sha256'), 'hex');
  IF v_supplied_hash <> v_expected_hash THEN
    RAISE EXCEPTION 'Unauthorized rate-limit caller';
  END IF;

  IF p_key_hash IS NULL OR length(btrim(p_key_hash)) < 16 OR length(p_key_hash) > 128 THEN
    RAISE EXCEPTION 'Invalid rate-limit key hash';
  END IF;

  CASE p_namespace
    WHEN 'otp_cooldown' THEN
      v_window_seconds := 60;
      v_max_attempts := 1;
    WHEN 'otp_email' THEN
      v_window_seconds := 900;
      v_max_attempts := 3;
    WHEN 'otp_ip' THEN
      v_window_seconds := 900;
      v_max_attempts := 10;
    WHEN 'otp_verify_fail' THEN
      v_window_seconds := 600;
      v_max_attempts := 5;
    ELSE
      RAISE EXCEPTION 'Unsupported rate-limit namespace: %', p_namespace;
  END CASE;

  -- Bounded cleanup of expired rows only (never deletes unexpired protection records)
  DELETE FROM private.auth_rate_limits
  WHERE ctid IN (
    SELECT ctid
    FROM private.auth_rate_limits
    WHERE expires_at <= v_now - interval '1 minute'
    LIMIT 50
  );

  IF NOT COALESCE(p_record_hit, true) THEN
    SELECT rl.attempt_count, rl.expires_at
    INTO v_existing_count, v_existing_expires
    FROM private.auth_rate_limits rl
    WHERE rl.namespace = p_namespace
      AND rl.key_hash = p_key_hash
      AND rl.expires_at > v_now;

    IF v_existing_count IS NOT NULL AND v_existing_count >= v_max_attempts THEN
      RETURN QUERY SELECT
        false,
        GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_existing_expires - v_now)))::integer);
      RETURN;
    END IF;

    RETURN QUERY SELECT true, 0;
    RETURN;
  END IF;

  INSERT INTO private.auth_rate_limits (
    namespace,
    key_hash,
    window_started_at,
    expires_at,
    attempt_count,
    updated_at
  )
  VALUES (
    p_namespace,
    p_key_hash,
    v_now,
    v_now + make_interval(secs => v_window_seconds),
    1,
    v_now
  )
  ON CONFLICT (namespace, key_hash) DO UPDATE
  SET
    window_started_at = CASE
      WHEN private.auth_rate_limits.expires_at <= v_now THEN v_now
      ELSE private.auth_rate_limits.window_started_at
    END,
    expires_at = CASE
      WHEN private.auth_rate_limits.expires_at <= v_now THEN v_now + make_interval(secs => v_window_seconds)
      ELSE private.auth_rate_limits.expires_at
    END,
    attempt_count = CASE
      WHEN private.auth_rate_limits.expires_at <= v_now THEN 1
      ELSE LEAST(private.auth_rate_limits.attempt_count + 1, v_max_attempts + 1)
    END,
    updated_at = v_now
  RETURNING
    private.auth_rate_limits.attempt_count,
    private.auth_rate_limits.expires_at
  INTO v_new_count, v_new_expires;

  IF v_new_count > v_max_attempts THEN
    RETURN QUERY SELECT
      false,
      GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_new_expires - v_now)))::integer);
    RETURN;
  END IF;

  RETURN QUERY SELECT true, 0;
END;
$$;

REVOKE ALL ON FUNCTION public.check_auth_rate_limit(text, text, boolean, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_auth_rate_limit(text, text, boolean, text) TO anon, authenticated;
