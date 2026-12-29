# PHASE-05 — Resource & Category CRUD Implementation

## Scope Implemented

1. **Database Extension (`supabase/migrations/20261229000800_resources_affiliate_analytics_v1.sql`):**
   - Added `experience_note`, `billing_interval`, `practical_use_cases`, `last_reviewed_at` columns and GIN indexes (`related_blog_slugs`, `related_project_slugs`, `related_service_slugs`) to `public.resources`.
   - Updated `public.public_resources` projection and regenerated `src/types/database.generated.ts`.
2. **Validation & Security Primitives:**
   - `src/lib/resources/schema.ts`: strict Zod validation for resources/categories, reserved slug rejection, separated pricing (`pricing_model`, `starting_price`, `pricing_currency`, `billing_interval`) and licensing (`license_type`), alt text enforcement, publication/schedule rules, and IST (`Asia/Kolkata`) ↔ UTC conversion helpers.
   - `src/lib/resources/markdown.ts` + `src/components/resources/SafeMarkdown.tsx`: strict line-by-line block & inline Markdown parser supporting only `https://`/`http://`/relative safe links and rejecting raw HTML/XSS (`javascript:`, `<script>`).
   - `src/lib/resources/image-validation.ts` + `src/lib/resources/storage-url.ts`: magic-byte header verification restricting uploads to PNG, JPEG, WebP, and AVIF (<= 2 MiB) and rejecting SVG/disguised files.
   - `src/lib/resources/revalidate.ts`: unified `revalidatePath` helper for public & admin resource paths.
3. **Server Actions (`src/lib/server/admin-categories.ts`, `src/lib/server/admin-resources.ts`):**
   - All reads/mutations protected by `requireAdmin()` / `requireAdminAction()` (active owner + verified AAL2 MFA).
   - Optimistic concurrency checks via `expected_updated_at`.
   - Private `resource-drafts` staging uploads promoted to `resource-assets` automatically when publishing or scheduling.
   - Category deactivation suppresses public visibility without data loss; deletion with assigned resources requires category reassignment.
   - Product duplication resets publication status/timestamps, featured flag, and excludes analytics/private links.
4. **Admin UI (`src/app/admin/(dashboard)/categories/`, `src/app/admin/(dashboard)/resources/**`):**
   - Activated `Resources` and `Categories` navigation items in `src/config/admin-navigation.ts`.
   - Built `CategoriesManagerClient`, `ResourceListClient` (search, filters, sorting, server pagination, row actions), `ResourceEditorForm` (sections A–I, Markdown preview tab, `Cmd+S`/`Ctrl+S`, unsaved-change guard), and `PrivateResourcePreviewPage`.
