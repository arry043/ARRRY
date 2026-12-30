# PHASE-14B — Environment Variable Inventory

| Variable | Required | Configured Now | Action |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Resources & Auth | Hosted project URL (`https://xmlejzdzfceagdxuilqw.supabase.co`) ready | Set in Vercel in Phase-14C/D (set at build + runtime) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Resources & Auth | Hosted publishable key verified via read-only REST | Set in Vercel in Phase-14C/D (never expose secrets) |
| `ADMIN_USER_ID` | Auth | Pending | Set to real owner Auth UUID in Phase-14C |
| `RESOURCES_ENABLED` | Feature Gate | `false` default | Note: `getAdminAuthState()` returns `DISABLED` when `RESOURCES_ENABLED=false`; run Phase-14C login test on isolated preview (`RESOURCES_ENABLED=true`) while Production remains `false` |
| `AFFILIATE_LINKS_ENABLED` | Monetization Gate | `false` default | Keep `false` until Stage 5 live partner approvals |
| `RESOURCE_ANALYTICS_ENABLED` | Analytics Gate | `false` default | Keep `false` until Stage 4 |
| `UPSTASH_REDIS_REST_URL` / `TOKEN` | Auth Rate Limit | Optional locally | Configure in Phase-14C for distributed production rate limiting |
| `SUPABASE_SERVICE_ROLE_KEY` | **Not Required** | **Not used** | Runtime uses authenticated SSR + RLS only |
