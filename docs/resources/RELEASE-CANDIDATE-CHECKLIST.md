# ARRRY Resources — Release Candidate Checklist

- [x] `npm run typecheck` passed
- [x] `npm run lint` passed
- [x] `npm test` passed (`26` files, `130` tests)
- [x] `npm audit --omit=dev --audit-level=high` (`0` vulnerabilities)
- [x] `supabase/tests/01_rls_and_schema_test.sql` passed
- [x] `supabase/tests/local-auth-and-storage.mjs` passed
- [x] `supabase/tests/master-05-11-e2e.mjs` passed
- [x] `supabase/tests/phase-12-13-verify.mjs` passed (SEO, 308 redirect, concurrency, clock boundary, 100/20/12 accuracy, 1k/20k benchmarks)
- [x] Cross-browser Playwright passed (`25/25` Chromium, `24/24` Firefox, `24/24` WebKit)
- [x] Local DB left clean (`0` test owners, `0` resources, `0` affiliate programmes, `12` seeded categories)
- [ ] Hosted Supabase provisioning & Phase-14 rollout (pending Phase-14)
