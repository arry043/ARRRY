# Phase-15B — Testing & Benchmark Evidence

## 1. Automated Test Results

| Suite | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors) |
| Vitest Unit Suite | `npm test` | **PASS** — **28 files, 146 tests passed** |
| Production Build | `npm run build` | **PASS** — **36/36 static/SSG pages**, **103 kB** shared First Load JS |
| Playwright E2E (Chromium, Firefox, WebKit) | `npx playwright test` | **85 passed, 2 skipped** (intentional Chromium-only lab-perf skips) |
| Local Auth & Storage E2E | `node supabase/tests/local-auth-and-storage.mjs` | **PASS** |
| Distributed PG Rate-Limit | `node supabase/tests/distributed-rate-limit-test.mjs` | **PASS** (`p50=3.0ms p95=35.4ms` across 23 samples) |
| V2 Monetization E2E | `node supabase/tests/v2-monetization-e2e.mjs` | **PASS** |
| V2 Atomic RPC & 5k-tx Benchmark | `node supabase/tests/v2-benchmark-and-atomic-test.mjs` | **PASS** |
| Production Dependency Audit | `npm audit --omit=dev --audit-level=high` | **PASS** (0 vulnerabilities) |

## 2. Scale Benchmark (Local Docker PostgreSQL 17)

Tested against **5,001 `affiliate_transactions`**, **501 `affiliate_payouts`**, **1,000 `resources`**, and **20,000 `resource_views`** (all synthetic records cleaned up post-run):

- `get_v2_earnings_summary()` (20 runs): **p50 = 3.28 ms**, **p95 = 4.86 ms**
- Paginated `affiliate_transactions` (`25` rows + `count: 'exact'`, 20 runs): **p50 = 156.4 ms**, **p95 = 162.45 ms**
- `import_affiliate_transactions_atomic` rollback on invalid middle row: **0 partial rows committed**
- `create_payout_atomic` + `reverse_affiliate_payout`: **atomic rollback on bad tx ID**, partial settlement (`partially_settled`), and clean restoration to `confirmed` upon reversal.
