-- Migration 16: Contact & Project Inquiry Management System
-- Additive migration creating protected inquiry storage, correspondence history,
-- private owner notes, activity timeline, reliable email outbox, follow-up reminders,
-- quick reply templates, webhook deduplication, and atomic server-guarded RPCs.

-- ============================================================================
-- 1. Private Server Configuration, Rate Limits, Reference Counters & Idempotency
-- ============================================================================

CREATE TABLE IF NOT EXISTS private.contact_server_config (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  secret_hash text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS private.contact_rate_limits (
  namespace text NOT NULL,
  key_hash text NOT NULL,
  window_started_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  attempt_count integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  PRIMARY KEY (namespace, key_hash)
);

CREATE INDEX IF NOT EXISTS contact_rate_limits_expires_at_idx
  ON private.contact_rate_limits (expires_at);

CREATE TABLE IF NOT EXISTS private.contact_ref_counters (
  ref_year integer PRIMARY KEY,
  last_val integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS private.contact_submission_idempotency (
  idempotency_key text PRIMARY KEY,
  query_id uuid NOT NULL,
  reference_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  expires_at timestamptz NOT NULL DEFAULT (timezone('utc', now()) + interval '24 hours')
);

CREATE INDEX IF NOT EXISTS contact_submission_idempotency_expires_at_idx
  ON private.contact_submission_idempotency (expires_at);

REVOKE ALL ON TABLE private.contact_server_config FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE private.contact_rate_limits FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE private.contact_ref_counters FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE private.contact_submission_idempotency FROM PUBLIC, anon, authenticated;

-- Configure or rotate the hashed server-only contact secret (postgres/service role only)
CREATE OR REPLACE FUNCTION private.set_contact_server_secret(p_secret text)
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
    RAISE EXCEPTION 'Contact server secret must be at least 16 characters';
  END IF;

  INSERT INTO private.contact_server_config (id, secret_hash, updated_at)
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

REVOKE ALL ON FUNCTION private.set_contact_server_secret(text) FROM PUBLIC, anon, authenticated;

-- Helper to verify server secret inside SECURITY DEFINER functions
CREATE OR REPLACE FUNCTION private.verify_contact_server_secret(p_secret text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_expected_hash text;
  v_supplied_hash text;
BEGIN
  SELECT cfg.secret_hash
  INTO v_expected_hash
  FROM private.contact_server_config cfg
  WHERE cfg.id = 1;

  IF v_expected_hash IS NULL THEN
    RETURN false;
  END IF;

  v_supplied_hash := encode(extensions.digest(COALESCE(p_secret, ''), 'sha256'), 'hex');
  RETURN v_supplied_hash = v_expected_hash;
END;
$$;

REVOKE ALL ON FUNCTION private.verify_contact_server_secret(text) FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 2. Public Schema Tables (All Protected by Owner-Only Email-OTP RLS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.contact_queries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id text NOT NULL UNIQUE,
  full_name text NOT NULL CHECK (char_length(btrim(full_name)) BETWEEN 2 AND 100),
  email text NOT NULL CHECK (char_length(btrim(email)) BETWEEN 3 AND 254),
  normalized_email text NOT NULL CHECK (char_length(btrim(normalized_email)) BETWEEN 3 AND 254),
  phone_e164 text NULL CHECK (phone_e164 IS NULL OR phone_e164 ~ '^\+[1-9][0-9]{6,14}$'),
  phone_country text NULL CHECK (phone_country IS NULL OR char_length(phone_country) BETWEEN 2 AND 8),
  service_id text NOT NULL CHECK (char_length(btrim(service_id)) BETWEEN 1 AND 80),
  service_name text NOT NULL CHECK (char_length(btrim(service_name)) BETWEEN 1 AND 120),
  project_description text NOT NULL CHECK (char_length(btrim(project_description)) BETWEEN 20 AND 2000),
  budget_range text NULL,
  budget_currency text NULL,
  expected_timeline text NULL,
  source text NOT NULL DEFAULT 'website_contact',
  source_page text NOT NULL DEFAULT '/contact',
  utm_source text NULL,
  utm_medium text NULL,
  utm_campaign text NULL,
  status text NOT NULL DEFAULT 'new' CHECK (
    status IN (
      'new',
      'reviewing',
      'replied',
      'in_discussion',
      'proposal_sent',
      'won',
      'lost',
      'closed',
      'spam',
      'archived'
    )
  ),
  priority text NOT NULL DEFAULT 'normal' CHECK (
    priority IN ('low', 'normal', 'high', 'urgent')
  ),
  is_read boolean NOT NULL DEFAULT false,
  is_starred boolean NOT NULL DEFAULT false,
  is_test boolean NOT NULL DEFAULT false,
  follow_up_at timestamptz NULL,
  first_read_at timestamptz NULL,
  first_replied_at timestamptz NULL,
  last_replied_at timestamptz NULL,
  last_activity_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  closed_at timestamptz NULL,
  archived_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.contact_query_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_id uuid NOT NULL REFERENCES public.contact_queries(id) ON DELETE CASCADE,
  direction text NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  message_type text NOT NULL CHECK (
    message_type IN (
      'initial_inquiry',
      'owner_reply',
      'visitor_reply',
      'follow_up',
      'acknowledgment'
    )
  ),
  sender_name text NOT NULL,
  sender_email text NOT NULL,
  recipient_email text NOT NULL,
  subject text NOT NULL,
  body_text text NOT NULL,
  sanitized_body_html text NULL,
  provider text NOT NULL DEFAULT 'resend',
  provider_message_id text NULL,
  provider_thread_reference text NULL,
  in_reply_to text NULL,
  delivery_status text NOT NULL DEFAULT 'queued' CHECK (
    delivery_status IN (
      'draft',
      'queued',
      'sending',
      'sent',
      'delivered',
      'failed',
      'bounced',
      'complained',
      'cancelled'
    )
  ),
  failure_reason text NULL,
  created_by uuid NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  sent_at timestamptz NULL,
  delivered_at timestamptz NULL,
  failed_at timestamptz NULL,
  bounced_at timestamptz NULL
);

CREATE TABLE IF NOT EXISTS public.contact_query_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_id uuid NOT NULL REFERENCES public.contact_queries(id) ON DELETE CASCADE,
  author_id uuid NOT NULL,
  note text NOT NULL CHECK (char_length(btrim(note)) BETWEEN 1 AND 5000),
  is_pinned boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.contact_query_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_id uuid NOT NULL REFERENCES public.contact_queries(id) ON DELETE CASCADE,
  actor_type text NOT NULL CHECK (actor_type IN ('visitor', 'owner', 'system', 'webhook')),
  actor_id uuid NULL,
  action text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.contact_email_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_id uuid NOT NULL REFERENCES public.contact_queries(id) ON DELETE CASCADE,
  message_id uuid NULL REFERENCES public.contact_query_messages(id) ON DELETE SET NULL,
  email_type text NOT NULL CHECK (email_type IN ('owner_notification', 'owner_reply', 'followup_digest')),
  idempotency_key text NOT NULL UNIQUE,
  recipient_email text NOT NULL,
  reply_to_email text NULL,
  subject text NOT NULL,
  body_text text NOT NULL,
  body_html text NOT NULL,
  delivery_status text NOT NULL DEFAULT 'queued' CHECK (
    delivery_status IN ('queued', 'sending', 'sent', 'delivered', 'failed', 'bounced', 'complained', 'cancelled')
  ),
  attempt_count integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  provider_message_id text NULL,
  last_error text NULL,
  locked_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  sent_at timestamptz NULL
);

CREATE TABLE IF NOT EXISTS public.contact_query_followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query_id uuid NOT NULL REFERENCES public.contact_queries(id) ON DELETE CASCADE,
  scheduled_for timestamptz NOT NULL,
  reminder_type text NOT NULL DEFAULT 'follow_up' CHECK (
    reminder_type IN ('follow_up', 'call_back', 'proposal_check', 'custom')
  ),
  note text NULL CHECK (note IS NULL OR char_length(note) <= 1000),
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'completed', 'cancelled')
  ),
  completed_at timestamptz NULL,
  reminder_sent_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.contact_reply_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 120),
  subject_template text NOT NULL CHECK (char_length(btrim(subject_template)) BETWEEN 2 AND 240),
  body_template text NOT NULL CHECK (char_length(btrim(body_template)) BETWEEN 10 AND 10000),
  is_system boolean NOT NULL DEFAULT false,
  is_archived boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.contact_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL DEFAULT 'resend',
  provider_event_id text NOT NULL,
  event_type text NOT NULL,
  payload_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  processed_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (provider, provider_event_id)
);

-- ============================================================================
-- 3. Indexes
-- ============================================================================

CREATE INDEX IF NOT EXISTS contact_queries_created_at_idx ON public.contact_queries (created_at DESC);
CREATE INDEX IF NOT EXISTS contact_queries_reference_id_idx ON public.contact_queries (reference_id);
CREATE INDEX IF NOT EXISTS contact_queries_status_idx ON public.contact_queries (status);
CREATE INDEX IF NOT EXISTS contact_queries_is_read_idx ON public.contact_queries (is_read);
CREATE INDEX IF NOT EXISTS contact_queries_priority_idx ON public.contact_queries (priority);
CREATE INDEX IF NOT EXISTS contact_queries_service_id_idx ON public.contact_queries (service_id);
CREATE INDEX IF NOT EXISTS contact_queries_normalized_email_idx ON public.contact_queries (normalized_email);
CREATE INDEX IF NOT EXISTS contact_queries_follow_up_at_idx ON public.contact_queries (follow_up_at) WHERE follow_up_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS contact_queries_last_activity_idx ON public.contact_queries (last_activity_at DESC);

CREATE INDEX IF NOT EXISTS contact_query_messages_query_id_idx ON public.contact_query_messages (query_id, created_at ASC);
CREATE INDEX IF NOT EXISTS contact_query_messages_provider_msg_idx ON public.contact_query_messages (provider_message_id) WHERE provider_message_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS contact_query_notes_query_id_idx ON public.contact_query_notes (query_id, is_pinned DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS contact_query_activity_query_id_idx ON public.contact_query_activity (query_id, created_at DESC);

CREATE INDEX IF NOT EXISTS contact_email_outbox_query_id_idx ON public.contact_email_outbox (query_id);
CREATE INDEX IF NOT EXISTS contact_email_outbox_delivery_status_idx ON public.contact_email_outbox (delivery_status, next_attempt_at);
CREATE INDEX IF NOT EXISTS contact_email_outbox_provider_msg_idx ON public.contact_email_outbox (provider_message_id) WHERE provider_message_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS contact_query_followups_query_id_idx ON public.contact_query_followups (query_id);
CREATE INDEX IF NOT EXISTS contact_query_followups_due_idx ON public.contact_query_followups (status, scheduled_for);

-- ============================================================================
-- 4. Row Level Security & Grants (Strict Owner-Only Email OTP Assurance)
-- ============================================================================

ALTER TABLE public.contact_queries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_query_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_query_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_query_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_email_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_query_followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_reply_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_webhook_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.contact_queries FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.contact_query_messages FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.contact_query_notes FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.contact_query_activity FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.contact_email_outbox FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.contact_query_followups FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.contact_reply_templates FROM PUBLIC, anon;
REVOKE ALL ON TABLE public.contact_webhook_events FROM PUBLIC, anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.contact_queries TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.contact_query_messages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.contact_query_notes TO authenticated;
GRANT SELECT, INSERT ON TABLE public.contact_query_activity TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.contact_email_outbox TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.contact_query_followups TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.contact_reply_templates TO authenticated;
GRANT SELECT ON TABLE public.contact_webhook_events TO authenticated;

CREATE POLICY contact_queries_owner_all ON public.contact_queries
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY contact_query_messages_owner_all ON public.contact_query_messages
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY contact_query_notes_owner_all ON public.contact_query_notes
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY contact_query_activity_owner_all ON public.contact_query_activity
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY contact_email_outbox_owner_all ON public.contact_email_outbox
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY contact_query_followups_owner_all ON public.contact_query_followups
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY contact_reply_templates_owner_all ON public.contact_reply_templates
  FOR ALL TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance())
  WITH CHECK (private.is_active_owner() AND private.has_owner_email_otp_assurance());

CREATE POLICY contact_webhook_events_owner_read ON public.contact_webhook_events
  FOR SELECT TO authenticated
  USING (private.is_active_owner() AND private.has_owner_email_otp_assurance());

-- ============================================================================
-- 5. Updated-At Triggers
-- ============================================================================

CREATE OR REPLACE FUNCTION private.set_contact_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := timezone('utc', now());
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_contact_queries_updated_at
  BEFORE UPDATE ON public.contact_queries
  FOR EACH ROW EXECUTE FUNCTION private.set_contact_updated_at();

CREATE TRIGGER trg_contact_query_notes_updated_at
  BEFORE UPDATE ON public.contact_query_notes
  FOR EACH ROW EXECUTE FUNCTION private.set_contact_updated_at();

CREATE TRIGGER trg_contact_email_outbox_updated_at
  BEFORE UPDATE ON public.contact_email_outbox
  FOR EACH ROW EXECUTE FUNCTION private.set_contact_updated_at();

CREATE TRIGGER trg_contact_query_followups_updated_at
  BEFORE UPDATE ON public.contact_query_followups
  FOR EACH ROW EXECUTE FUNCTION private.set_contact_updated_at();

CREATE TRIGGER trg_contact_reply_templates_updated_at
  BEFORE UPDATE ON public.contact_reply_templates
  FOR EACH ROW EXECUTE FUNCTION private.set_contact_updated_at();

-- ============================================================================
-- 6. Seed 10 Starter Quick Reply Templates
-- ============================================================================

INSERT INTO public.contact_reply_templates (slug, title, subject_template, body_template, is_system, sort_order)
VALUES
  (
    'initial-acknowledgment',
    'Initial Acknowledgment',
    'Re: Your {{service_name}} Inquiry — {{query_reference}} | ARRRY',
    E'Hi {{first_name}},\n\nThank you for reaching out to ARRRY regarding {{service_name}}.\n\nI have received your project details (Reference: {{query_reference}}) and am reviewing your requirements. I will follow up shortly with next steps.\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY\n{{website_url}}',
    true,
    10
  ),
  (
    'request-more-project-details',
    'Request More Project Details',
    'Regarding Your {{service_name}} Inquiry — {{query_reference}} | ARRRY',
    E'Hi {{first_name}},\n\nThank you for reaching out to ARRRY.\n\nI''ve reviewed your inquiry regarding {{service_name}} and would like to understand a few more details before suggesting the most suitable approach.\n\nCould you please share:\n\n1. Your primary business requirements and target users.\n2. Any reference websites, apps, or design preferences.\n3. The essential features you need for the first release.\n4. Your preferred delivery timeline.\n\nOnce I have these details, I can provide a clearer scope and next steps.\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY',
    true,
    20
  ),
  (
    'schedule-discovery-call',
    'Schedule Discovery Call',
    'Discovery Call for Your {{service_name}} Project — {{query_reference}} | ARRRY',
    E'Hi {{first_name}},\n\nThanks for sharing the details about your {{service_name}} project.\n\nA brief 20–30 minute discovery call would be helpful to align on your goals, technical constraints, and timeline.\n\nPlease reply with a couple of time slots that work well for you (along with your timezone), and I will send over a calendar invite.\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY',
    true,
    30
  ),
  (
    'request-design-references',
    'Request Design References',
    'Design References for {{service_name}} — {{query_reference}} | ARRRY',
    E'Hi {{first_name}},\n\nThank you for your inquiry regarding {{service_name}}.\n\nTo make sure our visual direction aligns with your expectations, could you share 2–3 websites, apps, or brand references whose style and user experience you appreciate—along with any existing brand guidelines or Figma files?\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY',
    true,
    40
  ),
  (
    'budget-discussion',
    'Budget Discussion',
    'Scope & Budget Alignment — {{query_reference}} | ARRRY',
    E'Hi {{first_name}},\n\nThank you for sharing your requirements for {{service_name}}.\n\nTo recommend the most practical architecture and phased delivery plan, could you share the approximate budget range you have allocated for this phase? That helps me tailor the scope to deliver maximum value within your target investment.\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY',
    true,
    50
  ),
  (
    'send-project-estimate',
    'Send Project Estimate',
    'Project Scope & Estimate — {{query_reference}} | ARRRY',
    E'Hi {{first_name}},\n\nThank you for the helpful context on your {{service_name}} project.\n\nBased on our discussion, here is a summary of the recommended scope, phased milestones, and estimated investment:\n\n- Phase 1:\n- Phase 2:\n- Estimated Timeline:\n- Estimated Investment:\n\nPlease let me know if you have any questions or would like to adjust any part of the scope.\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY',
    true,
    60
  ),
  (
    'proposal-followup',
    'Proposal Follow-up',
    'Following Up on Your {{service_name}} Proposal — {{query_reference}} | ARRRY',
    E'Hi {{first_name}},\n\nI wanted to check in and see if you had a chance to review the proposal for your {{service_name}} project ({{query_reference}}).\n\nHappy to walk through any technical questions, timeline adjustments, or next steps whenever convenient.\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY',
    true,
    70
  ),
  (
    'project-availability',
    'Project Availability',
    'Availability for Your {{service_name}} Project — {{query_reference}} | ARRRY',
    E'Hi {{first_name}},\n\nThank you for reaching out to ARRRY.\n\nI have upcoming availability to take on your {{service_name}} project. If you are ready to move forward with a discovery call, please reply with your preferred dates and times.\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY',
    true,
    80
  ),
  (
    'politely-decline-project',
    'Politely Decline Project',
    'Update on Your {{service_name}} Inquiry — {{query_reference}} | ARRRY',
    E'Hi {{first_name}},\n\nThank you very much for considering ARRRY for your {{service_name}} project.\n\nAfter reviewing your requirements and current schedule, I won''t be able to take on this project at the moment. I genuinely appreciate you reaching out and wish you every success with the build.\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY',
    true,
    90
  ),
  (
    'final-followup',
    'Final Follow-up',
    'Checking In — {{service_name}} Inquiry ({{query_reference}}) | ARRRY',
    E'Hi {{first_name}},\n\nI''m checking in one last time regarding your {{service_name}} inquiry ({{query_reference}}). If your priorities or timeline have shifted, no problem at all—feel free to reach back out whenever you''re ready to revisit the project.\n\nBest regards,\n{{owner_name}}\nFounder & Full Stack Developer\nARRRY',
    true,
    100
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- 7. Distributed PostgreSQL Rate Limiting for Contact & Outbound Email
-- ============================================================================

CREATE OR REPLACE FUNCTION public.check_contact_rate_limit(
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
  v_window_seconds integer;
  v_max_attempts integer;
  v_existing_count integer;
  v_existing_expires timestamptz;
  v_new_count integer;
  v_new_expires timestamptz;
BEGIN
  IF NOT private.verify_contact_server_secret(p_server_secret) THEN
    RAISE EXCEPTION 'Unauthorized contact rate-limit caller';
  END IF;

  IF p_key_hash IS NULL OR length(btrim(p_key_hash)) < 16 OR length(p_key_hash) > 128 THEN
    RAISE EXCEPTION 'Invalid rate-limit key hash';
  END IF;

  CASE p_namespace
    WHEN 'contact_ip' THEN
      v_window_seconds := 600; -- 10 minutes
      v_max_attempts := 5;
    WHEN 'contact_email' THEN
      v_window_seconds := 3600; -- 1 hour
      v_max_attempts := 5;
    WHEN 'contact_cooldown' THEN
      v_window_seconds := 60; -- 1 minute
      v_max_attempts := 1;
    WHEN 'owner_outbound' THEN
      v_window_seconds := 300; -- 5 minutes
      v_max_attempts := 30;
    ELSE
      RAISE EXCEPTION 'Unsupported contact rate-limit namespace: %', p_namespace;
  END CASE;

  DELETE FROM private.contact_rate_limits
  WHERE ctid IN (
    SELECT ctid
    FROM private.contact_rate_limits
    WHERE expires_at <= v_now - interval '1 minute'
    LIMIT 50
  );

  IF NOT COALESCE(p_record_hit, true) THEN
    SELECT rl.attempt_count, rl.expires_at
    INTO v_existing_count, v_existing_expires
    FROM private.contact_rate_limits rl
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

  INSERT INTO private.contact_rate_limits (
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
      WHEN private.contact_rate_limits.expires_at <= v_now THEN v_now
      ELSE private.contact_rate_limits.window_started_at
    END,
    expires_at = CASE
      WHEN private.contact_rate_limits.expires_at <= v_now THEN v_now + make_interval(secs => v_window_seconds)
      ELSE private.contact_rate_limits.expires_at
    END,
    attempt_count = CASE
      WHEN private.contact_rate_limits.expires_at <= v_now THEN 1
      ELSE LEAST(private.contact_rate_limits.attempt_count + 1, v_max_attempts + 1)
    END,
    updated_at = v_now
  RETURNING
    private.contact_rate_limits.attempt_count,
    private.contact_rate_limits.expires_at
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

REVOKE ALL ON FUNCTION public.check_contact_rate_limit(text, text, boolean, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_contact_rate_limit(text, text, boolean, text) TO anon, authenticated;

-- ============================================================================
-- 8. Atomic Contact Inquiry Submission RPC (Server-Secret Guarded)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.submit_contact_inquiry_atomic(
  p_server_secret text,
  p_idempotency_key text,
  p_full_name text,
  p_email text,
  p_normalized_email text,
  p_phone_e164 text,
  p_phone_country text,
  p_service_id text,
  p_service_name text,
  p_project_description text,
  p_budget_range text,
  p_budget_currency text,
  p_expected_timeline text,
  p_source text,
  p_source_page text,
  p_utm_source text,
  p_utm_medium text,
  p_utm_campaign text,
  p_owner_email text,
  p_notification_subject text,
  p_notification_text text,
  p_notification_html text,
  p_is_test boolean DEFAULT false
)
RETURNS TABLE (
  query_id uuid,
  reference_id text,
  message_id uuid,
  outbox_id uuid,
  is_duplicate boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := timezone('utc', now());
  v_year integer := EXTRACT(YEAR FROM v_now AT TIME ZONE 'Asia/Kolkata')::integer;
  v_seq integer;
  v_ref text;
  v_query_id uuid;
  v_message_id uuid;
  v_outbox_id uuid;
  v_existing private.contact_submission_idempotency%ROWTYPE;
BEGIN
  IF NOT private.verify_contact_server_secret(p_server_secret) THEN
    RAISE EXCEPTION 'Unauthorized contact submission caller';
  END IF;

  IF p_idempotency_key IS NULL OR length(btrim(p_idempotency_key)) < 8 THEN
    RAISE EXCEPTION 'Valid idempotency key required';
  END IF;

  -- Clean up expired idempotency keys in bounded batches
  DELETE FROM private.contact_submission_idempotency
  WHERE ctid IN (
    SELECT ctid
    FROM private.contact_submission_idempotency
    WHERE expires_at <= v_now
    LIMIT 50
  );

  -- Check if already submitted with this idempotency key
  SELECT *
  INTO v_existing
  FROM private.contact_submission_idempotency
  WHERE idempotency_key = p_idempotency_key
    AND expires_at > v_now;

  IF FOUND THEN
    RETURN QUERY SELECT
      v_existing.query_id,
      v_existing.reference_id,
      NULL::uuid,
      NULL::uuid,
      true;
    RETURN;
  END IF;

  -- Atomically increment yearly counter for ARQ-YYYY-NNNNNN
  INSERT INTO private.contact_ref_counters (ref_year, last_val, updated_at)
  VALUES (v_year, 1, v_now)
  ON CONFLICT (ref_year) DO UPDATE
  SET
    last_val = private.contact_ref_counters.last_val + 1,
    updated_at = v_now
  RETURNING last_val INTO v_seq;

  v_ref := format('ARQ-%s-%s', v_year, lpad(v_seq::text, 6, '0'));

  INSERT INTO public.contact_queries (
    reference_id,
    full_name,
    email,
    normalized_email,
    phone_e164,
    phone_country,
    service_id,
    service_name,
    project_description,
    budget_range,
    budget_currency,
    expected_timeline,
    source,
    source_page,
    utm_source,
    utm_medium,
    utm_campaign,
    status,
    priority,
    is_read,
    is_starred,
    is_test,
    last_activity_at
  )
  VALUES (
    v_ref,
    btrim(p_full_name),
    btrim(p_email),
    btrim(p_normalized_email),
    NULLIF(btrim(COALESCE(p_phone_e164, '')), ''),
    NULLIF(btrim(COALESCE(p_phone_country, '')), ''),
    btrim(p_service_id),
    btrim(p_service_name),
    btrim(p_project_description),
    NULLIF(btrim(COALESCE(p_budget_range, '')), ''),
    NULLIF(btrim(COALESCE(p_budget_currency, '')), ''),
    NULLIF(btrim(COALESCE(p_expected_timeline, '')), ''),
    COALESCE(NULLIF(btrim(COALESCE(p_source, '')), ''), 'website_contact'),
    COALESCE(NULLIF(btrim(COALESCE(p_source_page, '')), ''), '/contact'),
    NULLIF(btrim(COALESCE(p_utm_source, '')), ''),
    NULLIF(btrim(COALESCE(p_utm_medium, '')), ''),
    NULLIF(btrim(COALESCE(p_utm_campaign, '')), ''),
    'new',
    'normal',
    false,
    false,
    COALESCE(p_is_test, false),
    v_now
  )
  RETURNING id INTO v_query_id;

  -- Record idempotency key
  INSERT INTO private.contact_submission_idempotency (
    idempotency_key,
    query_id,
    reference_id,
    created_at,
    expires_at
  )
  VALUES (
    p_idempotency_key,
    v_query_id,
    v_ref,
    v_now,
    v_now + interval '24 hours'
  )
  ON CONFLICT (idempotency_key) DO NOTHING;

  -- Insert initial inbound message
  INSERT INTO public.contact_query_messages (
    query_id,
    direction,
    message_type,
    sender_name,
    sender_email,
    recipient_email,
    subject,
    body_text,
    provider,
    delivery_status,
    sent_at,
    delivered_at
  )
  VALUES (
    v_query_id,
    'inbound',
    'initial_inquiry',
    btrim(p_full_name),
    btrim(p_email),
    btrim(p_owner_email),
    format('New Project Inquiry — %s | %s', btrim(p_service_name), v_ref),
    btrim(p_project_description),
    'web_form',
    'delivered',
    v_now,
    v_now
  )
  RETURNING id INTO v_message_id;

  -- Insert activity event
  INSERT INTO public.contact_query_activity (
    query_id,
    actor_type,
    action,
    metadata,
    created_at
  )
  VALUES (
    v_query_id,
    'visitor',
    'inquiry_created',
    jsonb_build_object(
      'reference_id', v_ref,
      'service_id', btrim(p_service_id),
      'has_phone', (NULLIF(btrim(COALESCE(p_phone_e164, '')), '') IS NOT NULL)
    ),
    v_now
  );

  -- Enqueue owner notification in outbox (with reference_id replaced in subject/body)
  INSERT INTO public.contact_email_outbox (
    query_id,
    message_id,
    email_type,
    idempotency_key,
    recipient_email,
    reply_to_email,
    subject,
    body_text,
    body_html,
    delivery_status,
    attempt_count,
    next_attempt_at
  )
  VALUES (
    v_query_id,
    v_message_id,
    'owner_notification',
    format('owner-notify:%s', v_query_id),
    btrim(p_owner_email),
    btrim(p_email),
    replace(p_notification_subject, '{{REFERENCE_ID}}', v_ref),
    replace(replace(p_notification_text, '{{REFERENCE_ID}}', v_ref), '{{QUERY_ID}}', v_query_id::text),
    replace(replace(p_notification_html, '{{REFERENCE_ID}}', v_ref), '{{QUERY_ID}}', v_query_id::text),
    'queued',
    0,
    v_now
  )
  RETURNING id INTO v_outbox_id;

  RETURN QUERY SELECT
    v_query_id,
    v_ref,
    v_message_id,
    v_outbox_id,
    false;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_contact_inquiry_atomic(
  text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, boolean
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_contact_inquiry_atomic(
  text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, text, boolean
) TO anon, authenticated;

-- ============================================================================
-- 9. Outbox Claim, Completion & Webhook Processing RPCs
-- ============================================================================

CREATE OR REPLACE FUNCTION public.claim_contact_outbox_item(
  p_outbox_id uuid,
  p_server_secret text
)
RETURNS TABLE (
  id uuid,
  query_id uuid,
  message_id uuid,
  email_type text,
  idempotency_key text,
  recipient_email text,
  reply_to_email text,
  subject text,
  body_text text,
  body_html text,
  attempt_count integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := timezone('utc', now());
BEGIN
  IF NOT private.verify_contact_server_secret(p_server_secret) THEN
    RAISE EXCEPTION 'Unauthorized outbox caller';
  END IF;

  RETURN QUERY
  UPDATE public.contact_email_outbox o
  SET
    delivery_status = 'sending',
    locked_at = v_now,
    attempt_count = o.attempt_count + 1,
    updated_at = v_now
  WHERE o.id = p_outbox_id
    AND o.delivery_status IN ('queued', 'failed')
    AND o.attempt_count < 5
    AND (o.locked_at IS NULL OR o.locked_at < v_now - interval '2 minutes')
  RETURNING
    o.id,
    o.query_id,
    o.message_id,
    o.email_type,
    o.idempotency_key,
    o.recipient_email,
    o.reply_to_email,
    o.subject,
    o.body_text,
    o.body_html,
    o.attempt_count;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_contact_outbox_item(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_contact_outbox_item(uuid, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.complete_contact_outbox_item(
  p_outbox_id uuid,
  p_success boolean,
  p_provider_message_id text,
  p_error_message text,
  p_server_secret text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := timezone('utc', now());
  v_outbox public.contact_email_outbox%ROWTYPE;
  v_backoff_minutes integer;
BEGIN
  IF NOT private.verify_contact_server_secret(p_server_secret) THEN
    RAISE EXCEPTION 'Unauthorized outbox completion caller';
  END IF;

  SELECT * INTO v_outbox
  FROM public.contact_email_outbox
  WHERE id = p_outbox_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF p_success THEN
    UPDATE public.contact_email_outbox
    SET
      delivery_status = 'sent',
      provider_message_id = COALESCE(NULLIF(btrim(p_provider_message_id), ''), provider_message_id),
      sent_at = v_now,
      locked_at = NULL,
      last_error = NULL,
      updated_at = v_now
    WHERE id = p_outbox_id;

    IF v_outbox.email_type = 'owner_reply' AND v_outbox.message_id IS NOT NULL THEN
      UPDATE public.contact_query_messages
      SET
        delivery_status = 'sent',
        provider_message_id = COALESCE(NULLIF(btrim(p_provider_message_id), ''), provider_message_id),
        sent_at = v_now,
        failure_reason = NULL
      WHERE id = v_outbox.message_id;
    END IF;
  ELSE
    v_backoff_minutes := POWER(2, LEAST(v_outbox.attempt_count, 5))::integer;

    UPDATE public.contact_email_outbox
    SET
      delivery_status = 'failed',
      last_error = left(COALESCE(p_error_message, 'Delivery failed'), 500),
      next_attempt_at = v_now + make_interval(mins => v_backoff_minutes),
      locked_at = NULL,
      updated_at = v_now
    WHERE id = p_outbox_id;

    IF v_outbox.email_type = 'owner_reply' AND v_outbox.message_id IS NOT NULL THEN
      UPDATE public.contact_query_messages
      SET
        delivery_status = 'failed',
        failure_reason = left(COALESCE(p_error_message, 'Delivery failed'), 500),
        failed_at = v_now
      WHERE id = v_outbox.message_id;
    END IF;

    INSERT INTO public.contact_query_activity (query_id, actor_type, action, metadata, created_at)
    VALUES (
      v_outbox.query_id,
      'system',
      'email_delivery_failed',
      jsonb_build_object(
        'email_type', v_outbox.email_type,
        'attempt', v_outbox.attempt_count,
        'error', left(COALESCE(p_error_message, 'Unknown error'), 200)
      ),
      v_now
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_contact_outbox_item(uuid, boolean, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_contact_outbox_item(uuid, boolean, text, text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_pending_contact_outbox_items(
  p_limit integer,
  p_server_secret text
)
RETURNS TABLE (
  id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := timezone('utc', now());
BEGIN
  IF NOT private.verify_contact_server_secret(p_server_secret) THEN
    RAISE EXCEPTION 'Unauthorized outbox query caller';
  END IF;

  RETURN QUERY
  SELECT o.id
  FROM public.contact_email_outbox o
  WHERE o.delivery_status IN ('queued', 'failed')
    AND o.attempt_count < 5
    AND o.next_attempt_at <= v_now
    AND (o.locked_at IS NULL OR o.locked_at < v_now - interval '2 minutes')
  ORDER BY o.next_attempt_at ASC
  LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 10), 50));
END;
$$;

REVOKE ALL ON FUNCTION public.get_pending_contact_outbox_items(integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_pending_contact_outbox_items(integer, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.process_resend_webhook_event(
  p_event_id text,
  p_event_type text,
  p_provider_message_id text,
  p_failure_reason text,
  p_event_timestamp timestamptz,
  p_server_secret text
)
RETURNS TABLE (
  deduplicated boolean,
  updated_message boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := COALESCE(p_event_timestamp, timezone('utc', now()));
  v_new_status text;
  v_msg public.contact_query_messages%ROWTYPE;
  v_outbox public.contact_email_outbox%ROWTYPE;
BEGIN
  IF NOT private.verify_contact_server_secret(p_server_secret) THEN
    RAISE EXCEPTION 'Unauthorized webhook caller';
  END IF;

  INSERT INTO public.contact_webhook_events (provider, provider_event_id, event_type, payload_summary)
  VALUES (
    'resend',
    p_event_id,
    p_event_type,
    jsonb_build_object('provider_message_id', p_provider_message_id)
  )
  ON CONFLICT (provider, provider_event_id) DO NOTHING;

  IF NOT FOUND THEN
    RETURN QUERY SELECT true, false;
    RETURN;
  END IF;

  CASE p_event_type
    WHEN 'email.sent' THEN v_new_status := 'sent';
    WHEN 'email.delivered' THEN v_new_status := 'delivered';
    WHEN 'email.bounced' THEN v_new_status := 'bounced';
    WHEN 'email.complained' THEN v_new_status := 'complained';
    WHEN 'email.delivery_delayed' THEN v_new_status := 'sending';
    WHEN 'email.failed' THEN v_new_status := 'failed';
    ELSE
      RETURN QUERY SELECT false, false;
      RETURN;
  END CASE;

  IF p_provider_message_id IS NULL OR btrim(p_provider_message_id) = '' THEN
    RETURN QUERY SELECT false, false;
    RETURN;
  END IF;

  SELECT * INTO v_msg
  FROM public.contact_query_messages
  WHERE provider_message_id = p_provider_message_id
  LIMIT 1;

  IF FOUND THEN
    -- Prevent out-of-order downgrade (e.g., delivered -> sent)
    IF NOT (v_msg.delivery_status IN ('delivered', 'bounced', 'complained') AND v_new_status IN ('sent', 'sending')) THEN
      UPDATE public.contact_query_messages
      SET
        delivery_status = v_new_status,
        delivered_at = CASE WHEN v_new_status = 'delivered' THEN COALESCE(delivered_at, v_now) ELSE delivered_at END,
        bounced_at = CASE WHEN v_new_status = 'bounced' THEN COALESCE(bounced_at, v_now) ELSE bounced_at END,
        failed_at = CASE WHEN v_new_status IN ('failed', 'complained') THEN COALESCE(failed_at, v_now) ELSE failed_at END,
        failure_reason = CASE WHEN p_failure_reason IS NOT NULL THEN left(p_failure_reason, 500) ELSE failure_reason END
      WHERE id = v_msg.id;

      INSERT INTO public.contact_query_activity (query_id, actor_type, action, metadata, created_at)
      VALUES (
        v_msg.query_id,
        'webhook',
        format('email_%s', v_new_status),
        jsonb_build_object('message_id', v_msg.id, 'provider_message_id', p_provider_message_id),
        v_now
      );
    END IF;
  END IF;

  SELECT * INTO v_outbox
  FROM public.contact_email_outbox
  WHERE provider_message_id = p_provider_message_id
  LIMIT 1;

  IF FOUND THEN
    IF NOT (v_outbox.delivery_status IN ('delivered', 'bounced', 'complained') AND v_new_status IN ('sent', 'sending')) THEN
      UPDATE public.contact_email_outbox
      SET
        delivery_status = v_new_status,
        last_error = CASE WHEN p_failure_reason IS NOT NULL THEN left(p_failure_reason, 500) ELSE last_error END,
        updated_at = timezone('utc', now())
      WHERE id = v_outbox.id;
    END IF;
  END IF;

  RETURN QUERY SELECT false, FOUND;
END;
$$;

REVOKE ALL ON FUNCTION public.process_resend_webhook_event(text, text, text, text, timestamptz, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.process_resend_webhook_event(text, text, text, text, timestamptz, text) TO anon, authenticated;

-- ============================================================================
-- 10. Owner-Only Dashboard Aggregation RPCs
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_contact_unread_count()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_count integer;
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_email_otp_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized: active owner with Email OTP assurance required';
  END IF;

  SELECT count(*)::integer
  INTO v_count
  FROM public.contact_queries
  WHERE is_read = false
    AND status NOT IN ('spam', 'archived')
    AND is_test = false;

  RETURN COALESCE(v_count, 0);
END;
$$;

REVOKE ALL ON FUNCTION public.get_contact_unread_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_contact_unread_count() TO authenticated;

CREATE OR REPLACE FUNCTION public.get_contact_dashboard_summary()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now timestamptz := timezone('utc', now());
  v_today_start timestamptz := date_trunc('day', v_now AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata';
  v_week_start timestamptz := date_trunc('week', v_now AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata';
  v_month_start timestamptz := date_trunc('month', v_now AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata';
  v_result jsonb;
BEGIN
  IF NOT (private.is_active_owner() AND private.has_owner_email_otp_assurance()) THEN
    RAISE EXCEPTION 'Unauthorized: active owner with Email OTP assurance required';
  END IF;

  SELECT jsonb_build_object(
    'totalQueries', (SELECT count(*) FROM public.contact_queries WHERE status <> 'spam' AND is_test = false),
    'unreadQueries', (SELECT count(*) FROM public.contact_queries WHERE is_read = false AND status NOT IN ('spam', 'archived') AND is_test = false),
    'newQueries', (SELECT count(*) FROM public.contact_queries WHERE status = 'new' AND is_test = false),
    'awaitingReply', (SELECT count(*) FROM public.contact_queries WHERE status IN ('new', 'reviewing') AND first_replied_at IS NULL AND is_test = false),
    'inDiscussion', (SELECT count(*) FROM public.contact_queries WHERE status IN ('in_discussion', 'proposal_sent') AND is_test = false),
    'convertedProjects', (SELECT count(*) FROM public.contact_queries WHERE status = 'won' AND is_test = false),
    'closedQueries', (SELECT count(*) FROM public.contact_queries WHERE status IN ('closed', 'lost') AND is_test = false),
    'followupsDue', (SELECT count(*) FROM public.contact_query_followups f JOIN public.contact_queries q ON q.id = f.query_id WHERE f.status = 'pending' AND f.scheduled_for <= v_now + interval '24 hours' AND q.is_test = false),
    'todayQueries', (SELECT count(*) FROM public.contact_queries WHERE created_at >= v_today_start AND status <> 'spam' AND is_test = false),
    'weekQueries', (SELECT count(*) FROM public.contact_queries WHERE created_at >= v_week_start AND status <> 'spam' AND is_test = false),
    'monthQueries', (SELECT count(*) FROM public.contact_queries WHERE created_at >= v_month_start AND status <> 'spam' AND is_test = false),
    'avgFirstResponseMinutes', (
      SELECT ROUND(AVG(EXTRACT(EPOCH FROM (first_replied_at - created_at)) / 60.0))::integer
      FROM public.contact_queries
      WHERE first_replied_at IS NOT NULL AND status <> 'spam' AND is_test = false
    ),
    'eligibleCount', (SELECT count(*) FROM public.contact_queries WHERE status NOT IN ('spam', 'archived') AND is_test = false)
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.get_contact_dashboard_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_contact_dashboard_summary() TO authenticated;
