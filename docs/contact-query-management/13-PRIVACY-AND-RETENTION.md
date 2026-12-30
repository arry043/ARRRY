# 13 — Privacy and Retention

Updated [`src/app/privacy-policy/page.tsx`](../../src/app/privacy-policy/page.tsx) and [`src/app/contact/page.tsx`](../../src/app/contact/page.tsx) Data Minimization copy to accurately disclose:

- Collection of full name, mandatory email address, optional phone number (normalized to E.164), project description, and optional budget/timeline.
- Storage in Supabase PostgreSQL solely for evaluating inquiries and responding from `contact@arrry.in`.
- No automatic marketing email subscriptions, no third-party tracking pixels, and no raw IP storage in inquiry records.
- Owner-controlled archiving and confirmed permanent deletion (`deleteQueryPermanentlyAction` requiring exact `reference_id` confirmation).
