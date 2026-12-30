# 10 — Production Rollback Procedure

## Baseline Rollback Target
- **Known-Good Production Deployment ID:** `j8gXwnf6dvcHSabbJZLiH1h63nC2` (`https://arrry-hj2xdnt3n-arry043s-projects.vercel.app`)
- **Known-Good `main` Commit SHA:** `13b52c9a186f0cc10e525a229d64c2da9`

## Rollback Paths
1. **Resources-Only Defect:** Set `RESOURCES_ENABLED=false` (or `AFFILIATE_LINKS_ENABLED=false` / `RESOURCE_ANALYTICS_ENABLED=false`) in Vercel Production Environment Variables and redeploy. Existing marketing routes remain database-free and operational.
2. **Owner Emergency Lockout:** Run `UPDATE public.admin_users SET is_active = false WHERE id = 'e8ab86ed-f2fd-46e5-9fc3-1bd9b6815086';` in Supabase SQL Editor.
3. **Full Application Rollback:** Promote `j8gXwnf6dvcHSabbJZLiH1h63nC2` in Vercel Deployments (`arrry`) or revert the merge commit on `main`.
4. **Database Preservation:** Never drop tables, reset hosted Supabase, or delete owner/resource records during rollback; all 11 migrations are additive.
