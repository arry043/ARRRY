# 04 — RLS and Authorization

## Database Boundary

Every public table introduced in Migration 16 has Row Level Security enabled:

- `REVOKE ALL ON TABLE ... FROM PUBLIC, anon;`
- `GRANT SELECT, INSERT, UPDATE, DELETE ... TO authenticated;` (least-privilege per table)
- Policy: `private.is_active_owner() AND private.has_owner_email_otp_assurance()`

## Application Boundary

- **Pages**: [`src/app/admin/(dashboard)/layout.tsx`](../../src/app/admin/(dashboard)/layout.tsx) and data loaders in [`src/lib/server/admin-queries.ts`](../../src/lib/server/admin-queries.ts) call `requireAdmin()`.
- **Server Actions**: All mutations in [`src/lib/server/admin-queries-actions.ts`](../../src/lib/server/admin-queries-actions.ts) call `requireAdminAction()`.
- **Public Submission & Webhooks**: `submit_contact_inquiry_atomic`, `check_contact_rate_limit`, `claim_contact_outbox_item`, `complete_contact_outbox_item`, and `process_resend_webhook_event` are `SECURITY DEFINER` functions with `SET search_path = ''` guarded by `private.verify_contact_server_secret(p_server_secret)`.
- **Zero Public Lookup**: No public endpoint exists to look up inquiries by reference ID or email.
