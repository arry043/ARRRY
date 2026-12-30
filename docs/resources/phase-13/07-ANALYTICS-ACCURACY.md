# PHASE-13 — Analytics Accuracy Report

## Deterministic Fixture Verification (`phase-12-13-verify.mjs`)

- **Fixture Dataset:** `100` qualified `detail` views + `20` qualified outbound clicks (`12` `affiliate_link`, `8` `official_website`) tagged `utm_campaign=acc-<ts>`.
- **Expected:** Detail Views = `100`, Outbound Clicks = `20`, Affiliate Clicks = `12`, Official Clicks = `8`, Detail CTR = `20%`, Affiliate Share = `60%`.
- **Observed UI (`/admin/analytics`) & CSV (`/api/admin/analytics/export`):** Rendered `100`, `20%`, and CSV row `<slug>,100,20,12,20` identically.

## Additional Verified Guards (`tests/unit/analytics-and-crosslinks.test.ts` & E2E)

- Zero views returns `CTR = null` (displayed as `—`, never `NaN`/`Infinity`).
- Email-like UTMs (`@`) rejected by Zod; bot user-agents and `prefetch` headers ignored (`202`).
- Duplicate `event_id` deduplicated by Postgres (`ON CONFLICT (event_id) DO NOTHING`).
- CSV cells neutralized against formula injection (`=`, `+`, `-`, `@`).
- IST (`Asia/Kolkata`) boundaries respected across presets and custom date ranges; archived resources retain historical totals.
- Disabled `RESOURCE_ANALYTICS_ENABLED=false` ignores ingestion cleanly without breaking navigation.
