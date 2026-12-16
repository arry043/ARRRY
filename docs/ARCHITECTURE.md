# ARRRY — Technical Architecture

**Project:** ARRRY Official Company Website  
**Brand:** ARRRY (`Your Idea, Our Code`)  
**Document Version:** 1.0 (Phase 02 Baseline)  
**Supported Node.js Version:** `v22.x` LTS (verified on `v22.23.3`, `npm 10.9.9`)

---

## 1. Final Technology Stack

| Layer | Technology | Status |
|---|---|---|
| Framework | Next.js `15.5.x` (App Router) | **Implemented** |
| UI Runtime | React `19.1.x` | **Implemented** |
| Language | TypeScript `5.8.x` (`strict: true`) | **Implemented** |
| Styling | Tailwind CSS v4 (`@tailwindcss/postcss`) + CSS Custom Properties | **Implemented** |
| Animation | `motion` (`12.12.x`) | **Implemented** |
| Icons | `lucide-react` | **Implemented** |
| Validation | `zod` | **Implemented** |
| Testing | `vitest` (Unit) + `tsc --noEmit` + `eslint` | **Implemented** |
| CI/CD | GitHub Actions (`.github/workflows/ci.yml`) | **Implemented** |

---

## 2. Architecture Decisions & Reasoning

- **Server-first rendering:** Pages and layouts default to React Server Components to minimize client JavaScript and preserve SEO crawlability across all 10 service routes.
- **Minimal dependencies:** Only `zod` (runtime schema validation for env and future inquiry forms) and `vitest` (fast TypeScript unit tests) were added in Phase 02. No premature database, CMS, or media-SDK dependencies were introduced.

---

## 3. Frontend Structure

- `src/app/` — App Router pages, root layout, SEO routes (`sitemap.ts`, `robots.ts`), and error/loading boundaries.
- `src/components/ui/` — Reusable design-system primitives (`Button`, `Card`, `Badge`, `Input`, `Select`, `Textarea`, `Checkbox`, `RadioGroup`, `StatePanel`, etc.).
- `src/components/layout/` — Structural primitives (`Container`, `Section`, `Grid`, `Navigation`).
- `src/components/shared/` — Cross-cutting components (`Logo`, `MotionPrimitives`, `PageScaffold`).
- `src/styles/tokens.css` & `src/app/globals.css` — Centralized CSS tokens and Tailwind v4 `@theme` mapping.

---

## 4. Backend Decision

- **Decision:** **No separate backend service** (no Express, NestJS, or Django).
- **Status:** **Implemented** (Next.js App Router server capabilities + `src/lib/api-response.ts` conventions).
- **Reasoning:** The ARRRY website is a marketing, service-showcase, and lead-inquiry platform. Next.js Server Components and Route Handlers (`src/app/api/*` in Phase 09) are sufficient without maintaining a separate backend runtime.

---

## 5. Database Decision

- **Decision:** **Database-free architecture** for launch.
- **Status:** **Not required** at this stage.
- **Reasoning:** Services, process steps, and initial company content are static/structured in TypeScript, and Phase 09 project inquiries are delivered via transactional email without requiring persistent database tables. PostgreSQL/Supabase can be evaluated later only if a genuine CMS or client-portal persistence requirement emerges.

---

## 6. Content Management Decision

- **Decision:** **Typed local structured content** in `src/config/` and `src/content/` (plus MDX in future phases when blog articles are authored).
- **Status:** **Implemented** for service categories (`src/config/services.ts`), homepage content (`src/content/home.ts`), detailed service content (`src/content/services.ts`), and navigation (`src/config/navigation.ts`); **Recommended for future phase** (MDX for Phase 10 Blog).
- **Reasoning:** Avoids external headless CMS overhead, vendor lock-in, and runtime API latency while keeping content type-safe and version-controlled.

---

## 7. Hosting Decision

- **Decision:** **Vercel** (primary recommendation).
- **Status:** **Recommended for future phase** (deployment deferred until Phase 13; no deployment executed in Phase 02).
- **Reasoning:** Native support for Next.js App Router, automatic preview deployments per PR, zero-config `next/image` optimization, edge caching, and straightforward environment variable management.

---

## 8. Image & Media Storage Decision

- **Decision:** **Local optimized assets + `next/image`** (`AVIF` and `WebP` enabled in `next.config.ts`).
- **Status:** **Implemented** (`public/assets/brand/*`, `src/app/icon.png`).
- **Reasoning:** No external object storage (Cloudinary/S3) is justified for brand assets or initial media.

---

## 9. Email Delivery Decision

- **Decision:** **Resend via server-only provider abstraction** (`src/lib/server/email.ts`) + `POST /api/contact` (`src/app/api/contact/route.ts`).
- **Status:** **Implemented and locally unit-tested** (`RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, and optional `RESEND_FROM_EMAIL` required for live production delivery; returns HTTP `503` when unconfigured).
- **Reasoning:** Uses standard `fetch` against Resend's REST API with HTML-escaped templates and zero extra SDK bloat.

---

## 10. Analytics Decision

- **Decision:** **Defer third-party analytics scripts until production launch** (`siteConfig.features.analyticsEnabled = false`).
- **Status:** **Recommended for future phase** (Phase 11/13 — prefer privacy-first, lightweight analytics such as Vercel Analytics or Plausible).
- **Reasoning:** Avoids third-party script bloat and privacy/cookie complexity during foundational phases.

---

## 11. Security Strategy

- **Implemented:**
  - HTTP security headers in `next.config.ts` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, calibrated `Content-Security-Policy`, `poweredByHeader: false`).
  - Zod runtime environment validation (`src/lib/env.ts`) with explicit browser guard on `getServerEnv()`.
  - Safe structured logger (`src/lib/logger.ts`) redacting `secret`, `token`, `password`, `api_key`, `authorization`, and `cookie` fields.
  - Safe error serialization (`src/lib/errors.ts`, `src/lib/api-response.ts`) preventing stack trace or path leakage.
  - `.gitignore` excludes `.env`, `.env.local`, `.env.*.local`, `node_modules/`, `.next/`.
- **Recommended for future phase (Phase 09):** Server-side Zod inquiry validation, Cloudflare Turnstile spam protection, and rate limiting on `/api/contact`.

---

## 12. Environment Variables

Defined in `.env.example` and validated in `src/lib/env.ts`:

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | Defaulted (`http://localhost:3000`) | Canonical URLs, `sitemap.xml`, `robots.txt`, Open Graph |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Optional (Phase 09) | Spam protection widget |
| `RESEND_API_KEY` | Server-only | Optional (Phase 09) | Email delivery API key |
| `CONTACT_RECIPIENT_EMAIL` | Server-only | Optional (Phase 09) | Inquiry notification inbox |
| `TURNSTILE_SECRET_KEY` | Server-only | Optional (Phase 09) | Turnstile server verification |

---

## 13. Route Architecture

- `/` — Root (Phase 01 Design System showcase; Homepage in Phase 04)
- `/services` — All 10 service categories index
- `/services/[slug]` — Statically pre-rendered routes (`generateStaticParams`, `dynamicParams = false`) for all 10 approved service slugs
- `/work` & `/work/[slug]` — Portfolio & case studies
- `/about` — Company overview
- `/process` — End-to-end development process
- `/contact` — Project inquiry
- `/blog` & `/blog/[slug]` — Engineering insights
- `/privacy-policy` & `/terms-and-conditions` — Legal pages
- `/sitemap.xml` & `/robots.txt` — Generated via `src/app/sitemap.ts` and `src/app/robots.ts`

---

## 14. Component Organization

- `src/components/ui/` — Stateless/interactive design primitives (no business logic).
- `src/components/layout/` — Page framing (`Container`, `Section`, `Grid`, `Navigation`).
- `src/components/motion/` — Centralized motion components (`FadeIn`, `Reveal`, `StaggerGroup`, `ScaleIn`, `SlideIn`, `MotionProvider`) backed by `src/lib/motion/`.
- `src/components/demos/` — Modular, dynamically imported interactive product demonstrations (`AiDemo`, `DashboardDemo`, `MobileAppDemo`, `AutomationDemo`, `ApiDemo`).
- `src/components/services/` — Shared `/services` overview and `/services/[slug]` detail architecture plus 10 service-specific interactive visual components.
- `src/components/shared/` — Brand/app-level composition (`Logo`, `MotionPrimitives`, `PageScaffold`).

---

## 15. Server / Client Boundaries

- **Server Components (default):** All route pages (`src/app/**/page.tsx`), `PageScaffold`, `Container`, `Section`, `Grid`, `Logo`, `Card`, `Badge`, `StatePanel`.
- **Client Components (`'use client'`):** Only interactive components requiring browser state/events (`Navigation`, `MotionPrimitives`, `Tooltip`, `RadioGroup`, `error.tsx`, `global-error.tsx`).
- **Server-only modules:** `src/lib/server/*` and `getServerEnv()` (explicitly guarded against `window !== undefined`).

---

## 16. Error Handling

- `src/app/not-found.tsx` — Branded 404 page.
- `src/app/error.tsx` & `src/app/global-error.tsx` — Client error boundaries with safe user-facing copy and recovery actions.
- `src/components/layout/PageLoading.tsx` provides the shared skeleton for route-level loading boundaries. Keep the blog outside a loading boundary so Next.js can set HTTP 404 for unpublished articles before streaming starts.
- `src/components/ui/StatePanel.tsx` — Reusable `empty`, `error`, and `loading` panel.
- `src/lib/errors.ts` & `src/lib/api-response.ts` — Typed `AppError` hierarchy and standardized API JSON responses.

---

## 17. Testing & CI

- **Unit Tests (`vitest`):** `tests/unit/*.test.ts` (14 files, 61 tests covering env, errors, navigation, motion, demos, services, home, projects, about/process, contact API, blog, testimonials, metadata, and SEO integration).
- **E2E, SEO & Accessibility Tests (`@playwright/test` + `@axe-core/playwright`):** `tests/e2e/journeys.spec.ts` and `tests/e2e/seo-a11y-responsive.spec.ts`.
- **Static Checks:** `npm run typecheck` (`tsc --noEmit`) and `npm run lint` (`eslint .`).
- **CI Pipeline (`.github/workflows/ci.yml`):** Runs on `push` and `pull_request` to `main` and `dev` on Node `22`, executing `npm ci`, `typecheck`, `lint`, `test`, `build`, and `test:e2e` without requiring any secrets.

---

## 18. Deployment Architecture

- Build command: `npm run build` (`next build`).
- Start command: `npm run start` (`next start`).
- Target platform: Vercel with `NEXT_PUBLIC_SITE_URL`, Resend (`RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, optional `RESEND_FROM_EMAIL`), and optional Turnstile keys configured per environment. See [DEPLOYMENT.md](./DEPLOYMENT.md) and [PRODUCTION_ENVIRONMENT.md](./PRODUCTION_ENVIRONMENT.md).

---

## 19. Future Extension Points

- **Phase 03:** Global header/footer integration across all routes.
- **Phase 04–08:** Populate homepage, 10 service detail pages, interactive demos, portfolio, About, and Process pages using existing `src/config/services.ts` and UI primitives.
- **Phase 09:** Add `/api/contact` Route Handler using `apiOk`/`apiError`, `zod` inquiry schema, `createEmailProvider()`, and Turnstile verification.
- **Phase 10:** Implemented repository-based Blog & Content Management (`src/lib/content/blog-schema.ts`, `src/lib/content/blog-queries.ts`, `src/content/blog.ts`, `src/content/testimonials.ts`, `src/components/blog/*`, `/blog`, `/blog/[slug]`, and `sitemap.ts` integration) with safe structured content blocks (no `dangerouslySetInnerHTML` or arbitrary MDX evaluation).
