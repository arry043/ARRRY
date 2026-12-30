# 16 — Production Configuration

## Environment Variables (Vercel Production & Preview)

- `CONTACT_SUBMISSION_ENABLED=true`
- `CONTACT_QUERY_MANAGEMENT_ENABLED=true`
- `CONTACT_OWNER_EMAIL=arifquerry@gmail.com`
- `CONTACT_FROM_EMAIL=contact@arrry.in`
- `CONTACT_FROM_NAME=ARRRY`
- `CONTACT_REPLY_TO_EMAIL=contact@arrry.in`
- `CONTACT_RATE_LIMIT_SECRET` (hashed in `private.contact_server_config`)
- `RESEND_API_KEY` (dedicated `ARRRY Contact & Query Management` key restricted to `arrry.in`)
- `RESEND_WEBHOOK_SECRET` (Svix signing secret for `https://arrry.in/api/webhooks/resend`)
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` & `TURNSTILE_SECRET_KEY` (Cloudflare Turnstile Managed widget for `arrry.in`)

All existing variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `ADMIN_USER_ID`, `AUTH_RATE_LIMIT_SECRET`, `RESOURCES_ENABLED`, `AFFILIATE_LINKS_ENABLED`, `RESOURCE_ANALYTICS_ENABLED`) remain preserved.
