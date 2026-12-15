# ARRRY — Changelog

All notable changes to the ARRRY company website will be documented here.

The format is based on Keep a Changelog.

Versioning follows Semantic Versioning where applicable.

- Added: New functionality.
- Changed: Changes to existing functionality.
- Fixed: Bug fixes.
- Security: Security-related changes.
- Removed: Removed functionality.
- Documentation: Documentation changes.
- Infrastructure: Deployment, architecture and configuration changes.

---

## [Unreleased]

### Added
- Initial project documentation structure.
- Defined ARRRY company identity.
- Defined company tagline: Your Idea, Our Code.
- Defined ten primary service categories.
- Established AI & Machine Learning as the core service category.
- Defined website sitemap and page requirements.
- Defined homepage content structure.
- Established interactive motion graphics as a major project requirement.
- Defined requirements for interactive dashboard, website and mobile application demonstrations.
- Defined project inquiry requirements.
- Defined portfolio and case study requirements.
- Defined SEO, accessibility, performance and security requirements.

### Changed
- Adopted ARRRY-specific brand colors for the Stripe-inspired design direction.
- Established white-first visual presentation with teal-green and charcoal accents.
- Defined Stripe-inspired visual direction without copying Stripe's brand identity.

### Documentation
- Created `docs/REQUIREMENT.md`.
- Created `docs/IMPLEMENTATION.md`.
- Created `docs/CHANGELOG.md`.

### Pending
- Review and integration of the shared Design.md specification.
- Final technology stack selection (pending Phase 00 approval).
- Logo asset integration.
- Design system implementation.
- Application architecture.
- Homepage implementation.
- Service page implementation.
- Motion graphics implementation.
- Contact and lead management.
- Portfolio and case studies.
- SEO and accessibility implementation.
- Testing and production deployment.

### Phase 00 — Repository & Environment Audit (2026-12-13)
- **Completed:** Full read-only repository, Git, runtime environment, design specification, asset, and security baseline audit.
- **Documentation Reviewed:** `docs/REQUIREMENT.md`, `docs/DESIGN.md`, `docs/IMPLEMENTATION.md`, `docs/CHANGELOG.md`, and external design reference `https://designmd.me/s/stripe-ak0tk`.
- **Stack Recommendation Prepared:** Next.js (App Router), React, TypeScript, Tailwind CSS, Motion (`motion`), Lucide React, Zod, Resend + Turnstile (Phase 09), Vitest + Playwright, deployed on Vercel with GitHub Actions.
- **Configuration Findings:** Documentation-only repository (`26dfbfc` on `main`); Node.js `v22.23.3` and npm `10.9.9` available locally; no `package.json`, `.gitignore`, `.env*`, or application code exists yet.
- **Security Findings:** No committed secrets or code vulnerabilities; `.gitignore` and `.env.example` are missing and must be created before dependency installation or environment configuration.
- **Outstanding Issues:** ARRRY logo/favicon assets are missing from the repository; `Sohne` font licensing/files need confirmation; real portfolio/testimonial content is required before Phase 07.
- **Verification Status:** Read-only audit verified via Git commands, filesystem inspection, and `docs/IMPLEMENTATION.md` / `docs/CHANGELOG.md` diff checks. Application development has not started.

---

## Changelog Entry Template

Use this template for future releases and development milestones.

## [Version] — YYYY-MM-DD

### Added
- New features and functionality.

### Changed
- Existing behavior or architecture changes.

### Fixed
- Bugs and defects resolved.

### Security
- Security improvements.

### Removed
- Removed features or code.

### Documentation
- Documentation changes.

### Infrastructure
- Hosting, deployment, CI/CD or environment changes.

### Verification
- Tests executed.
- Build status.
- Lint and type-check status.
- Manual verification.
- Known issues.

### Status
- In Progress / Completed / Verified / Released

---

## Release Guidelines

1. Record meaningful changes immediately after implementation.
2. Do not claim features are complete without verification.
3. Keep unreleased changes under `[Unreleased]`.
4. Move verified changes into a versioned release.
5. Document breaking changes clearly.
6. Include migration information when required.
7. Record security-related changes.
8. Keep entries concise and technically meaningful.

**Initial baseline:** Documentation Version 1.0  
**Implementation status:** Not yet started  
**Release status:** Unreleased

## 2026-12-13 — Phase 00 Remote Repository Audit

### Added
- Remote repository audit findings to `docs/IMPLEMENTATION.md`.
- Initial technology stack proposal.
- Proposed application folder structure.
- Environment setup guidance.
- Risks, dependencies and outstanding audit items.

### Documentation
- Reviewed `docs/REQUIREMENT.md`, `docs/IMPLEMENTATION.md`, `docs/CHANGELOG.md` and `docs/DESIGN.md`.
- Confirmed that `docs/DESIGN.md` currently contains the ARRRY color override rather than the complete shared design specification.

### Verification
- Inspected the public GitHub repository tree, default branch, remote branches and initial commit.
- Confirmed that the remote tree contains documentation only and no application source, package manifest, lockfile, environment template, logo or deployment configuration.
- Local Git status was not accessible and remains unverified.
- The shared design reference could not be retrieved during this audit.

### Status
- Remote repository audit: Completed.
- Phase 00 overall: Partially complete; awaiting full design specification, logo asset and local Git status verification.
- No application code or dependencies added.


---

## [0.1.0-phase-01] — 2026-12-13

### Added
- **Application & Tooling Foundation:** Created `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.gitignore`, and `.env.example` using Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion (`motion`), and Lucide React.
- **Official Brand Assets:** Integrated `public/assets/brand/arrry-logo.png` (original `1024×1024` transparent PNG), `public/assets/brand/arrry-mark.png` (cropped `512×512` arrow mark), and `src/app/icon.png` (`64×64` app icon).
- **Design Tokens & Typography:** Implemented centralized CSS tokens (`src/styles/tokens.css`, `src/app/globals.css`), typed JS tokens (`src/config/tokens.ts`, `src/config/brand.ts`), and `next/font/google` (`Plus_Jakarta_Sans`, `Inter`, `JetBrains_Mono`) in `src/app/layout.tsx`.
- **Reusable Layout & UI Primitives:** Built `Logo`, `Container`, `Section`, `Grid`, `Navigation` (with dropdown and mobile drawer), `Button`, `Card`, `Badge`, `Divider`, `IconWrapper`, `Tooltip`, `Spinner`, `Skeleton`, `FormField`, `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, and `MotionPrimitives` (`MotionProvider`, `FadeIn`, `StaggerGroup`, `StaggerItem`).
- **Phase 01 Design System Showcase:** Implemented `src/app/page.tsx` to preview brand identity, tokens, typography, components, forms, and responsive grid.

### Documentation
- Updated `docs/DESIGN.md`, `docs/IMPLEMENTATION.md`, and `docs/CHANGELOG.md` with Phase 01 design system specifications, file inventory, dependencies, and verification status.

### Fixed
- Added `trigger?: 'inView' | 'mount'` to `FadeIn` and `StaggerGroup` in `src/components/shared/MotionPrimitives.tsx` so above-the-fold/immediate showcase grids (such as the Color Palette) render without waiting for scroll intersection.
- Added `surface?: 'light' | 'dark'` to `Spinner` in `src/components/ui/Spinner.tsx` (`#43B69B` on dark surfaces for high contrast).

### Verification
- `npm run typecheck` (`tsc --noEmit`): Passed.
- `npm run lint` (`eslint .`): Passed.
- `npm run build` (`next build`): Passed.
- `git diff --check`: Passed.
- Live Browser Verification (Headless Chrome via CDP on `http://localhost:3000`): Passed across `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`, and `1920px` (zero horizontal overflow, zero broken images, zero console/network errors, interactive dropdown/radio/mobile-drawer verified, `prefers-reduced-motion` verified, desktop & mobile screenshots inspected).

### Status
- Phase 01: **COMPLETE** (All exit criteria verified).


---

## [0.2.0-phase-02] — 2026-12-13

### Added
- **Architecture Documentation:** Created `docs/ARCHITECTURE.md` documenting stack, backend/database/CMS/hosting/media/email/analytics decisions, security strategy, route map, and extension points.
- **Security & Environment Validation:** Added HTTP security headers and `poweredByHeader: false` in `next.config.ts`; added Zod-based `getPublicEnv` / `getServerEnv` validation in `src/lib/env.ts`; updated `.env.example`.
- **Centralized Configuration:** Created `src/config/site.ts`, `src/config/services.ts` (all 10 approved service categories), and `src/config/navigation.ts`.
- **Error Handling, Logging & Server Boundaries:** Added `src/lib/errors.ts`, `src/lib/logger.ts`, `src/lib/api-response.ts`, `src/lib/server/email.ts`, `src/components/ui/StatePanel.tsx`, `src/app/not-found.tsx`, `src/app/loading.tsx`, `src/app/error.tsx`, and `src/app/global-error.tsx`.
- **Route Architecture & SEO:** Implemented `src/lib/metadata.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/components/shared/PageScaffold.tsx`, and route scaffolds for `/services`, `/services/[slug]` (10 static service routes), `/work`, `/work/[slug]`, `/about`, `/process`, `/contact`, `/blog`, `/blog/[slug]`, `/privacy-policy`, and `/terms-and-conditions`.
- **Testing & CI:** Added `vitest` (`vitest.config.ts`, 4 unit test suites in `tests/unit/`) and `.github/workflows/ci.yml`.

### Verification
- `npm run typecheck`: Passed.
- `npm run lint`: Passed.
- `npm test`: Passed (12/12 unit tests across 4 files).
- `npm run build`: Passed (all static & dynamic routes compiled cleanly).
- `git diff --check`: Passed.

### Status
- Phase 02: **COMPLETE** (All exit criteria verified).


---

## [0.3.0-phase-03] — 2026-12-13

### Added
- **Global Header & Desktop Navigation:** Implemented `src/components/layout/Header.tsx` and `src/components/layout/ServicesMegaMenu.tsx` featuring the official ARRRY logo, primary navigation (`Services`, `Work`, `About`, `Process`, `Blog`), 10-service mega menu, and primary CTA (`Let's Talk` → `/contact`).
- **Mobile Navigation Drawer:** Implemented `src/components/layout/MobileNavigation.tsx` using `createPortal` to `document.body` with an expandable 10-service accordion, background scroll locking, Escape key handling, focus restoration, and auto-close on navigation.
- **Global Footer:** Implemented server-rendered `src/components/layout/Footer.tsx` on `#1C222B` deep charcoal with dark-plate official logo, Company / Services (all 10) / Explore columns, dynamic copyright year, and legal links.
- **Shared Layout & UI Additions:** Added `src/components/ui/ButtonLink.tsx`, `src/lib/navigation.ts` (`isRouteActive`), `src/components/layout/index.ts`, `wide`/`full` variants to `Container.tsx`, and `tests/unit/navigation.test.ts`.

### Changed
- Integrated `<Header />` and `<Footer />` globally in `src/app/layout.tsx`; removed duplicate per-page `<Navigation>` wrappers from `src/app/page.tsx` and `src/components/shared/PageScaffold.tsx`.
- Expanded `src/config/navigation.ts` with centralized `primaryNavLinks`, `ctaLinks`, and `footerNavigation`.
- Added `scroll-padding-top: 5rem` to `html` in `src/app/globals.css` for sticky-header anchor clearance.

### Removed
- Removed superseded `src/components/layout/Navigation.tsx`.

### Verification
- `npm run typecheck`: Passed.
- `npm run lint`: Passed.
- `npm test`: Passed (14/14 tests across 5 files).
- `npm run build`: Passed (25/25 static pages).
- `git diff --check`: Passed.
- Live Browser Verification (Headless Chrome CDP): Verified across 9 viewports (`320px`–`1920px`), 19 routes + 404, mega menu, mobile drawer + accordion + scroll lock + focus restore, active states, and reduced motion with 0 console/network errors.

### Status
- Phase 03: **COMPLETE** (All exit criteria verified).


---

## [0.4.0-phase-04] — 2026-12-13

### Added
- **Homepage Sections (`src/components/home/`):** Implemented `HomeHero`, `HeroVisual`, `TrustIndicators`, `ServicesOverview`, `InteractiveServiceShowcase`, `FeaturedWork`, `WhyArrry`, `TechnologyCapabilities`, `DevelopmentProcess`, `HomeFAQ`, `FinalCTA`, and `index.ts`.
- **Homepage Content & Tests:** Added typed homepage content in `src/content/home.ts` and unit tests in `tests/unit/home-content.test.ts`.

### Changed
- Replaced the Phase 01 design-system showcase in `src/app/page.tsx` with the production ARRRY Homepage (`/`), keeping the page root as a Server Component and isolating interactive islands.
- Updated `Button.tsx` and `ButtonLink.tsx` so `variant="link"` wraps naturally on small mobile viewports (`320px`–`375px`).

### Documentation
- Updated `docs/IMPLEMENTATION.md` and `docs/CHANGELOG.md` with Phase 04 details, omitted verified-only sections (Testimonials), and verification results.

### Verification
- `npm run typecheck`: Passed.
- `npm run lint`: Passed.
- `npm test`: Passed (17/17 tests across 6 files).
- `npm run build`: Passed (25/25 static pages).
- `git diff --check`: Passed.
- Live Browser Verification (Headless Chrome CDP): Verified across 10 viewports (`320px`–`1920px`), all interactive controls, `prefers-reduced-motion`, and desktop/mobile screenshots with 0 overflow, 0 broken images, and 0 console/network errors.

### Status
- Phase 04: **COMPLETE** (All exit criteria verified).


---

## [0.5.0-phase-05] — 2026-12-13

### Added
- **Services Overview Page (`/services`):** Implemented `ServicesOverviewHero`, `ServicesEcosystemVisual`, `ServicesCatalogSection`, `ServiceCard`, `ServicesLifecycleSection`, `ServicesChooserSection`, and `ServicesProcessPreview` in `src/components/services/` and wired into `src/app/services/page.tsx`.
- **Shared Service Detail Architecture (`/services/[slug]`):** Implemented `ServiceDetailTemplate`, `ServiceBreadcrumbs`, `ServiceHero`, `ServiceIntroduction`, `ServiceSubservices`, `ServiceCapabilities`, `ServiceTechnologies`, `ServiceUseCases`, `ServiceRelatedWork`, `ServiceProcess`, `ServiceFAQ`, `ServiceRelatedServices`, and `ServiceCTA`.
- **Ten Service-Specific Interactive Visuals:** Built 10 bespoke, reduced-motion-safe interactive hero visuals (`ServiceVisual`, `ServiceVisualsPrimary`, `ServiceVisualsSecondary`) tailored to each service category.
- **Typed Service Content & SEO Helpers:** Added `src/content/services.ts` keyed by `ServiceSlug` with unique content, subservices, capabilities, deliverables, verified stacks, illustrative scenarios, 6-step service processes, 5 FAQs per service, `getServiceMetadata()`, and `getServiceStructuredData()` (`Service` JSON-LD).
- **Tests:** Expanded `tests/unit/services.test.ts` to 9 tests validating all 10 slugs, routes, uniqueness, related service links, decision guide coverage, metadata, and JSON-LD structured data.

### Changed
- Expanded `src/config/services.ts` with canonical `id`, `shortName`, `route`, `cluster`, `relatedSlugs`, `seoTitle`, `seoDescription`, `isServiceSlug()`, `getServiceRoute()`, and `getRelatedServices()`.
- Updated `src/app/services/[slug]/page.tsx` from the Phase 02 scaffold to render `ServiceDetailTemplate` with `Service` JSON-LD structured data while preserving `dynamicParams = false` and `generateStaticParams()`.

### Fixed
- Resolved a `tailwind-merge` conflict in `ServiceHero.tsx` caught during screenshot inspection where `cn('text-display-xl', ...)` had stripped custom typography classes `.text-display-xl` and `.text-body-lg`.

### Documentation
- Updated `docs/IMPLEMENTATION.md`, `docs/ARCHITECTURE.md`, and `docs/CHANGELOG.md` with Phase 05 architecture, omitted verified-only items, and verification results.

### Verification
- `npm run typecheck`: Passed.
- `npm run lint`: Passed.
- `npm test`: Passed (23/23 tests across 6 files).
- `npm run build`: Passed (25/25 static pages including all 10 SSG `/services/[slug]` routes).
- `git diff --check`: Passed.
- Live Browser Verification (Headless Chrome CDP): Verified `/services`, all 10 `/services/[slug]` routes, invalid slug `404`, `/contact?service=<slug>`, interactive visuals, FAQ accordions, responsive viewports (`320px`–`1920px`), and `prefers-reduced-motion` with 0 overflow, 0 broken images, and 0 console/network errors.

### Status
- Phase 05: **COMPLETE** (All exit criteria verified).


---

## [0.6.0-phase-06] — 2026-12-13

### Added
- **Centralized Motion System:** Created `src/lib/motion/` (`transitions.ts`, `variants.ts`, `presets.ts`, `accessibility.ts`, `index.ts`) and `src/components/motion/` (`MotionProvider`, `FadeIn`, `Reveal`, `StaggerGroup`, `StaggerItem`, `ScaleIn`, `SlideIn`, `index.ts`).
- **Modular Interactive Demos (`src/components/demos/`):** Added shared primitives (`DemoPrimitives.tsx`) and five deterministic, reduced-motion-safe interactive demonstrations (`AiDemo`, `DashboardDemo`, `MobileAppDemo`, `AutomationDemo`, `ApiDemo`).
- **Tests:** Added `tests/unit/motion.test.ts` and `tests/unit/demos.test.ts` (7 new tests; 30/30 total passing).

### Changed
- Wired per-slug `next/dynamic` loading in `src/components/services/ServiceVisual.tsx` (reducing `/services/[slug]` First Load JS from `165 kB` to `119 kB`) and lazy-loaded demos in `src/components/home/InteractiveServiceShowcase.tsx`.
- Enhanced `HomeHero.tsx`, `HeroVisual.tsx`, `WhyArrry.tsx`, `TechnologyCapabilities.tsx`, and `DevelopmentProcess.tsx` with centralized motion presets and `AnimatePresence` stage transitions.
- Re-exported `src/components/shared/MotionPrimitives.tsx` from `@/components/motion` for backward compatibility.

### Removed
- Removed flat `src/lib/motion.ts` in favor of `src/lib/motion/index.ts`.

### Documentation
- Updated `docs/IMPLEMENTATION.md`, `docs/ARCHITECTURE.md`, and `docs/CHANGELOG.md` with Phase 06 motion architecture, technology selection rationale, performance/bundle results, and verification status.

### Verification
- `npm run typecheck`: Passed.
- `npm run lint`: Passed.
- `npm test`: Passed (30/30 tests across 8 files).
- `npm run build`: Passed (25/25 static routes).
- `git diff --check`: Passed.
- Live Browser Verification (Headless Chrome CDP): Verified all 5 interactive demos, homepage showcase tabs, remaining 5 service visuals, 10 viewports (`320px`–`1920px`), `prefers-reduced-motion`, and local FCP/LCP/CLS with 0 errors.

### Status
- Phase 06: **COMPLETE** (All exit criteria verified).


---

## [0.7.0-phase-07] — 2026-12-13

### Added
- **Portfolio Registry & Routes:** Added `src/content/projects.ts`, `src/components/work/ProjectCard.tsx`, `WorkCategoryFilter.tsx`, `ProjectGallery.tsx`, and `ProjectDetailView.tsx`; updated `/work` and `/work/[slug]` (`dynamicParams = false`, `generateStaticParams` for published records only) and `src/app/sitemap.ts`.
- **Published Project:** Added `arrry-web-platform` explicitly labeled `Internal ARRRY Product` alongside unpublished draft exclusion (`client-portal-draft`).
- **Tests:** Added `tests/unit/projects.test.ts` (4 tests).

### Status
- Phase 07: **COMPLETE** (Verified via unit tests, build, and headless Chrome CDP).


---

## [0.8.0-phase-08] — 2026-12-13

### Added
- **About & Process Pages:** Implemented `/about` (`src/content/about.ts`, `src/components/about/AboutDeliveryVisual.tsx`) and `/process` (`src/content/process.ts`, `InteractiveProcessTimeline.tsx`, `ProcessStageCard.tsx`, `ProcessFAQ.tsx`) covering all 8 canonical development stages.
- **Tests:** Added `tests/unit/about-process.test.ts` (3 tests).

### Status
- Phase 08: **COMPLETE** (Verified via unit tests, build, and headless Chrome CDP).


---

## [0.9.0-phase-09] — 2026-12-13

### Added
- **Contact Inquiry Flow:** Implemented `src/lib/contact/schema.ts`, `src/lib/server/rate-limit.ts`, `src/lib/server/turnstile.ts`, `POST /api/contact` (`src/app/api/contact/route.ts`), and `src/components/contact/ContactForm.tsx` integrated into `/contact`.
- **Tests:** Added `tests/unit/contact.test.ts` (10 tests covering validation, rate limiting, Turnstile, HTML escaping, unconfigured 503 behavior, and mocked Resend delivery).

### Changed
- Upgraded `src/lib/server/email.ts` with HTML-escaped inquiry templates and Resend REST API delivery; updated `next.config.ts` CSP for optional Turnstile; updated `.env.example` with `RESEND_FROM_EMAIL`; updated `/privacy-policy` with accurate inquiry data disclosures.

### Status
- Phase 09: **IMPLEMENTED & LOCALLY VERIFIED** (Production email delivery and Turnstile await `RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, and Turnstile keys).


---

## [0.10.0-phase-10] — 2026-12-16

### Added
- **Blog Content & Validation System:** Created `src/lib/content/blog-schema.ts`, `src/lib/content/blog-queries.ts`, and `src/content/blog.ts` with Zod-validated structured content blocks, category/tag registries, publishing-state enforcement (`draft`, `published`, `scheduled`, `archived`), and 3 educational engineering articles plus draft/scheduled exclusion fixtures.
- **Testimonials Governance Registry:** Created `src/lib/content/testimonial-schema.ts` and `src/content/testimonials.ts` enforcing `approved` status and `approvalRef` (currently empty; zero fabricated testimonials).
- **Blog UI & Routes:** Created `src/components/blog/` (`RichInlineText.tsx`, `BlogCoverVisual.tsx`, `BlogArticleCard.tsx`, `BlogListingClient.tsx`, `BlogContentRenderer.tsx`, `BlogShareActions.tsx`, `BlogArticleTemplate.tsx`) and implemented `/blog` and `/blog/[slug]` (`dynamicParams = false`, `generateStaticParams`).
- **Tests:** Added `tests/unit/blog.test.ts` (8 tests) and `tests/unit/testimonials.test.ts` (3 tests).

### Changed
- Extended `src/lib/metadata.ts` to support `article` Open Graph metadata (`publishedTime`, `modifiedTime`, `image`).
- Updated `src/app/sitemap.ts` to include only published blog articles and exclude drafts/future-scheduled posts.
- Updated `docs/IMPLEMENTATION.md`, `docs/ARCHITECTURE.md`, `docs/REQUIREMENT.md`, and `docs/CHANGELOG.md` with Phase 10 architecture decisions and authoring workflows.

### Verification
- `npm run typecheck`: Passed (0 errors).
- `npm run lint`: Passed (0 errors, 0 warnings).
- `npm test`: Passed (13 files, 58 tests).
- `npm run build`: Passed (30/30 static routes).
- Headless Chrome CDP: Verified `/blog` and `/blog/modern-web-application-architecture` across `320px`–`1920px` (0 horizontal overflow, 0 console/network errors), interactive category filter, `BlogPosting` JSON-LD, `sitemap.xml` exclusion, and HTTP `404` on draft/scheduled/unknown slugs.

### Status
- Phase 10: **COMPLETE** (Repository-based content architecture; no admin CMS or database required).


---

## [0.11.0-phase-11-12] — 2026-12-16

### Added
- **E2E, SEO, A11y & Performance Test Suite:** Added `playwright.config.ts`, `tests/e2e/journeys.spec.ts` (all 7 critical user journeys), `tests/e2e/seo-a11y-responsive.spec.ts` (SEO, `axe-core` WCAG 2.2 AA across 12 routes, 10 viewports `320px`–`1920px`, lab performance), and `tests/unit/seo-integration.test.ts`.
- **Audit Documentation:** Created `docs/SEO_AUDIT.md`, `docs/PERFORMANCE_AUDIT.md`, `docs/ACCESSIBILITY_AUDIT.md`, and `docs/QA_REPORT.md`.

### Changed
- **SEO & Metadata:** Replaced Phase 02 scaffold on `/terms-and-conditions` with production copy, added `Disallow: /api/` to `src/app/robots.ts`, added default `og:image` fallback in `src/lib/metadata.ts`, and added `Organization` / `WebSite` JSON-LD on `/`.
- **Performance (CLS):** Reserved viewport height (`min-h-[calc(100dvh-4rem)]`) in `src/app/loading.tsx` and `#main-content` (`src/app/layout.tsx`) and `min-h-[380px]` in `DemoTabSkeleton` (`src/components/home/InteractiveServiceShowcase.tsx`), reducing homepage lab CLS from `0.2208` to `0`.
- **Accessibility & UX:** Updated `--color-muted` to `#656F7A` in `src/styles/tokens.css`, removed failing `opacity-75`/`opacity-80` text classes in `ServiceSubservices.tsx` and `InteractiveProcessTimeline.tsx`, added `Skip to main content` link in `src/app/layout.tsx`, and fixed `Services` mega-menu hover/click race condition in `src/components/layout/Header.tsx`.
- **CI:** Updated `.github/workflows/ci.yml` to run Playwright Chromium E2E and `axe-core` checks.

### Verification
- `npm run typecheck`: Passed (0 errors).
- `npm run lint`: Passed (0 errors, 0 warnings).
- `npm test`: Passed (14 files, 61 tests).
- `npm run build`: Passed (30/30 static routes).
- `npm run test:e2e`: Passed (11/11 Playwright specs including all 7 journeys, 12-route `axe-core` audit, 10-viewport responsive checks, and `CLS: 0` lab measurements).

### Status
- Phase 11 & Phase 12: **COMPLETE** (Ready for Phase 13 production deployment configuration).


---

## [0.12.0-phase-13-prep] — 2026-12-16

### Added
- **Health Endpoint:** Added `GET /api/health` (`src/app/api/health/route.ts`) returning `200` with `Cache-Control: no-store` and zero secret exposure, plus `tests/unit/health.test.ts`.
- **Operational Documentation:** Added `docs/DEPLOYMENT.md`, `docs/PRODUCTION_ENVIRONMENT.md`, `docs/PRODUCTION_CHECKLIST.md`, `docs/MONITORING.md`, and `docs/ROLLBACK.md`.

### Changed
- Added `RESEND_FROM_EMAIL` validation to `src/lib/env.ts` and wired it into `src/lib/server/email.ts`.
- Pinned `"engines": { "node": ">=22.0.0" }` in `package.json`.

### Verification
- `npm run typecheck`: Passed (0 errors).
- `npm run lint`: Passed (0 errors, 0 warnings).
- `npm test`: Passed (15 files, 62 tests).
- `npm run build`: Passed (30/30 static routes + `/api/contact` + `/api/health`).
- `npm run test:e2e`: Passed (11/11 Playwright specs).

### Status
- Phase 13: **PREPARED (Awaiting User Approval, Production Credentials & Live Deployment)** — Not yet deployed to a live domain.


---

## [0.13.0-phase-13.2] — 2026-12-16

### Added
- **Distributed Rate Limiting:** Added Upstash Redis REST backend (`createDistributedRateLimiter`) with atomic `INCR`/`PEXPIRE` and `SET ... NX` duplicate locks, IP normalization (`normalizeClientIp`), and fail-closed `503` error handling in `src/lib/server/rate-limit.ts` and `src/app/api/contact/route.ts`.
- **Production SEO Fallback & Normalization:** Added trailing-slash normalization and Vercel `VERCEL_ENV` (`production` / `preview`) URL fallback in `src/lib/env.ts` and `normalizeCanonicalPath()` in `src/lib/metadata.ts`.
- **Tests:** Added `tests/unit/seo-production.test.ts` (7 tests) and expanded `tests/unit/rate-limit.test.ts` (9 tests).

### Changed
- **Security (PostCSS):** Added `"overrides": { "postcss": "^8.5.35" }` in `package.json`, resolving all 4 PostCSS advisories (`npm audit` → `0 vulnerabilities`).
- **CSP Hardening:** Removed `'unsafe-eval'` from `script-src` in production builds (`next.config.ts`).
- **Environment Template:** Added `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to `.env.example`.

### Verification
- `npm run typecheck`, `npm run lint`, `npm test` (`17` files, `78` tests), `npm audit` (`0` vulnerabilities), `npm run build` (`30/30` static routes), and `npm run test:e2e` (`31 passed, 2 skipped` across Chromium, Firefox 162.0, WebKit 27.2) all passed.
- Live Lighthouse on `https://arrry.in`: Mobile `91 / 100 / 100 / 100`, Desktop `100 / 100 / 100 / 100`.
