# 02 — Implementation Architecture

## End-to-End Flow

```mermaid
flowchart LR
  V[Visitor /contact] -->|POST /api/contact| API[Contact API Route]
  API -->|Zod + Honeypot + Turnstile + PG Rate Limit| RPC[submit_contact_inquiry_atomic]
  RPC -->|Commit| DB[(Supabase PostgreSQL)]
  RPC -->|Enqueue| OB[contact_email_outbox]
  OB -->|Send via Resend| RN[Owner Notification arifquerry@gmail.com]
  DB -->|Email OTP RLS| AD[Admin /admin/queries]
  AD -->|Compose Reply| ACT[sendQueryReplyAction]
  ACT -->|Send from contact@arrry.in| RS[Resend API]
  RS -->|Svix Signed Events| WH[/api/webhooks/resend]
  WH -->|Update Delivery Status| DB
```

## Key Architectural Principles

- **Atomic Persistence First**: Inquiries are saved atomically with initial message, activity event, and notification outbox job before returning `200 OK` with `ARQ-YYYY-NNNNNN`.
- **Resilience Against Provider Downtime**: If Resend is temporarily unavailable, the inquiry and outbox job remain persisted for retry without losing leads.
- **Zero Public Exposure**: Anonymous users have zero `SELECT`/`INSERT`/`UPDATE`/`DELETE` access on contact tables; all public submissions go through a server-secret-guarded `SECURITY DEFINER` RPC.
- **Owner-Only Dashboard**: All `/admin/queries*` routes and Server Actions enforce `requireAdmin()` / `requireAdminAction()` and PostgreSQL Email OTP RLS policies.
