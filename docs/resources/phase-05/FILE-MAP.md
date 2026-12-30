# PHASE-05 — File Map

| File | Responsibility |
|---|---|
| [20261229000800_resources_affiliate_analytics_v1.sql](supabase/migrations/20261229000800_resources_affiliate_analytics_v1.sql) | Schema extension, GIN indexes, `public_resources` update |
| [schema.ts](src/lib/resources/schema.ts) | Resource & category Zod schemas, IST/UTC converters, slug rules |
| [markdown.ts](src/lib/resources/markdown.ts) | Zero-HTML safe Markdown tokenizer |
| [image-validation.ts](src/lib/resources/image-validation.ts) | Binary magic-byte validation for PNG/JPEG/WebP/AVIF |
| [storage-url.ts](src/lib/resources/storage-url.ts) | Bucket parsing and public storage URL builder |
| [revalidate.ts](src/lib/resources/revalidate.ts) | Centralized Next.js path revalidation for resources |
| [admin-categories.ts](src/lib/server/admin-categories.ts) | Category server queries and AAL2 mutations |
| [admin-resources.ts](src/lib/server/admin-resources.ts) | Resource list/detail/upload/publish/duplicate AAL2 server operations |
| [SafeMarkdown.tsx](src/components/resources/SafeMarkdown.tsx) | React Markdown renderer with safe external links |
| [CategoriesManagerClient.tsx](src/components/admin/categories/CategoriesManagerClient.tsx) | Category table, modal create/edit, and reassignment delete flow |
| [ResourceListClient.tsx](src/components/admin/resources/ResourceListClient.tsx) | Searchable/filterable paginated resource CRUD table & mobile cards |
| [ResourceEditorForm.tsx](src/components/admin/resources/ResourceEditorForm.tsx) | Full product editor with media upload & publishing panel |
| [categories/page.tsx](src/app/admin/(dashboard)/categories/page.tsx) | `/admin/categories` route |
| [resources/page.tsx](src/app/admin/(dashboard)/resources/page.tsx) | `/admin/resources` route |
| [resources/new/page.tsx](src/app/admin/(dashboard)/resources/new/page.tsx) | `/admin/resources/new` route |
| [resources/[id]/edit/page.tsx](src/app/admin/(dashboard)/resources/[id]/edit/page.tsx) | `/admin/resources/[id]/edit` route |
| [resources/[id]/preview/page.tsx](src/app/admin/(dashboard)/resources/[id]/preview/page.tsx) | `/admin/resources/[id]/preview` private draft/schedule preview |
| [resources-crud-and-markdown.test.ts](tests/unit/resources-crud-and-markdown.test.ts) | Unit tests for slug, pricing, markdown XSS, magic-byte validation |
