# PHASE-06 — File Map

| File | Responsibility |
|---|---|
| [20261229000800_resources_affiliate_analytics_v1.sql](file:///Users/arry03/Desktop/ARRRY/ARRRY/supabase/migrations/20261229000800_resources_affiliate_analytics_v1.sql) | Compliance columns and `public_resource_links` view |
| [schema.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/lib/affiliates/schema.ts) | Affiliate programme & link Zod schemas + HTTPS URL safety |
| [eligibility.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/lib/affiliates/eligibility.ts) | 8-layer eligibility evaluator and admin diagnostic messaging |
| [link-resolver.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/lib/affiliates/link-resolver.ts) | Public primary CTA + fallback URL and tracking mode resolver |
| [admin-affiliates.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/lib/server/admin-affiliates.ts) | Server-only AAL2 affiliate & link CRUD + pause/resume operations |
| [AffiliatesListClient.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/admin/affiliates/AffiliatesListClient.tsx) | Programmes list table & pause/resume UI |
| [AffiliateProgramEditorForm.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/admin/affiliates/AffiliateProgramEditorForm.tsx) | Full programme details, activation, commission, and restriction editor |
| [ResourceLinksManager.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/admin/affiliates/ResourceLinksManager.tsx) | Modal link editor with live eligibility badges on resource edit page |
| [affiliates/page.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/admin/(dashboard)/affiliates/page.tsx) | `/admin/affiliates` route |
| [affiliates/new/page.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/admin/(dashboard)/affiliates/new/page.tsx) | `/admin/affiliates/new` route |
| [affiliates/[id]/edit/page.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/admin/(dashboard)/affiliates/[id]/edit/page.tsx) | `/admin/affiliates/[id]/edit` route |
| [affiliate-eligibility.test.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/tests/unit/affiliate-eligibility.test.ts) | Unit tests covering all 8 monetization eligibility layers & fallback |
