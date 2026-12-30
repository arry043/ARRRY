# 14 — Testing Report

## Automated Test Coverage

- **Unit Tests (`npm test`)**: 30 test files, 160 tests passing (`tests/unit/contact.test.ts`, `tests/unit/contact-queries-system.test.ts`, plus all 28 existing ARRRY unit suites).
  - Contact validation: Unicode names, email trimming & plus aliases, header injection rejection, optional E.164 phone normalization (India `+91` default & international), standalone `+91` treated as `null`.
  - Email & Templates: HTML escaping, branded customer reply (`contact@arrry.in`, never exposing `arifquerry@gmail.com`), template placeholder interpolation.
  - Webhooks: Svix HMAC-SHA256 signature verification and event deduplication.
  - API Route: `503` when disabled, `400` on honeypot/invalid input, `200` atomic DB persistence preserving inquiry even when Resend temporarily fails.
- **Playwright E2E (`npx playwright test tests/e2e/contact-query-management.spec.ts`)**: 9 tests passing across Chromium, Firefox, and WebKit (desktop + `375x812` mobile zero-overflow + protected `/admin/queries*` redirects).
- **Static & Security Gates**: `npm run typecheck`, `npm run lint`, `npm run build`, and `npm audit --omit=dev --audit-level=high` (`0 vulnerabilities`).
