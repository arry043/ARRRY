# 04 — Dashboard Data & Metrics

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-04  
**Query Layer:** [admin-dashboard.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/lib/server/admin-dashboard.ts)

---

- **Authorization & Isolation:** `getDashboardOverview()` is wrapped in React `cache()`, calls `await requireAdmin()`, uses the authenticated SSR client (`aal2` + RLS), selects explicit columns/counts only, and runs bounded queries via `Promise.allSettled` so partial failures never crash other widgets or replace failed metrics with `0`.
- **Metrics:**
  1. `Total Resources`: `resources` where `status <> 'archived'` and `archived_at IS NULL`.
  2. `Published`: `public_resources` view count (enforces Phase-02 publication + active category rules).
  3. `Drafts`: `resources` where `status = 'draft'`.
  4. `Active Affiliate Programs`: `affiliate_programs` where `status = 'active'`, `approval_confirmed = true`, `commission_enabled = true`, and within active window; displays `Global links off` badge when `AFFILIATE_LINKS_ENABLED=false`.
- **Recent Resources & Activity:** Bounded `.limit(5)` resources and `.limit(8)` `admin_audit_logs` mapped to safe labels (never raw JSON metadata).
