# ARRRY — Distributed Rate Limiting Architecture (Phase 13.2)

**Status:** **IMPLEMENTED & LOCALLY VERIFIED (Mocked Upstash Redis REST); Awaiting Upstash Credentials in Vercel Production**

---

## 1. Architecture (`src/lib/server/rate-limit.ts` + `src/app/api/contact/route.ts`)

- **Factory:** `createDistributedRateLimiter()` selects:
  - **Upstash Redis REST backend (`backend: 'upstash'`)** when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured.
  - **In-memory fallback (`backend: 'memory'`)** when Redis credentials are not configured (local development & unit tests).
- **Rate Limit:** 5 submissions per 10-minute window (`RATE_LIMIT_WINDOW_MS = 600_000`) per SHA-256-hashed, normalized client IP (`normalizeClientIp` + `hashRateLimitKey`).
- **Duplicate Guard:** 60-second atomic lock (`SET key 1 PX 60000 NX`) per SHA-256 hash of `email|service|description`.
- **Fail-Closed Behavior:** When Upstash Redis is configured and returns a network error, timeout (`3000 ms`), or non-2xx/invalid response, `POST /api/contact` fails closed with HTTP `503` instead of bypassing rate limits.

---

## 2. Verification (`tests/unit/rate-limit.test.ts` — 9 Tests Passed)

- Single client 5-request limit & 6th-request block (`429`).
- Multi-client IP isolation.
- Malformed/missing IP header normalization (`normalizeClientIp`).
- Two independent simulated instances sharing one mocked Upstash Redis store (cross-instance counter & duplicate lock).
- Expired 10-minute window reset.
- Fail-closed HTTP `503` on Upstash Redis error.

---

## 3. Upstash Setup Instructions (Free Tier: `$0/month`, 500,000 commands/month)

1. Create a free Redis database at [console.upstash.com](https://console.upstash.com/).
2. Copy the **REST URL** and **REST Token**.
3. Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` as **Server-Only** environment variables in Vercel (**Production** & **Preview**).
