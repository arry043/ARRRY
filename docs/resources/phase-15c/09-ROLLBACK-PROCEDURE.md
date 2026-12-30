# Phase-15C — Rollback Procedure

- **Previous Healthy V1 Production Deployment:** `dpl_tL1UEXDQbmaSpFGwCBd3mH7U4YgS` (`https://arrry-8pmi2oduk-arry043s-projects.vercel.app`)
- **Pre-Migration Hosted DB Backup:** `/tmp/arrry-pre15c-schema.sql` and `/tmp/arrry-pre15c-data.sql`

## Instant Rollback Steps (If Needed)
1. **Application Rollback:** Promote `dpl_tL1UEXDQbmaSpFGwCBd3mH7U4YgS` in Vercel (`vercel promote dpl_tL1UEXDQbmaSpFGwCBd3mH7U4YgS`).
2. **Feature-Flag Kill Switch:** Set `RESOURCES_ENABLED=false` or `AFFILIATE_LINKS_ENABLED=false` in Vercel Production env without dropping database tables.
3. **Database Integrity:** Migrations `12`–`15` are strictly additive; V1 tables and data remain untouched and backward-compatible.
