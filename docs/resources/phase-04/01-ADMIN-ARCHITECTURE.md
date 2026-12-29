# 01 — Admin Architecture

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-04 (Premium Admin Dashboard Foundation & Design System)

---

## 1. Three-Surface Route & Layout Isolation

- **Public Marketing Site:** All public routes (`/`, `/services/*`, `/work/*`, `/about`, `/process`, `/contact`, `/blog/*`, `/privacy-policy`, `/terms-and-conditions`) retain their exact URLs and `<Header />` / `<Footer />` via `PublicChrome` (`src/components/layout/PublicChrome.tsx`) with zero database dependency.
- **Authentication Screens (`src/app/admin/(auth)/`):** `/admin/login`, `/admin/verify-email`, `/admin/auth-error`, `/admin/mfa/setup`, `/admin/mfa/verify` share `src/app/admin/layout.tsx` (`noindex, nofollow`, `force-dynamic`) without `requireAdmin()` or the dashboard sidebar/topbar.
- **Protected Dashboard (`src/app/admin/(dashboard)/`):** `layout.tsx` and `page.tsx` independently enforce `await requireAdmin()` (`aal2` + active owner + `ADMIN_USER_ID` match) and render `<AdminShell>` with `loading.tsx` and `error.tsx` boundaries.
