# ARRRY Website — Production Launch Checklist

Use this checklist before marking the live deployment **PRODUCTION-READY**.

- [ ] **Platform & Plan:** Hosting project created on Vercel (or approved Node 22 host) with Node.js `>=22.0.0`.
- [ ] **Environment Variables:** `NEXT_PUBLIC_SITE_URL` (`https://...`), `RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, `RESEND_FROM_EMAIL` (verified Resend domain), and optional Turnstile keys configured in **Production** scope.
- [ ] **Domain & HTTPS:** Primary domain + `www` redirect configured, DNS propagated, valid TLS certificate active, HTTP → HTTPS redirect verified.
- [ ] **CI & Build:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and `npm run test:e2e` pass on the release commit.
- [ ] **Health & SEO:** `/api/health` returns `200`; `/sitemap.xml` and `/robots.txt` use the production `https://` domain; unpublished drafts/projects return `404`.
- [ ] **Contact Delivery:** Authorized production test inquiry submitted on `/contact` and confirmed received in `CONTACT_RECIPIENT_EMAIL`.
- [ ] **Rate Limiting Note:** Evaluate upgrading `src/lib/server/rate-limit.ts` from in-memory to a shared store (e.g. Upstash Redis or Vercel WAF rate limiting) if serverless horizontal scaling is enabled.
- [ ] **Observability & Analytics:** Hosting runtime logs and uptime monitor (targeting `/api/health`) enabled; privacy-first analytics (e.g. Vercel Web Analytics / Plausible) enabled only after user approval.
- [ ] **Browser & Lighthouse:** Run Lighthouse and mobile/desktop smoke checks against the live `https://` production URL.
