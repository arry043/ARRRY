# 07 — Phase-02 Architecture Decisions

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-02

---

1. **Supabase + Database Isolation:** Existing marketing routes, blog, portfolio, and `/api/contact` remain 100% database-free. Supabase is accessed lazily only when `RESOURCES_ENABLED=true`.
2. **Single-Owner Administration:** Enforced at both database (`admin_users_single_owner_idx` partial unique index + `role = 'owner'` CHECK) and application (`ADMIN_USER_ID` UUID validation) layers, with `enable_signup = false` in `supabase/config.toml`.
3. **No Default Service-Role Client:** All normal CRUD uses `@supabase/ssr` user sessions + RLS + mandatory `aal2` MFA assurance. Future Phase-10 analytics ingestion will use a narrowly scoped server-only RPC or endpoint.
4. **Pricing & Licensing Separation:** `pricing_model` (`free`, `freemium`, `paid`, `custom`) and `license_type` (`MIT`, `Apache-2.0`, `Proprietary`, etc.) are separate columns on `resources` so open-source tools with paid hosted tiers are modeled accurately.
5. **Independent Affiliate Eligibility:** `affiliate_programs` status, `approval_confirmed`, `commission_enabled`, and `allows_redirect` are independent of `resources.status`.
6. **Resource Views in V1:** `public.resource_views` is included in V1 so Phase-10 CTR (`clicks / views * 100`) has an idempotent event table ready without schema churn.
7. **Public Data Projections:** Base tables have zero `anon` grants; `public_resource_categories`, `public_resources`, and `public_resource_links` views enforce publication status, active category, and Phase-02 affiliate link suppression at the database boundary.
8. **Storage Separation:** Draft images live in private `resource-drafts`; approved images live in public `resource-assets`. Both block SVG/executables and cap uploads at `2 MiB`.
