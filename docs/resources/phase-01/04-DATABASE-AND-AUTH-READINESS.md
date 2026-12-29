# 04 — Database & Authentication Readiness

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-01 (Audit & Integration Planning)  
**Related:** [02-ARCHITECTURE-INTEGRATION.md](./02-ARCHITECTURE-INTEGRATION.md) | [05-AFFILIATE-AND-ANALYTICS-ARCHITECTURE.md](./05-AFFILIATE-AND-ANALYTICS-ARCHITECTURE.md) | [06-SEO-SECURITY-PERFORMANCE.md](./06-SEO-SECURITY-PERFORMANCE.md)

---

## 1. Supabase Integration Architecture (`PROPOSED`)

- **Database:** Supabase PostgreSQL with Row Level Security (RLS) enabled on **every** table.
- **Auth:** Supabase Auth (`@supabase/ssr` + `@supabase/supabase-js`) with Email OTP / Magic Link + MFA (TOTP) for single-owner admin.
- **Storage:** Supabase Storage (`resource-images` public-read bucket with admin-only write/delete RLS policies, max file size & MIME type validation).
- **Data Access Separation:**
  - **Public RSC / `sitemap.ts`:** Uses anon client (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) with explicit column projections (`select('id, slug, title, ...')`) — never `select('*')` on tables containing admin notes or private affiliate data.
  - **Private Admin RSC / Server Actions:** Uses cookie-authenticated SSR client verified by `requireAdmin()`, never bypassing RLS for normal admin CRUD.
  - **Click Logging (`/go/[slug]` or `/api/analytics/click`):** Uses server-only service-role client (or `SECURITY DEFINER` RPC) strictly for inserting anonymized click events without exposing read access.

---

## 2. Conceptual Data Model (`PROPOSED`)

### V1 Core Tables
1. `admin_users` — `id` (UUID PK, FK `auth.users.id`), `email`, `role` (`'owner'`), `is_active`, `created_at`. Admin-only RLS.
2. `resource_categories` — `id` (UUID PK), `slug` (unique), `name`, `description`, `icon`, `sort_order`, `is_active`, `created_at`, `updated_at`. Public read where `is_active = true`.
3. `affiliate_programs` — `id` (UUID PK), `name`, `network`, `status` (`not_applied`, `applied`, `pending_approval`, `approved`, `active`, `paused`, `rejected`, `expired`), `commission_type`, `commission_rate`, `cookie_window_days`, `allows_redirect` (boolean), `affiliate_account_ref`, `notes` (private!), `created_at`, `updated_at`. **Strictly admin-only RLS (never public).**
4. `resources` — `id` (UUID PK), `slug` (unique), `title`, `tagline`, `summary`, `review_body`, `category_id` (FK `resource_categories`), `status` (`draft`, `scheduled`, `published`, `archived`), `published_at`, `experience_level` (`personally_used`, `production_tested`, `currently_exploring`, `research_based`, `arrry_product`), `pricing_model` (`free`, `freemium`, `paid`, `open_source`, `custom`), `license_type` (separate field from pricing), `pricing_note`, `is_featured`, `logo_url`, `cover_image_url`, `pros` (`jsonb`), `cons` (`jsonb`), `related_blog_slugs` (`text[]`), `related_project_slugs` (`text[]`), `seo_title`, `seo_description`, `created_at`, `updated_at`. Public read ONLY when `status IN ('published', 'scheduled') AND published_at <= now()`.
5. `resource_links` — `id` (UUID PK), `resource_id` (FK `resources` ON DELETE CASCADE), `affiliate_program_id` (FK `affiliate_programs` ON DELETE SET NULL), `link_type` (`official_website`, `affiliate_link`, `documentation`, `github_repo`, `tutorial`, `download`, `promotional_offer`), `url`, `label`, `is_primary`, `is_active`, `created_at`, `updated_at`. Public read via explicit projection/view excluding private program metadata.
6. `resource_clicks` — `id` (UUID PK), `resource_id` (FK `resources`), `resource_link_id` (FK `resource_links`), `link_type`, `cta_placement`, `utm_source`, `utm_medium`, `utm_campaign`, `referrer_host`, `visitor_hash` (salted daily/session hash, no raw IP), `is_affiliate`, `created_at`. Insert via server handler only; read admin-only.
7. `admin_audit_logs` — `id` (UUID PK), `admin_user_id` (FK `admin_users`), `action`, `entity_type`, `entity_id`, `metadata` (`jsonb`), `created_at`. Admin-only insert/read.

### V2 Deferred Tables (Phase-15+)
`collections`, `collection_resources`, `resource_offers`, `affiliate_transactions`, `link_health_checks`, `resource_relationships`, `resource_views`.

### Conceptual ER Diagram

```mermaid
erDiagram
    resource_categories ||--o{ resources : "categorizes"
    resources ||--o{ resource_links : "has"
    affiliate_programs ||--o{ resource_links : "governs (optional)"
    resources ||--o{ resource_clicks : "tracks"
    resource_links ||--o{ resource_clicks : "records"
    admin_users ||--o{ admin_audit_logs : "performs"
```

---

## 3. Authentication & Authorization Lifecycle (`PROPOSED`)

- **Public Registration Disabled:** Disable email signups in Supabase Auth (`enable_signup = false` / invite-only); only the single owner account exists.
- **Verified Admin Identity:** `requireAdmin()` helper verifies `supabase.auth.getUser()` (never `getSession()` alone on the server) AND checks `user.id === serverEnv.ADMIN_USER_ID` AND active row in `admin_users`.
- **Defense in Depth:** Middleware guards `/admin/*` UX redirects, while **every** Admin Server Component, Server Action, and Admin API route independently calls `requireAdmin()`, and PostgreSQL RLS enforces `auth.uid() IN (SELECT id FROM admin_users WHERE is_active = true)`.

```mermaid
sequenceDiagram
    participant Owner as "Owner Browser"
    participant MW as "Next.js Middleware"
    participant Auth as "Supabase Auth"
    participant Admin as "Admin RSC / Action"
    participant DB as "PostgreSQL + RLS"

    Owner->>MW: "GET /admin"
    MW->>Auth: "getUser() via @supabase/ssr cookies"
    alt "No valid session"
        MW-->>Owner: "Redirect /admin/login"
        Owner->>Auth: "Email OTP / Magic Link + MFA"
        Auth-->>Owner: "Redirect /auth/callback"
    end
    MW->>Admin: "Allow request"
    Admin->>Auth: "requireAdmin(): getUser() + ADMIN_USER_ID check"
    Admin->>DB: "Query/Mutate with user JWT"
    DB->>DB: "RLS checks auth.uid() in admin_users"
    DB-->>Admin: "Authorized data"
```
