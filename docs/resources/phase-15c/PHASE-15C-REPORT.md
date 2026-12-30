# Phase-15C — Production Deployment Engineering Report

**Status:** **DEPLOYED AND VERIFIED**  
**Production URL:** `https://arrry.in`  
**Final `main` Merge SHA:** `3ba8cf77fa967eb01ad3051fb2f06877cd392aef`  
**Vercel Production Deployment ID:** `dpl_797K3F2rX8RVzTBEf1h7qfzn7tC2`  
**Hosted Supabase Project:** `arrry-resources` (`xmlejzdzfceagdxuilqw`, `ap-south-1`)  

## Summary
1. Pre-migration schema (`83K`) and data (`18K`) backups captured to `/tmp/arrry-pre15c-*.sql`.
2. Hosted Supabase migrations `12`–`15` applied cleanly; all `15` migrations verified in remote history.
3. PR `#19` marked ready and merged into `main` (`3ba8cf77fa967eb01ad3051fb2f06877cd392aef`).
4. Vercel Production deployment `dpl_797K3F2rX8RVzTBEf1h7qfzn7tC2` reached `Ready` in `1m 8s`, aliased to `https://arrry.in` and `https://www.arrry.in`.
5. All `16` public routes returned `200 OK`; all `15` unauthenticated `/admin/*` routes redirected `307 -> /admin/login`; `/api/admin/earnings/export` returned `401`; `/api/analytics/engagement` returned `202 { recorded: false, reason: "disabled" }`.
6. Authenticated owner verified all `12` admin routes with `HTTP 200` and `0` console errors, `12` active categories, and `AFFILIATE_LINKS_ENABLED=false` / `RESOURCE_ANALYTICS_ENABLED=false` preserved.
