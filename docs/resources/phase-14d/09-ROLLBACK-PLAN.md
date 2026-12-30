# 09 — Rollback Plan

1. **Instant Feature Kill-Switch (Zero Code Change):**
   - Set `RESOURCES_ENABLED=false` in Vercel Environment Variables and trigger a redeploy (or set `AFFILIATE_LINKS_ENABLED=false` / `RESOURCE_ANALYTICS_ENABLED=false` independently).
   - Existing marketing routes (`/`, `/services`, `/work`, `/about`, `/process`, `/contact`, `/blog`, `/privacy-policy`, `/terms-and-conditions`) continue operating independently without database connectivity.
2. **Owner Emergency Lockout:**
   - Run `UPDATE public.admin_users SET is_active = false WHERE id = '<OWNER_UUID>';` in Supabase SQL Editor.
3. **Application Deployment Rollback:**
   - Promote the previous known-good Production deployment (`j8gXwnf6dvcHSabbJZLiH1h63nC2`) in Vercel Deployments.
4. **Database Recovery:**
   - All 11 migrations (`20261229000100`–`20261230001100`) are additive; no destructive schema changes were made to existing tables.
