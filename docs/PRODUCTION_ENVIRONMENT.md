# ARRRY Website — Production Environment Variables

Never commit `.env`, `.env.local`, or real credentials to Git. All environment variables are validated by `src/lib/env.ts` using Zod.

---

## 1. Variable Inventory

| Variable | Scope | Classification | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public (browser + server) | **Required (Production)** | Canonical URLs, `sitemap.xml`, `robots.txt`, Open Graph, JSON-LD. Must be `https://...` in production (defaults to `http://localhost:3000` locally). |
| `RESEND_API_KEY` | Server-only | **Required (Contact Form)** | Resend REST API key for `POST /api/contact`. If unset, `/api/contact` returns HTTP `503 CONFIGURATION_ERROR`. |
| `CONTACT_RECIPIENT_EMAIL` | Server-only | **Required (Contact Form)** | Destination inbox receiving project inquiries. |
| `RESEND_FROM_EMAIL` | Server-only | **Optional (Recommended)** | Verified sender address on Resend (e.g. `ARRRY <noreply@yourdomain.com>`). Defaults to `ARRRY Website <onboarding@resend.dev>` if unset. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public (browser) | **Optional (Recommended)** | Cloudflare Turnstile site key for contact form spam protection. |
| `TURNSTILE_SECRET_KEY` | Server-only | **Optional (Recommended)** | Cloudflare Turnstile server verification secret. |
| `UPSTASH_REDIS_REST_URL` | Server-only | **Recommended (Production)** | Upstash Redis REST endpoint for distributed `/api/contact` rate limiting. |
| `UPSTASH_REDIS_REST_TOKEN` | Server-only | **Recommended (Production)** | Upstash Redis REST bearer token. |
| `NODE_ENV` | Server-only | **Platform-managed** | `development`, `test`, or `production`. |

---

## 2. Security & Separation Rules

- Never prefix server secrets (`RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, `TURNSTILE_SECRET_KEY`) with `NEXT_PUBLIC_`.
- `getServerEnv()` in `src/lib/env.ts` throws immediately if invoked in a browser context (`typeof window !== 'undefined'`).
- Separate **Production** and **Preview/Development** credentials in hosting settings so preview builds do not route test leads to production inboxes.
