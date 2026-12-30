# 07 — Notification & Reply Templates

## Owner Notification (`buildOwnerNotificationEmail`)

- Sent to `arifquerry@gmail.com` from `ARRRY <contact@arrry.in>` with `Reply-To` set to the visitor's validated email.
- Displays `ARQ-YYYY-NNNNNN`, Asia/Kolkata timestamp, client details, escaped project description, and protected links (`View Inquiry`, `Reply from Dashboard`, `Call Client` if phone exists).

## Branded Customer Reply (`buildCustomerReplyEmail`)

- Sent to the customer from `ARRRY <contact@arrry.in>` with `Reply-To: contact@arrry.in`.
- Never exposes `arifquerry@gmail.com`, internal notes, or Supabase IDs.
- Clean 600px responsive white layout with `#007862` teal accent and unobtrusive reference ID.

## Quick Reply Templates

10 starter templates seeded in `public.contact_reply_templates` supporting `{{client_name}}`, `{{first_name}}`, `{{service_name}}`, `{{query_reference}}`, `{{owner_name}}`, and `{{website_url}}`.
