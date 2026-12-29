# 05 — Affiliate Business Logic & Analytics Architecture

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-01 (Audit & Integration Planning)  
**Related:** [04-DATABASE-AND-AUTH-READINESS.md](./04-DATABASE-AND-AUTH-READINESS.md) | [06-SEO-SECURITY-PERFORMANCE.md](./06-SEO-SECURITY-PERFORMANCE.md)

---

## 1. Independent State Models (`PROPOSED`)

1. **Resource Publication Status:** `draft`, `scheduled`, `published`, `archived`.
   - Public visibility requires `status === 'published'` (or `status === 'scheduled' AND published_at <= now()`).
2. **Affiliate Programme Status:** `not_applied`, `applied`, `pending_approval`, `approved`, `active`, `paused`, `rejected`, `expired`.
   - Independent of resource publication status; pausing or expiring a programme never unpublishes or deletes the resource.
3. **Resource Experience Status:** `personally_used`, `production_tested`, `currently_exploring`, `research_based`, `arrry_product`.
4. **Pricing Model & Licensing (Separate Fields):**
   - `pricing_model`: `free`, `freemium`, `paid`, `open_source`, `custom`.
   - `license_type` (separate text/enum field, e.g., `MIT`, `Apache-2.0`, `Proprietary`, `GPL-3.0`) so an open-source tool with paid cloud hosting can represent both accurately.
5. **Link Types:** `official_website`, `affiliate_link`, `documentation`, `github_repo`, `tutorial`, `download`, `promotional_offer`.

---

## 2. Deterministic Outbound Link Selection Rules (`PROPOSED`)

When rendering the primary CTA for a resource, `resolvePrimaryOutboundLink(resource, links, programs)` evaluates in strict order:

1. **Active & Verified Affiliate Link:** If an active `affiliate_link` exists AND its linked `affiliate_programs.status === 'active'` AND URL passes `https://` validation:
   - If `affiliate_programs.allows_redirect === true`: route via `/go/[slug]` (tracked redirect, `rel="sponsored nofollow noopener noreferrer"`).
   - If `affiliate_programs.allows_redirect === false` (restricted redirect programme): render the approved direct affiliate URL (`rel="sponsored nofollow noopener noreferrer"`) with optional client `sendBeacon` click ping.
2. **Pending / Unverified / Approved-Not-Active Programme:** Fall back to the active `official_website` link (`rel="noopener noreferrer"`).
3. **Expired / Paused / Rejected Programme:** Fall back to the active `official_website` link.
4. **No Affiliate Relationship:** Display an ordinary recommendation using `official_website` (or `github_repo` / `documentation` if no official website exists).
5. **Missing or Invalid Destination:** Disable the affected CTA safely (`disabled` button or omit CTA) and log a warning for admin review.

---

## 3. Existing Analytics Baseline (`VERIFIED`)

- `src/config/site.ts` line 18: `features: { analyticsEnabled: false, contactSubmissionEnabled: false, blogCmsEnabled: false }`.
- `src/app/privacy-policy/page.tsx`: Zero analytics cookies or tracking scripts are currently loaded.
- No Vercel Analytics, Plausible, Google Analytics, or Sentry packages are installed in `package.json`.

---

## 4. Proposed Analytics & Earnings Architecture (`PROPOSED`)

### Privacy-Conscious First-Party Tracking
- Avoid third-party tracking pixels and persistent cross-site cookies.
- Track outbound clicks via `/go/[slug]` (when `allows_redirect = true`) or `navigator.sendBeacon('/api/analytics/click')` (when direct affiliate URLs are required).
- Deduplicate rapid double-clicks using a short-lived salted hash (`SHA-256(dailySalt + ip + userAgent + linkId)`) within a 5-second window; never store raw IP addresses.
- Filter known bot user agents (`bot`, `crawler`, `spider`, `headless`) before incrementing qualified click counts.

### Metric Definitions & Edge-Case Rules
- **CTR:** `Qualified outbound clicks / Relevant resource views * 100` (returns `null` / `"—"` when `views === 0`).
- **EPC (Earnings Per Click):** `Confirmed affiliate earnings (in base currency, e.g. USD) / Qualified affiliate clicks` (returns `null` / `"—"` when `affiliate_clicks === 0`).
- **Conversion Rate:** `Confirmed attributed conversions / Qualified affiliate clicks * 100` (returns `null` / `"—"` when `affiliate_clicks === 0`).
- **Activity Separation:** Never infer purchases or revenue from outbound clicks. Store `pending`, `confirmed`, `reversed`, and `paid_out` as distinct states in `affiliate_transactions` (V2 / Phase-15) with explicit currency and reporting period.
