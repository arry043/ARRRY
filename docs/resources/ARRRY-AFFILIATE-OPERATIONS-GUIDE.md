# ARRRY Affiliate Operations Guide

1. **Programme Status Lifecycle:** `not_applied` → `applied` → `pending_approval` → `approved` → `active` (or `paused` / `rejected` / `expired` / `terminated`).
2. **Strict Activation Gate:** An affiliate link is emitted ONLY when:
   - `AFFILIATE_LINKS_ENABLED=true`
   - `programme.status === 'active'` AND `approval_confirmed === true` AND `commission_enabled === true`
   - Programme is unexpired and link is active
3. **Deterministic Official Fallback:** Pausing or expiring a programme automatically falls back to the resource's `official_website` link without unpublishing the resource.
4. **Financial Reconciliation:** Record verified commissions in `/admin/earnings` in original transaction currency with explicit FX rate and source; reconcile payouts in `/admin/payouts`. Views, clicks, and coupon copies never generate synthetic earnings.
