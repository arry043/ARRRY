# PHASE-09 — File Map

| File | Responsibility |
|---|---|
| [disclosure.ts](src/content/disclosure.ts) | Single source of truth for Affiliate Disclosure editorial sections |
| [disclosure/page.tsx](src/app/disclosure/page.tsx) | Public static `/disclosure` transparency page |
| [AffiliateDisclosure.tsx](src/components/resources/AffiliateDisclosure.tsx) | Reusable contextual inline/banner disclosure component (`directory`, `detail`, `card`, `inline`) |
| [privacy-policy/page.tsx](src/app/privacy-policy/page.tsx) | Updated with Section 4 on Resources analytics & affiliate links |
| [sitemap.ts](src/app/sitemap.ts) | Includes `/disclosure` plus dynamic `/resources` entries when enabled |
| [robots.ts](src/app/robots.ts) | Disallows `/api/`, `/admin/`, `/auth/`, `/go/` from crawler indexing |
