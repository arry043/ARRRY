# PHASE-06 — File Map

| File | Responsibility |
|---|---|
| [20261229000800_resources_affiliate_analytics_v1.sql](supabase/migrations/20261229000800_resources_affiliate_analytics_v1.sql) | Compliance columns and `public_resource_links` view |
| [schema.ts](src/lib/affiliates/schema.ts) | Affiliate programme & link Zod schemas + HTTPS URL safety |
| [eligibility.ts](src/lib/affiliates/eligibility.ts) | 8-layer eligibility evaluator and admin diagnostic messaging |
| [link-resolver.ts](src/lib/affiliates/link-resolver.ts) | Public primary CTA + fallback URL and tracking mode resolver |
| [admin-affiliates.ts](src/lib/server/admin-affiliates.ts) | Server-only AAL2 affiliate & link CRUD + pause/resume operations |
| [AffiliatesListClient.tsx](src/components/admin/affiliates/AffiliatesListClient.tsx) | Programmes list table & pause/resume UI |
| [AffiliateProgramEditorForm.tsx](src/components/admin/affiliates/AffiliateProgramEditorForm.tsx) | Full programme details, activation, commission, and restriction editor |
| [ResourceLinksManager.tsx](src/components/admin/affiliates/ResourceLinksManager.tsx) | Modal link editor with live eligibility badges on resource edit page |
| [affiliates/page.tsx](src/app/admin/(dashboard)/affiliates/page.tsx) | `/admin/affiliates` route |
| [affiliates/new/page.tsx](src/app/admin/(dashboard)/affiliates/new/page.tsx) | `/admin/affiliates/new` route |
| [affiliates/[id]/edit/page.tsx](src/app/admin/(dashboard)/affiliates/[id]/edit/page.tsx) | `/admin/affiliates/[id]/edit` route |
| [affiliate-eligibility.test.ts](tests/unit/affiliate-eligibility.test.ts) | Unit tests covering all 8 monetization eligibility layers & fallback |
