# 12 — Spam Protection

- **Zod Server Validation**: Strict field lengths, email header injection checks, and E.164 phone validation.
- **Honeypot**: Hidden `website` field rejects automated bot submissions.
- **Payload Limit**: `CONTACT_MAX_PAYLOAD_BYTES` (24,576 bytes) enforced before JSON parsing.
- **Cloudflare Turnstile**: Server-side verification via `verifyTurnstileToken()` when `TURNSTILE_SECRET_KEY` is configured.
- **Distributed PostgreSQL Rate Limiting**: `check_contact_rate_limit` RPC using HMAC-SHA256 hashed IP/email identifiers (`contact_ip`: 5/10min, `contact_email`: 5/hr, `contact_cooldown`: 1/min, `owner_outbound`: 30/5min) without touching Upstash.
- **Idempotency**: 24-hour `private.contact_submission_idempotency` table prevents duplicate records on retries or double-clicks.
