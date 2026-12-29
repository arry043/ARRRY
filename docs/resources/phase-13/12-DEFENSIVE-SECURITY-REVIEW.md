# PHASE-13 — Defensive Security & Privacy Review

- **Authentication & Authorization:** Single-owner UUID (`ADMIN_USER_ID`) + `admin_users` active check + Supabase verified `aal2` MFA enforced server-side (`requireAdmin()`, `requireAdminAction()`). Zero service-role keys used in application runtime.
- **Database RLS & Projections:** All private tables deny anonymous/non-owner/AAL1 access. Public reads strictly use `public_resource_categories`, `public_resources`, `public_resource_links`, and `resource_slug_history` (gated on `public_resources`).
- **Input & Content Security:** Zod schemas reject non-`https://` URLs, local hostnames, credentials in URLs, email `@` in UTM fields, and reserved slugs. `SafeMarkdown` renders zero raw HTML. Image uploads verify binary magic bytes and enforce `<= 2 MiB`.
- **JSON-LD & CSV Hardening:** `serializeJsonLd()` escapes `<` as `\u003c`. `escapeCsvCell()` neutralizes spreadsheet formula prefixes (`=`, `+`, `-`, `@`).
- **Dependency Audit:** `npm audit --omit=dev --audit-level=high` reported **0 vulnerabilities**.
- **Secret Hygiene:** No `.env.local`, OTPs, TOTP secrets, or QR screenshots committed or tracked.
