# 02 — Database Schema (V1 & Deferred V2)

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-02  
**Migrations:** `supabase/migrations/20261229000100_*` through `20261229000600_*`

---

## 1. V1 Core Tables (`VERIFIED`)

1. **`public.admin_users`** — Single-owner identity (`id` UUID PK FK `auth.users(id)` `ON DELETE CASCADE`, `role` `CHECK (role = 'owner')`, `is_active`, `created_at`, `updated_at`, `last_login_at`). Partial unique index `admin_users_single_owner_idx` enforces at most one `'owner'` row.
2. **`public.resource_categories`** — `id` (UUID PK), `name` (2–80 chars), `slug` (unique kebab-case), `description`, `icon`, `sort_order` (>=0), `is_active`, `created_at`, `updated_at`.
3. **`public.resources`** — `id` (UUID PK), `title`, `slug` (unique kebab-case, reserved slugs blocked via `CHECK`), `tagline`, `summary`, `category_id` (FK `resource_categories` `ON DELETE RESTRICT`), editorial fields (`review_body`, `personal_recommendation`, `best_for[]`, `think_twice_if[]`, `pros[]`, `cons[]`, `key_features[]`, `experience_level`), pricing/licensing (`pricing_model`, `license_type`, `pricing_note`, `starting_price numeric(12,2)`, `pricing_currency char(3)`, `pricing_checked_at`), media (`logo_path`, `logo_alt`, `cover_image_path`, `cover_image_alt`), publication (`status`, `published_at`, `archived_at`, `is_featured`, `sort_order`), relationships (`related_blog_slugs[]`, `related_project_slugs[]`, `related_service_slugs[]`), SEO (`seo_title`, `seo_description`), `created_at`, `updated_at`, `created_by`, `updated_by`.
4. **`public.affiliate_programs`** — `id` (UUID PK), `name`, `network`, `merchant_name`, `status` (`not_applied`, `applied`, `pending_approval`, `approved`, `active`, `paused`, `rejected`, `expired`), `approval_confirmed`, `commission_enabled`, `commission_type`, `commission_rate numeric(6,2)`, `fixed_commission_amount numeric(12,2)`, `commission_currency char(3)` (default `'INR'`), `cookie_window_days`, `allows_redirect` (default `false`), `affiliate_account_ref`, `programme_url`, `terms_url`, `approved_at`, `activated_at`, `expires_at`, `last_verified_at`, `private_notes`, `created_at`, `updated_at`.
5. **`public.resource_links`** — `id` (UUID PK), `resource_id` (FK `resources` `ON DELETE CASCADE`), `affiliate_program_id` (FK `affiliate_programs` `ON DELETE SET NULL`), `link_type`, `url` (`https://`), `label`, `is_primary`, `is_active`, `is_verified`, `verified_at`, `starts_at`, `expires_at`, `sort_order`, `created_at`, `updated_at`. Partial unique index `resource_links_one_primary_per_type_idx` prevents conflicting primary links per `(resource_id, link_type)`.
6. **`public.resource_views`** — `id`, `resource_id` (`ON DELETE RESTRICT`), `page_type`, `source`, `medium`, `campaign`, `referrer_host`, `event_id` (UUID UNIQUE), `occurred_at`.
7. **`public.resource_clicks`** — `id`, `resource_id` (`ON DELETE RESTRICT`), `resource_link_id` (`ON DELETE SET NULL`), `link_type`, `cta_placement`, `utm_source`, `utm_medium`, `utm_campaign`, `referrer_host`, `is_affiliate`, `event_id` (UUID UNIQUE), `occurred_at`.
8. **`public.admin_audit_logs`** — `id`, `admin_user_id` (`ON DELETE SET NULL`), `action`, `entity_type`, `entity_id`, `metadata` (`jsonb`), `created_at`. Protected by `BEFORE UPDATE OR DELETE` immutability trigger and populated automatically by `AFTER INSERT OR UPDATE OR DELETE` triggers on core tables.

---

## 2. Conceptual ER Diagram

```mermaid
erDiagram
    resource_categories ||--o{ resources : "categorizes"
    resources ||--o{ resource_links : "has"
    affiliate_programs ||--o{ resource_links : "governs (optional)"
    resources ||--o{ resource_views : "records"
    resources ||--o{ resource_clicks : "tracks"
    resource_links ||--o{ resource_clicks : "targeted_by"
    admin_users ||--o{ admin_audit_logs : "audited_in"
```

---

## 3. Deferred V2 Tables (`PROPOSED` — Phase-15)

- `collections` & `collection_resources` (FK to `resources.id`)
- `resource_offers` (FK to `resources.id`, `affiliate_programs.id`)
- `affiliate_transactions` (FK to `affiliate_programs.id`, `resource_clicks.id` — multi-currency payouts & reversals)
- `link_health_checks` (FK to `resource_links.id`)
- `resource_relationships` (FK to `resources.id`)
