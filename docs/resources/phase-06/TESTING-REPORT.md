# PHASE-06 — Testing Report

| Check | Scope | Result |
|---|---|---|
| Eligibility & Fallback Unit Suite | `tests/unit/affiliate-eligibility.test.ts` (global switch, approval/commission coupling, expiry windows, redirect vs direct policy, official fallback) | PASS |
| Live Browser E2E | `supabase/tests/master-05-11-e2e.mjs` (Create programme, attach official & affiliate links, verify active `/go/[slug]` redirect, pause programme in editor, verify automatic official website fallback) | PASS |
| DB Constraints Check | Verified PostgreSQL `CHECK (commission_enabled = false OR (status = 'active' AND approval_confirmed = true))` aligned with editor form status transitions | PASS |
