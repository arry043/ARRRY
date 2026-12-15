# ARRRY Website — Rollback & Recovery Procedure

---

## 1. Identifying a Failed Deployment

- CI failure in `.github/workflows/ci.yml` (`typecheck`, `lint`, `test`, `build`, or `test:e2e`).
- Vercel build failure or `/api/health` returning non-`200` after rollout.
- Unexpected `5xx` errors on `/`, `/services/[slug]`, `/blog/[slug]`, or `POST /api/contact`.

---

## 2. Instant Platform Rollback (Vercel)

1. Open the Vercel project dashboard → **Deployments**.
2. Locate the last verified **Ready** production deployment.
3. Click the **⋯** menu → **Promote to Production** (or **Instant Rollback**).
4. Verify restoration:
   - `GET https://<domain>/api/health` returns `200`.
   - Homepage, `/services/ai-machine-learning`, `/blog`, and `/contact` render with zero console/runtime errors.

---

## 3. Git-Level Rollback (If Code Revert Is Required)

1. Create a revert commit on a branch (`git revert <bad-commit>`) rather than force-pushing `main`.
2. Let GitHub Actions CI pass all checks before merging and promoting.

---

## 4. Contact Delivery & Domain Recovery

- **Contact Delivery Failure:** Verify `RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, and `RESEND_FROM_EMAIL` in Vercel **Production** env vars; redeploy if env vars were changed (env changes require a new deployment to take effect).
- **Domain / TLS Issues:** Verify DNS `A`/`CNAME` records and certificate status in **Settings → Domains**; ensure `NEXT_PUBLIC_SITE_URL` matches the active `https://` canonical domain.
- **Accidental Draft Exposure Prevention:** Drafts and future-scheduled posts are filtered at the retrieval layer (`getPublishedArticles`, `getPublishedProjects`) and excluded from `generateStaticParams` (`dynamicParams = false`). Roll back immediately if an unintended `published` status was merged.
