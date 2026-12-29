# ARRRY Resources — Affiliate Eligibility Rules

**Authoritative Implementations:**
- Database View: `public.public_resource_links` (`supabase/migrations/20261229000800_resources_affiliate_analytics_v1.sql`)
- Application Evaluators: `src/lib/affiliates/eligibility.ts`, `src/lib/affiliates/link-resolver.ts`, `src/app/go/[slug]/route.ts`

---

## 1. Eight-Layer Monetization Gate

An outbound link (`resource_links` row) is treated as **monetized / affiliate-eligible** publicly **if and only if** ALL eight conditions hold:

1. **Feature Flag Enabled (`RESOURCES_ENABLED=true`)** — Public directory and link resolution are enabled.
2. **Global Affiliate Switch Enabled (`AFFILIATE_LINKS_ENABLED=true`)** — Even if DB records are active, setting `AFFILIATE_LINKS_ENABLED=false` disables all affiliate destinations globally across cards, detail pages, and `/go/[slug]`.
3. **Link Active & Verified** — `link.is_active = true` AND `link.is_verified = true`.
4. **Link Schedule Window** — `(starts_at IS NULL OR starts_at <= now())` AND `(expires_at IS NULL OR expires_at > now())`.
5. **Link Type & Programme Reference** — `link.link_type = 'affiliate_link'` AND `link.affiliate_program_id IS NOT NULL`.
6. **Programme Active & Approved** — `program.status = 'active'` AND `program.approval_confirmed = true` AND `program.commission_enabled = true`.
7. **Programme Schedule Window** — `(program.activated_at IS NULL OR program.activated_at <= now())` AND `(program.expires_at IS NULL OR program.expires_at > now())`.
8. **Parent Resource & Category Public** — Evaluated inside `public.public_resources` (published/due scheduled resource in an active category).

---

## 2. Tracking Mode & Redirect Compliance

- If `program.allows_redirect = true` AND `program.direct_link_required = false`:
  - Public CTAs route through `/go/[slug]?placement=...&utm_*=...`, recording one click event server-side and issuing a `307` redirect with `Cache-Control: no-store, private, max-age=0` and `X-Robots-Tag: noindex, nofollow`.
- If `program.direct_link_required = true` OR `program.allows_redirect = false`:
  - Public CTAs link directly to `destinationUrl` and report click metrics cleanly via `navigator.sendBeacon` / `fetch('/api/analytics/click')` with `keepalive: true` (never double-counted).

---

## 3. Non-Affiliate & Fallback Resolution Order

When affiliate links are ineligible or `AFFILIATE_LINKS_ENABLED=false`:
1. Verified active `official_website` link (`is_primary` then `sort_order`).
2. Verified active `documentation` link.
3. Verified active `github_repo` link.
4. Verified active `download` / `tutorial` link.

Whenever any primary or detail CTA resolves to an active affiliate link, `ExternalResourceLink` automatically emits `rel="sponsored nofollow noopener"` and pairs with inline `<AffiliateDisclosure />`. Otherwise it renders `rel="noopener noreferrer"`.
