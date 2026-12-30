# PHASE-14B — Backup & Recovery Runbook

## Free Plan Backup Limitations

- Supabase Free tier does **not** include automated daily backups or Point-in-Time Recovery (PITR); those require Pro or PITR add-ons.
- Therefore, maintain scheduled external logical exports (`pg_dump`) and version-controlled migrations in Git (`supabase/migrations/`).

## Recovery Procedures

1. **Logical Export (Schema + Data):** Use `supabase db dump --linked -f backup.sql` (stored securely outside Git, never containing `.env` secrets).
2. **Schema & Migration Replay:** `supabase link --project-ref <ref> && supabase db push` replays `20261229000100`–`20261230000900` cleanly.
3. **Seed Recovery:** Execute `supabase/seed.sql` (`ON CONFLICT (slug) DO NOTHING`) to restore the 12 default categories without overwriting admin edits.
4. **Storage Recovery:** Mirror `resource-assets` objects to encrypted offline archive prior to major operations.
5. **Credential Rotation & Emergency Rollback:** Rotate Supabase publishable/DB credentials in Dashboard; set `AFFILIATE_LINKS_ENABLED=false` or `RESOURCES_ENABLED=false` for instant zero-code feature rollback.
