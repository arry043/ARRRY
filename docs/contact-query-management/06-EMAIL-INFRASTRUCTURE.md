# 06 — Email Infrastructure

- **Provider**: Resend (`https://api.resend.com/emails`)
- **Verified Domain**: `arrry.in`
- **Authentication Sender (Preserved)**: `auth@arrry.in`
- **Contact & Query Sender**: `ARRRY <contact@arrry.in>`
- **Owner Notification Recipient**: `arifquerry@gmail.com`
- **Delivery Status Webhook**: `POST /api/webhooks/resend` (Svix HMAC-SHA256 verified against raw body)
- **Outbox & Retries**: [`src/lib/server/contact-outbox.ts`](../../src/lib/server/contact-outbox.ts) with atomic claiming (`claim_contact_outbox_item`) and exponential backoff (`2^attempt` minutes, up to 5 attempts).
