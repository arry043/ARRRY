# 03 — Navigation Architecture

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-04  
**Config:** [admin-navigation.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/config/admin-navigation.ts)

---

- **Groups:** `Overview` (`Dashboard` — enabled), `Content` (`Resources` P05, `Categories` P05, `Collections` P15), `Monetization` (`Affiliate Programs` P06, `Offers` P15, `Earnings` P15), `Insights` (`Analytics` P10, `Activity Log` P05), `System` (`Settings` P14).
- **Upcoming Modules:** Rendered with `aria-disabled="true"` and subtle phase tag + tooltip; never link to nonexistent routes.
- **Desktop Sidebar (`248px` / `72px`):** Collapsible via keyboard/click; persists ONLY `arrry_admin_sidebar_collapsed` UI preference in `localStorage`.
- **Mobile Drawer:** Slide-in `role="dialog"` with dimmed backdrop, `Escape` key, and focus management; reuses `signOutAdminAction`.
