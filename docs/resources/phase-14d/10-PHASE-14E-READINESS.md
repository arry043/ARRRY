# 10 — Phase-14E Production Readiness Sequence

> **Do not execute until the owner completes real hosted Preview OTP login, logout, and returning-owner verification.**

1. **Stage 1 — Merge & Deploy with Optional Features Disabled:**
   - Merge PR `#18` (`feat/admin` → `main`) after owner sign-off, keeping `RESOURCES_ENABLED=false`, `AFFILIATE_LINKS_ENABLED=false`, `RESOURCE_ANALYTICS_ENABLED=false` on Production initially.
2. **Stage 2 — Verify Production Marketing Website:**
   - Confirm `https://arrry.in` routes, `sitemap.xml`, `robots.txt`, `/api/health`, and `RESEND_API_KEY` contact form behaviour.
3. **Stage 3 — Enable Resources (Official Destinations Only):**
   - Configure Production env vars (`RESOURCES_ENABLED=true`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `ADMIN_USER_ID`, `AUTH_RATE_LIMIT_SECRET`) with `AFFILIATE_LINKS_ENABLED=false` and `RESOURCE_ANALYTICS_ENABLED=false`.
4. **Stage 4 — Verify Production Owner Administration:**
   - Complete real Email OTP login at `https://arrry.in/admin/login`, verify dashboard, 12 categories, and logout.
5. **Stage 5 — Publish Initial Editorial Resources & Controlled Rollout:**
   - Publish initial curated resources, then separately enable `RESOURCE_ANALYTICS_ENABLED=true` and `AFFILIATE_LINKS_ENABLED=true` only when ready.
