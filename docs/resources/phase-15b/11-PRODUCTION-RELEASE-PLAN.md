# Phase-15B — Production Release Plan (Staged)

> [!IMPORTANT]
> PR `#19` (`feat/resources-monetization-v2` -> `main`) is NOT merged yet. Production (`https://arrry.in`) and hosted Supabase (`xmlejzdzfceagdxuilqw`) remain untouched during Phase-15B.

## Staged Rollout Sequence (When Owner Approves)

1. **Hosted Database Migrations (`12`–`15`):**
   - Review `supabase/migrations/20261230001200` through `20261230001500` via `supabase db push --dry-run` against `xmlejzdzfceagdxuilqw`.
   - Apply Migrations `12`–`15` to hosted Supabase (`supabase db push`), keeping `AFFILIATE_LINKS_ENABLED=false` and `RESOURCE_ANALYTICS_ENABLED=false`.
2. **PR `#19` Verification & Merge:**
   - Verify GitHub CI checks and Vercel Preview deployment on `feat/resources-monetization-v2`.
   - Merge PR `#19` into `main` when ready.
3. **Post-Merge Verification:**
   - Verify `/resources`, `/resources/collections`, `/resources/offers`, `/disclosure`, and `/admin` login via Email OTP.
   - Review & publish approved resources from the 15-item catalog.
   - Apply to selected affiliate programmes (DigitalOcean, Hostinger, Bluehost) and enable `AFFILIATE_LINKS_ENABLED` / `RESOURCE_ANALYTICS_ENABLED` only after owner sign-off.

## Rollback Plan

- Vercel: instant rollback to previous healthy production deployment (`0e95268`).
- Feature flags: set `RESOURCES_ENABLED=false` or `AFFILIATE_LINKS_ENABLED=false` without redeploying database changes.
