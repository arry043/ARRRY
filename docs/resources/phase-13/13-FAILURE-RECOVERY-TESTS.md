# PHASE-13 — Failure & Recovery Tests

| Failure Scenario | Verified Behaviour | Evidence |
|---|---|---|
| **ENV A:** `RESOURCES_ENABLED=false`, `AFFILIATE_LINKS_ENABLED=false`, `RESOURCE_ANALYTICS_ENABLED=false` | Public marketing/blog/portfolio/services build (`35/35` static) and run identically; zero DB calls | `npm run build`, `playwright test` |
| **ENV B:** `RESOURCES_ENABLED=true`, `AFFILIATE_LINKS_ENABLED=false`, `RESOURCE_ANALYTICS_ENABLED=false` | Public `/resources` renders using official links only; affiliate CTAs & tracking disabled | `master-05-11-e2e.mjs` + `eligibility.ts` |
| **ENV C:** `RESOURCES_ENABLED=true` + unreachable endpoint (`127.0.0.1:59999`) | `/` remains `200 OK`; `/resources` renders clean error `StatePanel`; `sitemap.xml` logs warning & serves static routes | `master-05-11-e2e.mjs` (`25-query-error-state.png`), `playwright test` |
| **ENV D:** All flags enabled on isolated fictional fixtures | Full workflow, `/go/[slug]`, and analytics verified; safe defaults preserved in `.env.example` | `master-05-11-e2e.mjs`, `phase-12-13-verify.mjs` |
| **Invalid Media / Missing Resource** | `.svg` upload rejected safely; draft/archived/unknown slugs return HTTP `404` | `master-05-11-e2e.mjs` |
