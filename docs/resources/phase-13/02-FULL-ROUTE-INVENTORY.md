# PHASE-13 — Complete Route Inventory

| URL | Source File | Access | Auth / Assurance | Rendering | Cache Policy | Expected Status | Indexability |
|---|---|---|---|---|---|---|---|
| `/` | `src/app/page.tsx` | Public | None | Static (`○`) | Immutable static | 200 | Indexable |
| `/services`, `/services/[slug]` | `src/app/services/**` | Public | None | Static / SSG (`●`) | Static (`dynamicParams=false`) | 200 / 404 | Indexable |
| `/work`, `/work/[slug]` | `src/app/work/**` | Public | None | Static / SSG (`●`) | Static (`dynamicParams=false`) | 200 / 404 | Indexable |
| `/about`, `/process`, `/contact` | `src/app/{about,process,contact}/page.tsx` | Public | None | Static (`○`) | Static | 200 | Indexable |
| `/blog`, `/blog/[slug]` | `src/app/blog/**` | Public | None | ISR / SSG (`15m`) | `revalidate = 900` | 200 / 404 | Indexable (drafts excluded) |
| `/privacy-policy`, `/terms-and-conditions` | `src/app/{privacy-policy,terms-and-conditions}/page.tsx` | Public | None | Static (`○`) | Static | 200 | Indexable |
| `/disclosure` | `src/app/disclosure/page.tsx` | Public | None | Static (`○`) | Static | 200 | Indexable |
| `/resources` | `src/app/resources/(directory)/page.tsx` | Public | None | Dynamic (`ƒ`) | On-demand | 200 | Indexable (filters `noindex`) |
| `/resources/category/[slug]` | `src/app/resources/category/[slug]/page.tsx` | Public | None | Dynamic (`ƒ`) | On-demand | 200 / 404 | Indexable (filters `noindex`) |
| `/resources/[slug]` | `src/app/resources/[slug]/page.tsx` | Public | None | Dynamic (`ƒ`) | On-demand | 200 / 308 / 404 | Indexable |
| `/go/[slug]` | `src/app/go/[slug]/route.ts` | Public | None | Dynamic (`ƒ`) | `no-store, private` | 307 | `X-Robots-Tag: noindex, nofollow` |
| `/api/og/resources` | `src/app/api/og/resources/route.tsx` | Public | None | Dynamic (`ƒ`) | `max-age=300` | 200 | `image/png` |
| `/api/resources/related`, `/api/analytics/{view,click}`, `/api/contact`, `/api/health` | `src/app/api/**` | Public | None | Dynamic (`ƒ`) | No cache | 200 / 202 / 400 | Disallowed in `robots.txt` |
| `/sitemap.xml`, `/robots.txt` | `src/app/{sitemap,robots}.ts` | Public | None | Dynamic / Static | On-demand / Static | 200 | Crawler entry |
| `/admin/login`, `/admin/verify-email`, `/admin/auth-error` | `src/app/admin/(auth)/**` | Public Auth | None / AAL1 | Dynamic (`ƒ`) | `no-store` | 200 | `noindex, nofollow, nocache` |
| `/admin/mfa/setup`, `/admin/mfa/verify` | `src/app/admin/(auth)/mfa/**` | Owner AAL1 | Owner UUID | Dynamic (`ƒ`) | `no-store` | 200 / Redirect | `noindex, nofollow, nocache` |
| `/admin`, `/admin/resources/**`, `/admin/categories`, `/admin/affiliates/**`, `/admin/analytics` | `src/app/admin/(dashboard)/**` | Private Admin | Active Owner **AAL2** | Dynamic (`ƒ`) | `no-store` | 200 / Redirect | `noindex, nofollow, nocache` |
| `/api/admin/analytics/export` | `src/app/api/admin/analytics/export/route.ts` | Private Admin | Active Owner **AAL2** | Dynamic (`ƒ`) | `no-store, private` | 200 / 401 | `noindex` |
