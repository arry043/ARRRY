# Phase-15C — Database Backup & Recovery

Before applying Migrations `12`–`15` to `arrry-resources (xmlejzdzfceagdxuilqw)`, a complete pre-migration schema and data dump was captured outside the Git repository:

- Schema dump: `/tmp/arrry-pre15c-schema.sql` (`83K`)
- Data dump: `/tmp/arrry-pre15c-data.sql` (`18K`)

## Recovery Principles
1. Never reset the hosted database (`supabase db reset` is strictly local-only).
2. Application rollback uses Vercel deployment promotion (`dpl_tL1UEXDQbmaSpFGwCBd3mH7U4YgS`), preserving all additive V2 tables and data.
3. No credentials or database dumps are committed to Git.
