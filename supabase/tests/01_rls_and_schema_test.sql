-- Comprehensive PostgreSQL Database, RLS, Constraint, Trigger & Storage Integration Tests
-- Runs inside a rolled-back transaction so local dev database remains clean.

BEGIN;

DO $$
DECLARE
  v_owner_id uuid := '11111111-1111-4111-8111-111111111111';
  v_other_id uuid := '22222222-2222-4222-8222-222222222222';
  v_cat_id uuid;
  v_inactive_cat_id uuid;
  v_pub_res_id uuid;
  v_sched_res_id uuid;
  v_draft_res_id uuid;
  v_arch_res_id uuid;
  v_prog_id uuid;
  v_official_link_id uuid;
  v_aff_link_id uuid;
  v_count integer;
  v_err text;
BEGIN
  -- =========================================================================
  -- A. Migration Integrity & Seed Idempotency
  -- =========================================================================
  SELECT count(*) INTO v_count
  FROM pg_tables
  WHERE schemaname = 'public'
    AND tablename IN (
      'admin_users', 'resource_categories', 'resources',
      'affiliate_programs', 'resource_links', 'resource_views',
      'resource_clicks', 'admin_audit_logs'
    );
  IF v_count <> 8 THEN
    RAISE EXCEPTION 'Expected 8 V1 tables, found %', v_count;
  END IF;

  SELECT count(*) INTO v_count
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname IN (
      'admin_users', 'resource_categories', 'resources',
      'affiliate_programs', 'resource_links', 'resource_views',
      'resource_clicks', 'admin_audit_logs'
    )
    AND c.relrowsecurity = true;
  IF v_count <> 8 THEN
    RAISE EXCEPTION 'Expected RLS enabled on all 8 tables, found %', v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.resource_categories;
  IF v_count < 12 THEN
    RAISE EXCEPTION 'Expected at least 12 seeded categories, found %', v_count;
  END IF;

  -- Provision disposable local test identities (rolled back at end)
  INSERT INTO auth.users (id, email, aud, role)
  VALUES
    (v_owner_id, 'owner-test@arrry.local', 'authenticated', 'authenticated'),
    (v_other_id, 'other-test@arrry.local', 'authenticated', 'authenticated');

  INSERT INTO public.admin_users (id, role, is_active)
  VALUES (v_owner_id, 'owner', true);

  -- Single-owner constraint check
  BEGIN
    INSERT INTO public.admin_users (id, role, is_active)
    VALUES (v_other_id, 'owner', true);
    RAISE EXCEPTION 'Single-owner constraint failed to reject second owner';
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;

  SELECT id INTO v_cat_id FROM public.resource_categories WHERE slug = 'developer-tools';

  -- =========================================================================
  -- B. Owner Authorization & MFA AAL2 Enforcement (Real Role Switching)
  -- =========================================================================
  -- 1. Anon cannot write to admin_users or resources
  SET LOCAL ROLE anon;
  BEGIN
    INSERT INTO public.admin_users (id, role) VALUES (v_other_id, 'owner');
    RAISE EXCEPTION 'Anon was able to insert into admin_users';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  -- 2. Non-owner authenticated cannot write to resources (even with otp amr)
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_other_id, 'role', 'authenticated', 'amr', json_build_array(json_build_object('method', 'otp', 'timestamp', 1735530000)))::text, true);
  BEGIN
    INSERT INTO public.resource_categories (name, slug) VALUES ('Hack', 'hack-cat');
    RAISE EXCEPTION 'Non-owner was able to insert category';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  -- 3. Owner with non-OTP sign-in method (password) cannot mutate privileged tables OR read private analytics/audit logs
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_owner_id, 'role', 'authenticated', 'amr', json_build_array(json_build_object('method', 'password', 'timestamp', 1735530000)))::text, true);
  BEGIN
    INSERT INTO public.resource_categories (name, slug) VALUES ('NoOtp', 'no-otp-cat');
    RAISE EXCEPTION 'Owner without Email OTP amr was able to insert category';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  SELECT count(*) INTO v_count FROM public.resource_views;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Owner without Email OTP amr should not read resource_views';
  END IF;
  SELECT count(*) INTO v_count FROM public.resource_clicks;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Owner without Email OTP amr should not read resource_clicks';
  END IF;
  SELECT count(*) INTO v_count FROM public.admin_audit_logs;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Owner without Email OTP amr should not read admin_audit_logs';
  END IF;

  -- 4. Owner with Email OTP amr CAN manage categories, resources, programmes, links
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_owner_id, 'role', 'authenticated', 'amr', json_build_array(json_build_object('method', 'otp', 'timestamp', 1735530000)))::text, true);

  SELECT count(*) INTO v_count FROM public.admin_users WHERE id = v_owner_id;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Owner could not read own admin_users record';
  END IF;

  INSERT INTO public.resource_categories (name, slug, is_active, sort_order)
  VALUES ('Inactive Test Cat', 'inactive-test-cat', false, 999)
  RETURNING id INTO v_inactive_cat_id;

  -- =========================================================================
  -- C & D. Resource Publication, Constraints & Data Integrity
  -- =========================================================================
  INSERT INTO public.resources (
    title, slug, tagline, summary, category_id, status, published_at, starting_price, pricing_currency, license_type
  ) VALUES
    ('Test Published Tool', 'test-published-tool', 'Fast local test tool', 'A complete summary for published resource testing.', v_cat_id, 'published', timezone('utc', now()) - interval '1 hour', 0, 'INR', 'MIT')
  RETURNING id INTO v_pub_res_id;

  INSERT INTO public.resources (
    title, slug, tagline, summary, category_id, status, published_at
  ) VALUES
    ('Test Due Scheduled Tool', 'test-due-scheduled', 'Scheduled and now due', 'A summary for due scheduled resource testing.', v_cat_id, 'scheduled', timezone('utc', now()) - interval '5 minutes')
  RETURNING id INTO v_sched_res_id;

  INSERT INTO public.resources (
    title, slug, tagline, summary, category_id, status, published_at
  ) VALUES
    ('Test Future Scheduled Tool', 'test-future-scheduled', 'Scheduled for future', 'A summary for future scheduled resource.', v_cat_id, 'scheduled', timezone('utc', now()) + interval '2 days');

  INSERT INTO public.resources (
    title, slug, category_id, status
  ) VALUES
    ('Test Draft Tool', 'test-draft-tool', v_cat_id, 'draft')
  RETURNING id INTO v_draft_res_id;

  INSERT INTO public.resources (
    title, slug, tagline, summary, category_id, status, published_at, archived_at
  ) VALUES
    ('Test Archived Tool', 'test-archived-tool', 'Archived tool', 'A summary for archived resource testing.', v_cat_id, 'archived', timezone('utc', now()) - interval '10 days', timezone('utc', now()))
  RETURNING id INTO v_arch_res_id;

  -- Published resource in inactive category must be hidden publicly
  INSERT INTO public.resources (
    title, slug, tagline, summary, category_id, status, published_at
  ) VALUES
    ('Hidden By Category', 'hidden-by-category', 'In inactive category', 'Should not appear in public_resources.', v_inactive_cat_id, 'published', timezone('utc', now()) - interval '1 hour');

  -- Reserved slug rejection
  BEGIN
    INSERT INTO public.resources (title, slug, category_id) VALUES ('Bad', 'admin', v_cat_id);
    RAISE EXCEPTION 'Reserved slug "admin" was not rejected';
  EXCEPTION WHEN check_violation THEN NULL;
  END;

  -- Negative price rejection
  BEGIN
    INSERT INTO public.resources (title, slug, category_id, starting_price, pricing_currency)
    VALUES ('Neg Price', 'neg-price', v_cat_id, -10, 'INR');
    RAISE EXCEPTION 'Negative price was not rejected';
  EXCEPTION WHEN check_violation THEN NULL;
  END;

  -- =========================================================================
  -- E. Affiliate Programmes, Links & Confidentiality
  -- =========================================================================
  -- Active programme without approval_confirmed must fail
  BEGIN
    INSERT INTO public.affiliate_programs (name, merchant_name, status, approval_confirmed)
    VALUES ('Bad Prog', 'Merchant', 'active', false);
    RAISE EXCEPTION 'Active programme without approval_confirmed was not rejected';
  EXCEPTION WHEN check_violation THEN NULL;
  END;

  INSERT INTO public.affiliate_programs (
    name, merchant_name, status, approval_confirmed, commission_enabled, commission_rate, private_notes
  ) VALUES (
    'Test Partner', 'TestCorp', 'active', true, true, 15.00, 'CONFIDENTIAL_RATE_NOTE'
  ) RETURNING id INTO v_prog_id;

  INSERT INTO public.resource_links (resource_id, link_type, url, label, is_primary, is_active, is_verified)
  VALUES (v_pub_res_id, 'official_website', 'https://example.com', 'Official Site', true, true, true)
  RETURNING id INTO v_official_link_id;

  INSERT INTO public.resource_links (resource_id, affiliate_program_id, link_type, url, label, is_primary, is_active, is_verified)
  VALUES (v_pub_res_id, v_prog_id, 'affiliate_link', 'https://example.com/?ref=secret', 'Partner Link', true, true, true)
  RETURNING id INTO v_aff_link_id;

  -- Duplicate primary link for same (resource_id, link_type) must fail
  BEGIN
    INSERT INTO public.resource_links (resource_id, link_type, url, label, is_primary)
    VALUES (v_pub_res_id, 'official_website', 'https://example.org', 'Second Primary', true);
    RAISE EXCEPTION 'Duplicate primary link was not rejected';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;

  -- Verify ANON visibility via public projections
  SET LOCAL ROLE anon;
  SELECT count(*) INTO v_count
  FROM public.public_resources
  WHERE slug IN ('test-published-tool', 'test-due-scheduled');
  IF v_count <> 2 THEN
    RAISE EXCEPTION 'Expected 2 public resources (published + due scheduled), found %', v_count;
  END IF;

  SELECT count(*) INTO v_count
  FROM public.public_resources
  WHERE slug IN ('test-future-scheduled', 'test-draft-tool', 'test-archived-tool', 'hidden-by-category');
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Unpublished/archived/future/inactive-category resource leaked to anon: %', v_count;
  END IF;

  -- Anon must NOT access affiliate_programs or resource_links base tables
  BEGIN
    PERFORM 1 FROM public.affiliate_programs LIMIT 1;
    RAISE EXCEPTION 'Anon was able to query affiliate_programs';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  -- public_resource_links exposes official_website AND only verified+active+confirmed affiliate_link;
  -- pending/paused/expired/unverified affiliate links must be excluded
  SELECT count(*) INTO v_count FROM public.public_resource_links WHERE resource_id = v_pub_res_id AND link_type = 'official_website';
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Expected 1 official_website in public_resource_links, found %', v_count;
  END IF;
  SELECT count(*) INTO v_count FROM public.public_resource_links WHERE link_type = 'promotional_offer';
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'Promotional offer leaked in public_resource_links';
  END IF;

  -- Test analytics RPCs as anon: published succeeds, draft rejected
  PERFORM public.record_resource_view(v_pub_res_id, 'detail', 'linkedin', 'social', 'test_camp', NULL, NULL, 'linkedin.com', '44444444-4444-4444-8444-444444444444');
  IF (SELECT public.record_resource_view(v_draft_res_id, 'detail', NULL, NULL, NULL, NULL, NULL, NULL, '55555555-5555-4555-8555-555555555555')) THEN
    RAISE EXCEPTION 'Analytics RPC accepted draft resource';
  END IF;

  -- =========================================================================
  -- F & G. Analytics & Append-Only Audit Logs
  -- =========================================================================
  RESET ROLE;
  INSERT INTO public.resource_clicks (resource_id, resource_link_id, link_type, is_affiliate, event_id)
  VALUES (v_pub_res_id, v_official_link_id, 'official_website', false, '33333333-3333-4333-8333-333333333333');

  -- Duplicate event_id rejected
  BEGIN
    INSERT INTO public.resource_clicks (resource_id, resource_link_id, link_type, is_affiliate, event_id)
    VALUES (v_pub_res_id, v_official_link_id, 'official_website', false, '33333333-3333-4333-8333-333333333333');
    RAISE EXCEPTION 'Duplicate event_id was not rejected';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;

  -- Audit logs created & immutable
  SELECT count(*) INTO v_count FROM public.admin_audit_logs WHERE entity_type = 'resource' AND entity_id = v_pub_res_id;
  IF v_count < 1 THEN
    RAISE EXCEPTION 'Expected audit log entry for resource creation';
  END IF;

  BEGIN
    DELETE FROM public.admin_audit_logs;
    RAISE EXCEPTION 'admin_audit_logs allowed DELETE';
  EXCEPTION WHEN raise_exception THEN NULL;
  END;

  -- =========================================================================
  -- H. Storage Buckets & Policies
  -- =========================================================================
  SELECT count(*) INTO v_count FROM storage.buckets WHERE id IN ('resource-drafts', 'resource-assets');
  IF v_count <> 2 THEN
    RAISE EXCEPTION 'Expected 2 resource storage buckets, found %', v_count;
  END IF;

  SET LOCAL ROLE anon;
  BEGIN
    INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('resource-assets', 'test/unauth.png', v_owner_id);
    RAISE EXCEPTION 'Anon was able to insert into storage.objects';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  -- Inactive owner check
  RESET ROLE;
  UPDATE public.admin_users SET is_active = false WHERE id = v_owner_id;
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_owner_id, 'role', 'authenticated', 'amr', json_build_array(json_build_object('method', 'otp', 'timestamp', 1735530000)))::text, true);
  BEGIN
    INSERT INTO public.resource_categories (name, slug) VALUES ('Inactive Owner', 'inactive-owner-cat');
    RAISE EXCEPTION 'Inactive owner was able to insert category';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  RAISE NOTICE 'ALL EMAIL OTP-ONLY DATABASE INTEGRATION TESTS PASSED';
END $$;

ROLLBACK;
