# Phase-15D — Resource Publication Readiness

- All 15 resources are stored in production PostgreSQL with `status = 'draft'`.
- Public projections (`public_resources`) exclude all `draft` rows at the database view level.
- Sitemap (`https://arrry.in/sitemap.xml`) excludes all `draft` rows.
- Owner can publish resources individually or schedule publication from `/admin/resources/[id]/edit` when ready.
