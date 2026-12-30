# 18 — Rollback Procedure

If a critical regression occurs:

1. **Immediate Feature Flag Disable**: Set `CONTACT_SUBMISSION_ENABLED=false` (and/or `CONTACT_QUERY_MANAGEMENT_ENABLED=false`) in Vercel Production environment variables and redeploy.
2. **Preserve Data**: Do **not** drop `contact_queries`, `contact_query_messages`, `contact_query_notes`, `contact_email_outbox`, or `contact_query_followups` tables. All received inquiries and queued notifications remain safely stored.
3. **Deployment Rollback**: Promote the previous compatible Vercel production deployment from `vercel ls --project arrry`.
4. **Auth & Resources Isolation**: Owner Email OTP login (`auth@arrry.in`) and ARRRY Resources/Affiliates remain completely unaffected.
