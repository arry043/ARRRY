# 03 — Database Schema

Migration: [`supabase/migrations/20261230001600_contact_query_management.sql`](../../supabase/migrations/20261230001600_contact_query_management.sql)

## Tables

| Table | Purpose |
| --- | --- |
| `public.contact_queries` | Core inquiry records, `ARQ-YYYY-NNNNNN` reference ID, client details, status, priority, read/star flags, timestamps |
| `public.contact_query_messages` | Inbound and outbound correspondence (`initial_inquiry`, `owner_reply`, `visitor_reply`, `follow_up`, `acknowledgment`) and delivery status |
| `public.contact_query_notes` | Private owner-only notes with pin support |
| `public.contact_query_activity` | Audit timeline of inquiry lifecycle events |
| `public.contact_email_outbox` | Durable email delivery queue with idempotency keys, attempt counts, and exponential backoff |
| `public.contact_query_followups` | Scheduled follow-up reminders (`pending`, `completed`, `cancelled`) |
| `public.contact_reply_templates` | Seeded & custom quick reply templates with safe placeholder tokens |
| `public.contact_webhook_events` | Provider webhook event deduplication (`provider`, `provider_event_id`) |
| `private.contact_server_config` | Hashed `CONTACT_RATE_LIMIT_SECRET` |
| `private.contact_rate_limits` | Distributed sliding-window rate limits (`contact_ip`, `contact_email`, `contact_cooldown`, `owner_outbound`) |
| `private.contact_ref_counters` | Atomic yearly counter for `ARQ-YYYY-NNNNNN` |
| `private.contact_submission_idempotency` | 24-hour submission idempotency key store |

## Reference ID Generation

```mermaid
sequenceDiagram
  participant API as /api/contact
  participant RPC as submit_contact_inquiry_atomic
  participant CTR as private.contact_ref_counters
  participant Q as public.contact_queries
  API->>RPC: Call with idempotencyKey + payload
  RPC->>CTR: INSERT ... ON CONFLICT DO UPDATE last_val + 1
  CTR-->>RPC: Atomic sequence integer
  RPC->>Q: INSERT with ARQ-YYYY-NNNNNN
  RPC-->>API: Return query_id + reference_id
```
