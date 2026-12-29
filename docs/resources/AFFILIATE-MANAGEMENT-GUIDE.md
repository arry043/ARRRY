# ARRRY Resources — Affiliate Management Guide

**Audience:** Website Owner  
**Routes:** `/admin/affiliates`, `/admin/affiliates/new`, `/admin/affiliates/[id]/edit`, Resource Editor **Outbound Destinations & Affiliate Links**

---

## 1. Separation of Products, Programmes, and Links

- **Affiliate Programmes (`affiliate_programs`)** represent commercial merchant/network relationships (e.g., Direct, Impact, PartnerStack), independent of individual tools.
- **Resource Links (`resource_links`)** represent concrete outbound URLs attached to a resource (`official_website`, `affiliate_link`, `documentation`, `github_repo`, `tutorial`, `download`, `promotional_offer`).
- Removing, pausing, or expiring an affiliate programme never deletes the tool review or its non-affiliate links; public pages automatically fall back to the verified `official_website` link.

---

## 2. Managing Affiliate Programmes (`/admin/affiliates`)

1. Click **Add affiliate programme** (or open an existing programme).
2. Configure **Programme Information**: Programme Name, Merchant Name, Network, `https://` Programme URL, Terms URL, Private Account Reference, and Private Notes (all private fields are excluded from `public_resource_links` and public server props).
3. Configure **Approval & Activation**:
   - Status workflow: `not_applied` → `applied` → `pending_approval` → `approved` → `active` (or `paused`, `rejected`, `expired`).
   - Database constraints ensure `commission_enabled` can only be `true` when `status = 'active'` and `approval_confirmed = true`.
   - Changing status away from `active` in the editor automatically clears `commission_enabled`.
   - Set **Activated At** and **Expires At** in Asia/Kolkata (`IST`), stored internally as UTC.
4. Configure **Commission & Restrictions**:
   - Commission Type (`percentage`, `fixed`, `recurring`, `custom`), Rate/Amount, ISO currency, Recurring Period, Cookie Window (Days).
   - Toggle programme compliance flags: **Tracked `/go/[slug]` redirects permitted** (`allows_redirect`) vs **Direct affiliate link required** (`direct_link_required`). Validation enforces that both cannot be enabled simultaneously.

---

## 3. Managing Resource Links & Outbound Diagnostics

Inside `/admin/resources/[id]/edit` → **Outbound Destinations & Affiliate Links**:

- Add non-affiliate destinations (`official_website`, `documentation`, `github_repo`, etc.) and/or an `affiliate_link` pointing to an Affiliate Programme.
- Every URL must use `https://` without embedded credentials or local/private hostnames.
- Each link displays real-time **Eligibility Diagnostics** explaining whether it is currently monetized publicly or falling back (e.g., `AFFILIATE_LINKS_ENABLED=false`, programme paused, missing approval/verification, or expired link).
- Pause or resume a programme in one click from `/admin/affiliates` without redeploying the site.
