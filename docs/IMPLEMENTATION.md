# ARRRY — Implementation Guide

**Project:** ARRRY Official Website  
**Document Version:** 1.0  
**Status:** Initial Implementation Plan

---

## 1. Purpose

This document defines how the ARRRY website must be planned, designed, developed, tested and deployed.

It serves as the primary implementation guide for developers and AI coding agents.

The goal is to build a premium, motion-rich, interactive and production-ready software company website.

Do not implement the entire project in one uncontrolled pass.

Work phase by phase, verify each phase and update documentation continuously.

## 2. Core Development Principles

1. Requirements before implementation.
2. Design consistency before adding visual effects.
3. Reusable components instead of duplicated implementations.
4. Real interactions instead of decorative mockups.
5. Performance-conscious animations.
6. Mobile-first responsive development.
7. Security by default.
8. SEO and accessibility from the beginning.
9. No fabricated business information.
10. No incomplete features presented as production-ready.

## 3. Project Documentation

Maintain these documents:

```text
docs/
├── REQUIREMENT.md
├── IMPLEMENTATION.md
└── CHANGELOG.md
```

### Documentation Responsibilities

**REQUIREMENT.md**
- Business requirements.
- Services.
- Pages.
- Functional scope.
- Design and UX requirements.
- Acceptance criteria.

**IMPLEMENTATION.md**
- Technical architecture.
- Development phases.
- Coding standards.
- Component structure.
- Testing strategy.
- Deployment strategy.

**CHANGELOG.md**
- Completed work.
- New features.
- Bug fixes.
- Architecture changes.
- Known issues.
- Verification status.

Update documentation whenever implementation changes affect project scope, architecture or behavior.

## 4. Phase 00 — Repository & Environment Audit

Before implementation:

- Inspect the complete repository.
- Inspect existing files and configurations.
- Identify the framework and current dependencies.
- Identify available logo and design assets.
- Inspect the existing Design.md specification.
- Inspect environment configuration.
- Check Git status.
- Identify existing code worth preserving.
- Identify potential security issues.

Do not delete or overwrite existing files without understanding their purpose.

### Deliverables

- Repository audit.
- Technology stack proposal.
- Initial folder structure.
- Environment setup instructions.
- Identified risks and dependencies.

### Exit Criteria

The project structure and implementation approach are understood and documented.

## 5. Phase 01 — Brand & Design System

Implement ARRRY's visual identity.

### Brand Colors

```css
:root {
  --color-primary: #007862;
  --color-primary-hover: #006653;
  --color-primary-light: #E5F3EF;
  --color-primary-subtle: #F0F8F5;

  --color-charcoal: #2C313B;
  --color-charcoal-deep: #1C222B;

  --color-white: #FFFFFF;
  --color-soft-white: #F5F7F7;

  --color-slate: #5E6873;
  --color-muted: #87919A;
  --color-border: #E5E9E8;
}
```

These tokens are the approved initial color baseline. The design system may define additional semantic tokens when needed, but must remain within the ARRRY brand palette.

### Design System Requirements

- Typography.
- Color tokens.
- Spacing.
- Layout containers.
- Grid system.
- Buttons.
- Cards.
- Navigation.
- Forms.
- Badges.
- Icons.
- Shadows.
- Borders.
- Responsive behavior.
- Motion tokens.

Preserve the existing Design.md specifications wherever possible.

### Deliverables

- Implemented design tokens.
- Global styling.
- Typography configuration.
- Reusable UI primitives.
- Responsive layout foundation.

### Exit Criteria

The design system is consistent and verified across desktop and mobile.

## 6. Phase 02 — Architecture & Foundation

Finalize and implement the application architecture.

Evaluate:

- Frontend framework.
- Backend requirements.
- Database requirements.
- Content management.
- Hosting.
- Image storage.
- Email delivery.
- Analytics.
- Security.
- Environment configuration.

Do not introduce a backend or database without a functional requirement.

### Suggested Technology Evaluation

Potential choices:

- Next.js with TypeScript.
- React component architecture.
- Tailwind CSS or the styling approach prescribed by Design.md.
- Motion / GSAP for animation.
- Rive / Lottie for interactive motion assets.
- Three.js where genuine 3D interaction is required.
- PostgreSQL or Supabase if persistent data is required.
- Cloudinary or an equivalent media service if external media management is required.

These are candidates, not automatically approved dependencies.

### Architecture Requirements

- Clear separation of application layers.
- Reusable components.
- Centralized configuration.
- Environment validation.
- Error boundaries and error handling.
- Secure API design.
- Consistent route organization.
- No exposed secrets.
- Appropriate loading and empty states.

### Deliverables

- Application foundation.
- Route architecture.
- Shared component structure.
- Environment configuration.
- Initial build and test pipeline.

## 7. Phase 03 — Global Layout & Navigation

Implement:

- Header.
- Desktop navigation.
- Mobile navigation.
- Services navigation.
- Primary and secondary CTAs.
- Footer.
- Global page containers.
- Responsive layouts.

Navigation should feel premium and lightweight.

### Exit Criteria

Navigation works across all supported viewport sizes and all primary links lead to valid routes.

## 8. Phase 04 — Homepage Development

Build the homepage according to REQUIREMENT.md.

Recommended implementation order:

1. Hero.
2. Hero motion visual.
3. Trust indicators.
4. Services overview.
5. Interactive service showcase.
6. Featured work.
7. Why ARRRY.
8. Technology capabilities.
9. Development process.
10. Testimonials.
11. FAQ.
12. Final CTA.
13. Footer integration.

### Hero Requirements

The hero must immediately communicate:

- ARRRY.
- Your Idea, Our Code.
- Software development capabilities.
- Clear project inquiry CTA.

The main visual must support the message rather than distract from it.

### Exit Criteria

The homepage is responsive, accessible, visually consistent and has functional interactions.

## 9. Phase 05 — Services Architecture

Implement all ten service categories and their dedicated pages.

### Service Route Mapping

| Category | Route |
|---|---|
| AI & Machine Learning | `/services/ai-machine-learning` |
| Web Development | `/services/web-development` |
| Mobile App Development | `/services/mobile-app-development` |
| Software & Custom Solutions | `/services/custom-software` |
| UI/UX & Product Design | `/services/ui-ux-design` |
| Cloud, DevOps & Infrastructure | `/services/cloud-devops` |
| Backend & API Engineering | `/services/backend-api-engineering` |
| Automation & Digital Transformation | `/services/automation` |
| Cybersecurity & QA | `/services/cybersecurity-qa` |
| Maintenance & Technical Support | `/services/maintenance-support` |

### Service Page Template

Every service page should support:

1. Service hero.
2. Service introduction.
3. Relevant motion graphic.
4. Subservice list.
5. Capabilities.
6. Technologies.
7. Real use cases.
8. Relevant portfolio projects.
9. Development approach.
10. FAQ.
11. Project inquiry CTA.

Use shared templates and reusable components where appropriate.

However, every service should have its own meaningful content and visual presentation.

Do not simply duplicate one generic page ten times.

### Exit Criteria

All ten service pages are accessible, have accurate content and contain working CTAs.

## 10. Phase 06 — Motion Graphics & Interaction System

This phase is a major differentiator for ARRRY.

Create a centralized motion architecture rather than adding random animations throughout the codebase.

### Animation Technology Responsibilities

| Technology | Intended Usage |
|---|---|
| Motion | Component and layout transitions |
| GSAP | Complex timelines and scroll storytelling |
| Rive | Interactive animated interfaces |
| Lottie | Lightweight vector animations |
| Remotion | Rendered motion graphics and video assets |
| Three.js | 3D and WebGL visualizations |

Do not install every technology automatically.

Select the minimum combination needed to achieve the approved experience.

### Interactive Demonstration Requirements

Build real interactive demonstrations for relevant services.

Examples:

**AI Demo**
- User enters a sample prompt.
- Interface displays a simulated AI response.
- Workflow animation demonstrates the process.

**Dashboard Demo**
- Interactive sidebar.
- Working tabs.
- Changing visual states.
- Charts and data visualizations.
- Responsive layout.

**Mobile Application Demo**
- Interactive device frame.
- Switchable screens.
- Functional buttons.
- Animated transitions.

**Automation Demo**
- Nodes connected by animated lines.
- User triggers a workflow.
- Workflow demonstrates its execution states.

**API Demo**
- Interactive request and response visualization.
- Endpoint selection.
- Example response display.

Important: These are clearly labeled demonstrations and must not pretend to connect to real client systems or production AI services unless actual integrations exist.

### Motion Standards

- Use transform and opacity for most animations.
- Avoid excessive layout reflows.
- Lazy-load expensive visual experiences.
- Pause unnecessary off-screen animations.
- Optimize video and 3D assets.
- Support reduced motion.
- Provide mobile fallbacks.
- Avoid blocking page navigation or content.
- Ensure interactive elements remain keyboard accessible.

### Exit Criteria

All intended interactions work and performance is verified.

## 11. Phase 07 — Portfolio & Case Studies

Implement:

- Portfolio listing.
- Project detail pages.
- Project categories.
- Technology tags.
- Screenshots and media.
- Problem and solution descriptions.
- Verified project outcomes.

Use actual projects and approved project information.

Never invent client names, metrics, results or testimonials.

## 12. Phase 08 — About & Development Process

Implement the About and Process pages.

Communicate ARRRY's approach:

1. Discovery.
2. Requirement Analysis.
3. Planning.
4. UI/UX Design.
5. Development.
6. Testing & QA.
7. Deployment.
8. Maintenance & Support.

Clearly communicate end-to-end delivery.

Do not imply that every task is performed by one individual. ARRRY may coordinate specialists and additional developers when a project requires them.

## 13. Phase 09 — Contact & Lead Management

Implement a secure project inquiry flow.

### Required Capabilities

- Form validation.
- Service selection.
- Project description.
- Optional budget and timeline.
- Server-side validation.
- Spam prevention.
- Submission status.
- Error handling.
- Secure storage or delivery.
- Inquiry notification where configured.

### Important Rules

- Never expose email provider credentials.
- Never trust client-side validation alone.
- Never show success before server confirmation.
- Protect the form from automated abuse.
- Do not collect unnecessary personal information.

## 14. Phase 10 — Blog & CMS

Implement only after core business pages and lead generation are stable.

Potential capabilities:

- Blog management.
- Service management.
- Portfolio management.
- Case study management.
- Testimonials.
- Contact inquiries.
- SEO metadata management.

A CMS is not mandatory unless the content management workflow requires it.

## 15. Phase 11 — SEO, Performance & Accessibility

### SEO

- Metadata.
- Canonical URLs.
- Sitemap.
- Robots.
- Open Graph.
- Structured data.
- Semantic content.
- Internal links.
- Search-friendly service pages.

### Performance

Target good Core Web Vitals.

Verify:

- Largest Contentful Paint.
- Interaction to Next Paint.
- Cumulative Layout Shift.
- JavaScript bundle sizes.
- Image optimization.
- Font loading.
- Animation overhead.

### Accessibility

Target WCAG 2.2 AA.

Verify:

- Keyboard navigation.
- Focus states.
- Contrast.
- Screen reader labels.
- Forms.
- Reduced motion.
- Semantic structure.

## 16. Phase 12 — Testing & Quality Assurance

### Required Testing

- Unit tests.
- Component tests.
- Integration tests.
- API tests, if APIs exist.
- End-to-end tests.
- Responsive tests.
- Browser compatibility.
- Accessibility checks.
- Performance checks.
- Security checks.

### Critical User Journeys

1. Visitor opens homepage.
2. Visitor explores services.
3. Visitor opens a service detail page.
4. Visitor explores portfolio.
5. Visitor submits a project inquiry.
6. Visitor navigates on mobile.
7. Visitor uses interactive demonstrations.

### Exit Criteria

All critical user journeys work without blocking issues.

## 17. Phase 13 — Deployment & Production Readiness

Before production:

- Configure production environment variables.
- Verify build and start commands.
- Configure domain and HTTPS.
- Configure production contact delivery.
- Verify database connectivity, if applicable.
- Verify redirects.
- Verify SEO files.
- Configure analytics.
- Configure monitoring.
- Review security headers.
- Test production forms.
- Test mobile behavior.
- Verify rollback procedure.

Do not mark the project production-ready merely because the build succeeds.

## 18. Definition of Done

A feature is complete only when:

- Requirements are satisfied.
- UI follows the design system.
- Responsive behavior is verified.
- Interaction works.
- Loading and error states are handled.
- Accessibility is considered.
- Tests pass.
- No known critical issues remain.
- Documentation is updated.

## 19. Development Reporting

After every phase, report:

- Phase name.
- Work completed.
- Files created or modified.
- Dependencies added.
- Tests executed.
- Test results.
- Build status.
- Known issues.
- Remaining work.
- Documentation updates.

Update CHANGELOG.md after every meaningful implementation milestone.

Never mark an incomplete phase as completed.

---

**Implementation policy:** Follow phases sequentially. A phase must meet its exit criteria before the next dependent phase is considered complete.

---

## 20. Phase 00 — Repository & Environment Audit

- **Audit Date:** 2026-12-13
- **Auditor Role:** Senior Software Architect, Repository Auditor, DevOps Engineer & Application Security Engineer
- **Repository:** `https://github.com/arry043/ARRRY`
- **Audited Ref:** `main` (`26dfbfc8ab02fa186214303c35fd2bb943b862b8` baseline)
- **Audit Scope:** Combined remote repository metadata inspection and local read-only repository/environment audit (no application code or dependencies installed)

### 20.1 Repository & Git Findings (Verified Facts)

- **Repository URL:** `https://github.com/arry043/ARRRY.git` (public and accessible)
- **Local Path:** `/Users/arry03/Desktop/ARRRY/ARRRY`
- **Current Branch:** `main` (only remote branch; tracking `origin/main`)
- **Initial Baseline Commit:** `26dfbfc` (`26dfbfc8ab02fa186214303c35fd2bb943b862b8`)
- **Tracked Files (4 total):**
  - `docs/CHANGELOG.md`
  - `docs/DESIGN.md`
  - `docs/IMPLEMENTATION.md`
  - `docs/REQUIREMENT.md`
- **Preservation Decisions:** All four existing documentation files in `docs/` are authoritative baseline documents and must be preserved. `docs/REQUIREMENT.md` and `docs/DESIGN.md` were not modified.
- **Missing Project Essentials:** `.gitignore`, `README.md`, `.env.example`, `package.json`, `tsconfig.json`, CI/CD workflows (`.github/workflows/`), `public/`, `src/`, and `tests/`.

### 20.2 Existing Documentation & Design Specification Findings

| File | Finding |
|---|---|
| `docs/REQUIREMENT.md` | Defines brand, ten service categories, sitemap, interactions and acceptance criteria. |
| `docs/IMPLEMENTATION.md` | Defines sequential implementation phases and quality standards. |
| `docs/CHANGELOG.md` | Contains the initial unreleased documentation baseline. |
| `docs/DESIGN.md` | Contains ARRRY's brand color override and design-preservation rules. |

Both `docs/DESIGN.md` and the external Stripe-inspired reference (`https://designmd.me/s/stripe-ak0tk`, HTTP 200 OK) were inspected:

- **Brand Color Authority (`docs/DESIGN.md`):**
  - Primary: `#007862`, Primary Hover: `#006653`, Primary Light: `#E5F3EF`, Primary Subtle: `#F0F8F5`
  - Charcoal: `#2C313B`, Charcoal Deep: `#1C222B`
  - White: `#FFFFFF`, Soft White: `#F5F7F7`, Slate: `#5E6873`, Muted: `#87919A`, Border: `#E5E9E8`
  - Footer override: Dark Charcoal (`#2C313B` or `#1C222B`) with `#FFFFFF` primary text, `#C3CBCB` secondary text, `#43B69B` links.
  - Strictly excludes Stripe's purple (`#533AFD`) and decorative orange/pink/blue/lime palette.
- **Preserved Layout & Typography System (`designmd.me/s/stripe-ak0tk`):**
  - **Font Family:** `sohne-var, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif` (weights `300` default, `400` emphasis).
  - **Type Scale:** Display XL `56px` (1.03 / -1.4px), Display MD `48px` (1.15 / -0.96px), Heading MD `32px` (1.1 / -0.64px), Body XL `26px`, Body LG `22px`, Body MD `18px`, Body SM `16px` (1.4), Nav/Button LG `14px`, Caption `12px`.
  - **Spacing:** 8px base (`4px` multiples: `4, 8, 12, 16, 20, 24, 28, 32, 36, 40`).
  - **Grid & Container:** Max width `1248px` at `1280px+`; 7-column desktop grid, 8-column mobile grid collapsing to 1 column below `768px`; breakpoints at `375px`, `768px`, `1024px`, `1280px`, `1440px`.
  - **Border Radii:** `0px` (inputs, modals, badges), `4px` (buttons, icon buttons), `5px` (decorative), `6px` (cards), `8px` (large feature cards/overlays).
  - **Elevation & Layering:** Flat, color-blocking hierarchy without box-shadows; 3-tier z-index (`1` base, `2` elevated, `3` maximum).
  - **Touch Targets:** Minimum `40px` height (`48px` recommended on mobile).

### 20.3 Logo & Asset Findings (Verified Facts)

- **Logo / Brand Mark:** Unavailable (no SVG, PNG, or brand mark files exist in the repository).
- **Favicon / Open Graph Images:** Unavailable.
- **Fonts / Icons / Media / Motion Assets:** None present in the repository.
- Add the approved logo and any required brand assets before the design implementation phase. Suggested future asset location (conventions, not existing files):

```text
public/
└── assets/
    ├── brand/
    │   ├── arrry-logo.svg
    │   └── arrry-logo-mark.svg
    └── motion/
```

### 20.4 Framework, Dependency & Runtime Findings (Verified Facts)

- **Current Framework:** None detected (documentation-only repository; no application code or framework configuration exists).
- **Package Manifests / Lockfiles:** None (`package.json`, `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock` are absent).
- **Existing Scripts:** None (no build, lint, type-check, or test scripts).
- **Local Runtime Environment:**
  - Node.js: `v22.23.3`
  - npm: `10.9.9`
  - pnpm: Not installed
  - yarn: Not installed
  - Git: `2.55.0`

### 20.5 Environment & Security Review

- **Existing Environment Files:** None (`.env`, `.env.local`, `.env.example`, `.env.development`, `.env.production` do not exist).
- **Committed Secrets:** None detected in tracked files.
- **Planned Variable Categories (Recommendation for Phase 02+):**
  - `Application`: `NEXT_PUBLIC_SITE_URL` (required for canonical URLs/sitemap/OG)
  - `Email`: `RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL` (required when contact form is implemented; server-only)
  - `Spam Protection`: `TURNSTILE_SITE_KEY` (public), `TURNSTILE_SECRET_KEY` (server-only, optional until Phase 09)
  - `Analytics`: Privacy-first analytics ID if enabled (optional)
- **Missing Baseline Controls & Risks:**
  1. **Medium — Missing `.gitignore`:** Without `.gitignore`, future `.env.local`, `.env`, and `node_modules/` risk accidental commit. *Remediation:* Create `.gitignore` in Phase 01/02 before installing dependencies or adding env files.
  2. **Low — Unprotected Default Branch:** `main` is reported unprotected on GitHub. *Remediation:* Enable branch protection and require CI checks before production development accelerates.
  3. **Informational — Missing `.env.example` & Env Validation:** Maintain a sanitized `.env.example` with variable names and descriptions only, never real values.
  4. **Informational — Unassessed Runtime Controls:** Security headers (CSP, HSTS, X-Frame-Options), server-side form validation, rate limiting, and dependency vulnerability scanning cannot be assessed until application code exists.

### 20.6 Recommended Technology Stack (Recommendation)

The following is a proposal for approval, not an installed or verified stack:

| Area | Recommendation | Reason |
|---|---|---|
| Framework | Next.js (App Router) + React | SEO-friendly SSR/SSG across all 10 service routes, API route handlers, and optimized image/font loading |
| Language | TypeScript | Type safety and maintainability |
| Styling | Tailwind CSS, aligned to `DESIGN.md` & `designmd.me` | Efficient responsive implementation of exact spacing, breakpoint, radius, and ARRRY color tokens |
| UI Motion | Motion (`motion`) | Essential for interactive UI transitions, layout animations, and `prefers-reduced-motion` support |
| Scroll Storytelling | GSAP (`gsap`), only where needed | Optional/targeted for complex scroll-driven sequences if Motion alone is insufficient |
| Interactive Animation | Rive / Lottie, selectively | Only if specific `.riv` or `.json` assets are provided; avoid installing both unnecessarily |
| Icons & Validation | Lucide React (`lucide-react`) + Zod | Lightweight SVG icons and shared client/server schema validation for inquiry forms |
| Forms & Email (Phase 09) | Next.js Route Handlers + Resend + Cloudflare Turnstile | Secure server-side delivery and spam protection without premature database/CMS infrastructure |
| Database / CMS | Defer until persistence needs are finalized | No database requirement is justified for initial launch |
| Testing & Quality | ESLint, Prettier, `tsc --noEmit`, Vitest, Playwright | Unit, component, and end-to-end verification |
| Hosting & CI | Vercel + GitHub Actions | Native Next.js hosting with automated lint, typecheck, test, and build checks |

- **Avoid for Core UI:** Do not install Remotion (intended for rendered video, not interactive web UI) or Three.js / React Three Fiber unless a concrete 3D scene is approved. Start with the smallest set of animation libraries that delivers the approved experience.

### 20.7 Proposed Initial Folder Structure (Recommendation — Do Not Create in Phase 00)

This is a proposed target structure, not the current repository state. Do not create empty directories merely to match this diagram.

```text
ARRRY/
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   ├── CHANGELOG.md
│   ├── DESIGN.md
│   ├── IMPLEMENTATION.md
│   └── REQUIREMENT.md
├── public/
│   └── assets/
│       ├── brand/          # ARRRY logo variants, favicon, OG image
│       ├── images/         # Portfolio & case study media
│       └── motion/         # Optional Lottie/Rive assets if needed
├── src/
│   ├── app/                # Next.js App Router pages & API route handlers
│   ├── components/
│   │   ├── layout/         # Header, mobile nav, footer, containers
│   │   ├── sections/       # Homepage & shared page sections
│   │   ├── services/       # Service page templates & subservice modules
│   │   ├── interactive/    # AI, Dashboard, Mobile, Automation, API demos
│   │   └── ui/             # Design-system primitives (Button, Card, Input, Badge)
│   ├── content/            # Typed static content (services, process, FAQ, portfolio)
│   ├── config/             # Site metadata, navigation, brand tokens
│   ├── lib/                # Validation schemas, email client, utilities
│   ├── hooks/              # Custom React hooks (reduced-motion, media queries)
│   └── styles/             # Global CSS & CSS custom properties
├── tests/
│   ├── unit/
│   └── e2e/
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

### 20.8 Environment Setup Instructions (For Phase 01/02 Approval)

- **Prerequisites:** Node.js `v22.x` LTS (verified `v22.23.3`), npm `10.x` (verified `10.9.9`), Git `2.x`.
- **Setup Policy:**
  1. Create `.gitignore` and commit the selected package manager's lockfile once scaffolded.
  2. Maintain a sanitized `.env.example` with variable names and descriptions, never real values; copy to `.env.local` for local development.
  3. Document development, lint, type-check, test, and build commands in the root `README.md`.
- **Initialization Commands (after Phase 00 approval):**
  ```bash
  # 1. Copy environment template for local dev
  cp .env.example .env.local

  # 2. Install dependencies (once package.json is created in Phase 01/02)
  npm install

  # 3. Development server
  npm run dev

  # 4. Verification commands
  npm run lint
  npx tsc --noEmit
  npm test
  npm run build
  ```

### 20.9 Risks, Dependencies & Audit Limitations

| Item | Risk / Dependency | Required Action |
|---|---|---|
| ARRRY logo & brand assets | No logo, favicon, or OG assets found in the repository (Blocker for Phase 01/03) | Supply approved logo files (light/dark SVG), favicon, and OG assets |
| Commercial font licensing (`Sohne`) | `designmd.me/s/stripe-ak0tk` specifies `sohne-var` (Klim Type Foundry) | Confirm whether a Sohne license/woff2 will be provided or use an open-source fallback (`Inter` / `Plus Jakarta Sans` at weights 300/400) |
| Real portfolio & testimonials | `REQUIREMENT.md` prohibits fabricated metrics, client logos, or testimonials | Supply real approved project data before Phase 07 |
| Design spec `<input>` gap | `designmd.me/s/stripe-ak0tk` notes exact `<input>` styling was partially inferred | Finalize input states (focus, error, disabled) in Phase 01 using `DESIGN.md` tokens (`#E5E9E8` border, `#007862` focus ring) |
| Technology approval | No stack has been installed or approved yet | Confirm proposed stack before Phase 02 |
| Backend & database | No database requirement is proven for initial launch | Decide after contact/CMS workflow design |
| Motion asset production | Custom motion visuals may require design and production time | Define a motion inventory and prioritize hero/service visuals |
| Branch protection | `main` is reported unprotected on GitHub | Configure branch protection rules and required CI checks |

### 20.10 Phase 00 Outcome

- **Remote & local repository audit:** Completed (`origin/main` and local `main` verified)
- **Existing code preservation review:** Completed (no application code found; `docs/` preserved)
- **Documentation & design spec review:** Completed (`docs/*.md` and `https://designmd.me/s/stripe-ak0tk` inspected)
- **Framework and dependencies identification:** Completed (none present; local Node `v22.23.3` / npm `10.9.9` verified)
- **Logo asset identification:** Completed (no assets found in repository; flagged as blocker for Phase 01/03)
- **Environment & security review:** Completed (no committed secrets; `.gitignore` and `.env.example` needed before Phase 01/02)
- **Technology stack, folder structure & setup instructions:** Proposed, awaiting approval

**Phase 00 status: COMPLETED — awaiting review and approval before starting Phase 01 (visual implementation) and Phase 02 (application scaffolding).**


---

## 21. Phase 01 — Brand & Design System Implementation (2026-12-13)

- **Implementation Status:** COMPLETE — Implemented and verified via TypeScript, ESLint, Next.js production build, and live headless Chrome DevTools Protocol (CDP) multi-viewport browser testing.
- **Framework & Dependencies Installed:**
  - `next` (`^15.3.3`, resolved `15.5.29`), `react` (`^19.1.0`), `react-dom` (`^19.1.0`) — App Router foundation and `next/font/google` / `next/image`.
  - `tailwindcss` (`^4.1.7`), `@tailwindcss/postcss` (`^4.1.7`), `clsx` (`^2.1.1`), `tailwind-merge` (`^3.3.0`) — Token-aligned styling and class composition.
  - `motion` (`^12.12.1`) — Hardware-accelerated UI transitions with `<MotionConfig reducedMotion="user">`.
  - `lucide-react` (`^0.511.0`) — Crisp SVG icon system.
  - `typescript` (`^5.8.3`), `eslint` (`^9.26.0`), `eslint-config-next` (`^15.3.3`), `@eslint/eslintrc` (`^3.3.1`), `@types/node`, `@types/react`, `@types/react-dom`.
- **Implemented Files:**
  - Config & Setup: `.gitignore`, `.env.example`, `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`.
  - Brand Assets: `public/assets/brand/arrry-logo.png`, `public/assets/brand/arrry-mark.png`, `src/app/icon.png`.
  - Tokens & Styles: `src/styles/tokens.css`, `src/app/globals.css`, `src/config/tokens.ts`, `src/config/brand.ts`, `src/lib/utils.ts`, `src/lib/motion.ts`.
  - Layout & Shared: `src/components/shared/Logo.tsx`, `src/components/shared/MotionPrimitives.tsx`, `src/components/layout/Container.tsx`, `src/components/layout/Section.tsx`, `src/components/layout/Grid.tsx`, `src/components/layout/Navigation.tsx`.
  - UI Primitives (`src/components/ui/`): `Button.tsx`, `Card.tsx`, `Badge.tsx`, `Divider.tsx`, `IconWrapper.tsx`, `Tooltip.tsx`, `Spinner.tsx`, `Skeleton.tsx`, `FormField.tsx`, `Input.tsx`, `Textarea.tsx`, `Select.tsx`, `Checkbox.tsx`, `RadioGroup.tsx`, `index.ts`.
  - App Entry & Phase 01 Showcase: `src/app/layout.tsx`, `src/app/page.tsx`.
- **Verification Results:**
  - `npm run typecheck` (`tsc --noEmit`): Passed (0 errors).
  - `npm run lint` (`eslint .`): Passed (0 errors, 0 warnings).
  - `npm run build` (`next build`): Passed (static routes `/`, `/_not-found`, `/icon.png` built cleanly).
  - `git diff --check`: Passed (0 whitespace issues).
  - Live Browser Verification (Headless Google Chrome via CDP on `http://localhost:3000`):
    - Tested viewports: `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`, `1920px`.
    - Horizontal overflow: `0` across all 7 viewports (`scrollWidth === innerWidth`).
    - Images/Logos: `brokenImgs: 0`; all 4 logo/mark instances loaded with 1:1 aspect ratio.
    - Console errors & failed requests: `0` console errors, `0` failed network requests.
    - Interactive checks: Desktop `Foundations` dropdown opened cleanly, `RadioGroup` state updated on click, mobile (`375px`) hamburger menu opened mobile navigation drawer cleanly, and `prefers-reduced-motion: reduce` media query matched.
    - Visual inspection caught and fixed: `StaggerGroup` color-palette visibility on initial load (`trigger="mount"` added to `MotionPrimitives.tsx`) and `Spinner` contrast on dark cards (`surface="dark"` added to `Spinner.tsx`).
- **Remaining Limitations:**
  - `sohne-var` commercial font files are not in the repository; `Plus Jakarta Sans` + `Inter` are configured as the open-source fallback stack.


---

## 22. Phase 02 — Architecture & Application Foundation (2026-12-13)

- **Implementation Status:** COMPLETE — Audited, architected, implemented, tested, and build-verified. See [ARCHITECTURE.md](./ARCHITECTURE.md) for the complete technical specification.
- **Key Decisions:**
  - **Frontend:** Retained Next.js 15 App Router, React 19, TypeScript (strict), Tailwind CSS v4, Motion, and Lucide React.
  - **Backend & Database:** No separate backend and no database required for launch; Next.js Server Components + Route Handlers (Phase 09) and typed local content (`src/config/`) suffice.
  - **Email & Analytics:** Server-only email abstraction (`src/lib/server/email.ts`) awaiting Phase 09 `RESEND_API_KEY`; analytics deferred (`analyticsEnabled: false`).
  - **Hosting:** Vercel recommended (no deployment executed in Phase 02).
- **Dependencies Added:**
  - `zod` (runtime environment & shared schema validation)
  - `vitest` (dev dependency for TypeScript unit tests)
- **Files Created / Updated:**
  - Security & Config: `next.config.ts`, `.env.example`, `src/lib/env.ts`, `src/config/site.ts`, `src/config/services.ts`, `src/config/navigation.ts`.
  - Error Handling, Logging, SEO & Server Boundaries: `src/lib/errors.ts`, `src/lib/logger.ts`, `src/lib/api-response.ts`, `src/lib/metadata.ts`, `src/lib/server/email.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/not-found.tsx`, `src/app/loading.tsx`, `src/app/error.tsx`, `src/app/global-error.tsx`, `src/components/ui/StatePanel.tsx`, `src/components/shared/PageScaffold.tsx`.
  - Routes: `/services`, `/services/[slug]` (10 static service routes), `/work`, `/work/[slug]`, `/about`, `/process`, `/contact`, `/blog`, `/blog/[slug]`, `/privacy-policy`, `/terms-and-conditions`.
  - Testing & CI: `vitest.config.ts`, `tests/unit/*.test.ts`, `.github/workflows/ci.yml`.
  - Documentation: `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION.md`, `docs/CHANGELOG.md`.
- **Verification Results:**
  - `npm run typecheck`: Passed (0 errors).
  - `npm run lint`: Passed (0 errors, 0 warnings).
  - `npm test`: Passed (4 test files, 12 tests).
  - `npm run build`: Passed (22 routes generated including all 10 `/services/[slug]` pages, `/sitemap.xml`, `/robots.txt`).
  - `git diff --check`: Passed.


---

## 23. Phase 03 — Global Layout & Navigation Implementation (2026-12-13)

- **Implementation Status:** COMPLETE — Implemented across all public routes and verified via TypeScript, ESLint, Vitest unit tests, Next.js production build, and live headless Chrome CDP multi-viewport testing.
- **Global Layout Shell (`src/app/layout.tsx`):**
  - Renders `<Header />`, `{children}`, and `<Footer />` inside `<MotionProvider>` across all routes, including `not-found.tsx` and `error.tsx`.
  - Removed duplicate per-page `<Navigation>` wrappers from `src/app/page.tsx` and `src/components/shared/PageScaffold.tsx`.
- **Header & Desktop Navigation (`src/components/layout/Header.tsx`, `src/components/layout/ServicesMegaMenu.tsx`):**
  - Sticky `h-16` (`64px`) header with `backdrop-blur-md` and `scroll-padding-top: 5rem` in `src/app/globals.css` so anchor links are never hidden under the header.
  - Left: Clickable official ARRRY `Logo` linking to `/`.
  - Center (`lg+`): `Services` (mega menu trigger), `Work`, `About`, `Process`, `Blog` from `src/config/navigation.ts`.
  - Right (`lg+`): Primary CTA **"Let's Talk"** (`/contact`) using `ButtonLink`.
  - Services Mega Menu displays all 10 categories from `src/config/services.ts` with Lucide icons, `Core` badge on `AI & Machine Learning`, **"Explore Services →"** (`/services`), and **"Let's Talk →"** (`/contact`), supporting click, hover, Escape, outside-click, and route-change close.
- **Active Route States (`src/lib/navigation.ts`):**
  - `isRouteActive(pathname, href)` uses segment-boundary matching (`pathname === href || pathname.startsWith(`${href}/`)`) so `/workshop` does not activate `/work`, while nested routes like `/services/ai-machine-learning` activate `Services`.
- **Mobile Navigation (`src/components/layout/MobileNavigation.tsx`):**
  - Renders backdrop and `role="dialog" aria-modal="true"` drawer via `createPortal(..., document.body)` so `Header`'s `backdrop-filter` does not clip `position: fixed`.
  - Includes expandable **Services** accordion with all 10 service links, primary links, **"Let's Talk"** CTA, background scroll locking (`body.style.overflow = 'hidden'`), Escape key close, focus restoration to the hamburger trigger, and auto-close on `pathname` change.
- **Footer (`src/components/layout/Footer.tsx`):**
  - Server-rendered `#1C222B` deep charcoal footer with official ARRRY `Logo` (`surface="dark"`, `priority`), tagline, Company / Services (all 10) / Explore columns, dynamic copyright year, and `Privacy Policy` / `Terms & Conditions` links. Social links omitted until real URLs are configured.
- **Verification Results:**
  - `npm run typecheck`: Passed (0 errors).
  - `npm run lint`: Passed (0 errors, 0 warnings).
  - `npm test`: Passed (5 files, 14 tests).
  - `npm run build`: Passed (25/25 static pages).
  - `git diff --check`: Passed.
  - Live Browser Verification (Headless Chrome via CDP on `http://localhost:3000`):
    - Viewports `320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`: `0` horizontal overflow, `0` broken images (`brokenImgs: 0`), `headerHeight: 65px` (`64px` + `1px` border).
    - All 19 primary/service/legal routes returned HTTP `200` with `<header>`, `<main>`, and `<footer>`; unknown route returned HTTP `404` with `<header>` and `<footer>`.
    - Desktop mega menu (10 service links, Escape, outside click), active route highlight on `/services/ai-machine-learning`, mobile drawer + accordion (10 service links) + scroll lock + Escape focus restoration, and `prefers-reduced-motion: reduce` all verified with `0` console errors and `0` failed network requests.


---

## 24. Phase 04 — Homepage Development (2026-12-13)

- **Implementation Status:** COMPLETE — Full homepage implemented on `/` as a Server Component (`src/app/page.tsx`) composing 11 modular sections with isolated client islands, verified via TypeScript, ESLint, Vitest, Next.js production build, and live headless Chrome CDP multi-viewport testing.
- **Implemented Sections & Components (`src/components/home/` & `src/content/home.ts`):**
  1. **Hero (`HomeHero.tsx` + `HeroVisual.tsx`):** Two-column layout featuring `ARRRY — Software Development Studio`, `Your Idea, Our Code.`, supporting positioning, primary CTA (`Start Your Project →` `/contact`), secondary CTA (`Explore Services` `/services`), and an interactive orbital transformation visual (`Idea → Design → Code → Product → Impact`) with `prefers-reduced-motion` support.
  2. **Trust Indicators (`TrustIndicators.tsx`):** Factual 5-item capability strip (`End-to-End Development`, `Design to Deployment`, `AI-Ready Engineering`, `Web & Mobile Solutions`, `Ongoing Technical Support`) with zero fabricated metrics or client logos.
  3. **Services Overview (`ServicesOverview.tsx`):** Asymmetric editorial grid sourced from `src/config/services.ts`, highlighting `AI & Machine Learning` as the Core Service alongside all 9 supporting disciplines and `Explore All Services →` (`/services`).
  4. **Interactive Service Showcase (`InteractiveServiceShowcase.tsx`):** Accessible 5-tab interactive prototype (`AI Solutions`, `Web Experiences`, `Mobile Applications`, `Business Automation`, `Custom Software`), each clearly labeled `Illustrative Interactive Preview` with working inner controls (prompt selector, view toggle, mobile screen switcher, workflow step runner, queue filter).
  5. **Featured Work (`FeaturedWork.tsx`):** Honest portfolio curation and NDA-readiness presentation linking to `/work` and `/contact` without inventing client names, fake slugs, or fabricated outcomes.
  6. **Why ARRRY (`WhyArrry.tsx`):** 4 numbered engineering partnership pillars (`Business-First Thinking`, `End-to-End Delivery`, `Modern Engineering`, `Long-Term Partnership`).
  7. **Technology Capabilities (`TechnologyCapabilities.tsx`):** 6 structured ecosystem groups (`Frontend`, `Backend & APIs`, `Mobile`, `AI & Machine Learning`, `Data & Storage`, `Cloud & DevOps`).
  8. **Development Process (`DevelopmentProcess.tsx`):** 7-step connected timeline (`01 Discover` through `07 Support`) adapting from horizontal desktop to vertical mobile, linking to `/process`.
  9. **Testimonials:** Intentionally omitted because no verified client testimonials exist in the repository (`REQUIREMENT.md` policy).
  10. **FAQ (`HomeFAQ.tsx`):** Accessible 10-question accordion with `aria-expanded` and `aria-controls`.
  11. **Final CTA (`FinalCTA.tsx`):** Deep charcoal (`#1C222B`) closing band with subtle radial teal glow, `Have an Idea? Let's Build It.`, and links to `/contact` and `/services`, flowing cleanly into the existing global `Footer`.
- **Responsive & Accessibility Fixes Applied During Verification:**
  - Updated `Button.tsx` and `ButtonLink.tsx` so `variant="link"` wraps cleanly (`whitespace-normal text-left`) on narrow screens instead of causing `320px` overflow.
  - Tuned `HeroVisual.tsx` 5-stage button bar (`gap-1`, `px-1`, `text-[10px] sm:text-[11px]`, `min-w-0`) so `320px` renders with zero horizontal overflow.
- **Verification Results:**
  - `npm run typecheck`: Passed (0 errors).
  - `npm run lint`: Passed (0 errors, 0 warnings).
  - `npm test`: Passed (6 test files, 17 tests including `tests/unit/home-content.test.ts`).
  - `npm run build`: Passed (25/25 static pages).
  - `git diff --check`: Passed.
  - Live Browser Verification (Headless Chrome via CDP on isolated production server):
    - Viewports `320px`, `360px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`: `0` horizontal overflow (`scrollWidth === innerWidth`), `0` broken images, `1` semantic `<h1>` (`Your Idea, Our Code.`), `0` console errors, `0` failed requests.
    - Verified interactive controls (`HeroVisual` stage buttons, all 5 `InteractiveServiceShowcase` tabs + inner prototype controls, `HomeFAQ` accordion toggling, `prefers-reduced-motion: reduce`, and all CTA links).
    - Inspected desktop and mobile screenshots across Hero, Showcase, FAQ, Lower Sections, and Full Page.


---

## 25. Phase 05 — Services Architecture Implementation (2026-12-13)

- **Implementation Status:** COMPLETE — Implemented `/services` overview and all ten statically pre-rendered `/services/[slug]` pages using a shared, reusable architecture with unique service-specific content, interactive visuals, SEO metadata, JSON-LD `Service` structured data, unit tests, and live headless Chrome CDP verification.
- **Canonical Configuration & Content Separation:**
  - `src/config/services.ts`: Single canonical source of truth for all 10 service slugs, IDs (`01`–`10`), titles, `shortName` labels, `shortDescription`, `cluster`, `isCore` (`ai-machine-learning`), `relatedSlugs`, `seoTitle`, and `seoDescription`, plus `ServiceSlug`, `isServiceSlug`, `getServiceBySlug`, `getServiceRoute`, and `getRelatedServices`.
  - `src/content/services.ts`: Strongly typed `Record<ServiceSlug, ServiceDetailContent>` enforcing compile-time coverage for all 10 slugs without duplicating slugs or titles, plus `servicesOverviewContent`, `getServicePageData`, `getAllServicePages`, `getServiceMetadata`, and `getServiceStructuredData`.
- **Services Overview (`/services`, `src/app/services/page.tsx`):**
  - **Hero (`ServicesOverviewHero.tsx` + `ServicesEcosystemVisual.tsx`):** `WHAT WE BUILD` eyebrow, `Technology Services That Move Ideas Forward.` H1, `/contact` and `#service-categories` CTAs, and an interactive 4-pillar ecosystem visual.
  - **Directory (`ServicesCatalogSection.tsx` + `ServiceCard.tsx`):** Highlights `01 AI & Machine Learning` in a dark-charcoal spotlight alongside three structured capability clusters covering the remaining 9 services.
  - **Lifecycle (`ServicesLifecycleSection.tsx`):** 7-stage strip (`Idea → Planning → Design → Development → Testing → Deployment → Maintenance`).
  - **Decision Guide (`ServicesChooserSection.tsx`):** Interactive cluster-filtered guide matching 10 business needs to their matching service pages.
  - **Process Preview & CTA (`ServicesProcessPreview.tsx` + `ServiceCTA.tsx`):** Links to `/process`, `/contact`, and `/work`.
- **Shared Service Detail Architecture (`src/app/services/[slug]/page.tsx` + `ServiceDetailTemplate.tsx`):**
  - Uses `generateStaticParams()` and `dynamicParams = false` across all 10 approved slugs; unknown slugs return HTTP `404`.
  - Modular section components in `src/components/services/`: `ServiceBreadcrumbs`, `ServiceHero`, `ServiceVisual` (`ServiceVisualsPrimary.tsx` + `ServiceVisualsSecondary.tsx` providing 10 distinct interactive SVG/CSS visuals), `ServiceIntroduction`, `ServiceSubservices` (3 layout variants: `spotlight`, `grid`, `numbered`), `ServiceCapabilities` (technical capabilities vs deliverables), `ServiceTechnologies` (verified stack per service), `ServiceUseCases` (clearly labeled illustrative scenarios), `ServiceRelatedWork` (verified-only portfolio treatment linking to `/work` and `/contact?service=<slug>` without fake projects), `ServiceProcess` (service-specific 6-step delivery approach), `ServiceFAQ` (accessible accordion), `ServiceRelatedServices`, and `ServiceCTA`.
- **SEO & Accessibility:**
  - Unique `title`, `description`, canonical URL, and Open Graph metadata generated via `createPageMetadata()` plus minimal verified JSON-LD `Service` structured data.
  - Verified one `<h1>` per page (`56px` desktop Display XL), semantic `<nav aria-label="Breadcrumb">`, `aria-expanded`/`aria-controls` on FAQ accordions, `aria-pressed` on interactive visual controls, and `prefers-reduced-motion: reduce` support.
- **Intentionally Omitted Content:**
  - Specific client portfolio cards, project metrics, testimonials, fixed pricing, guaranteed timelines, and 24/7 SLA claims remain omitted until verified client case studies are added in Phase 07 and inquiry backend handling is added in Phase 09.
- **Verification Results:**
  - `npm run typecheck`: Passed (0 errors).
  - `npm run lint`: Passed (0 errors, 0 warnings).
  - `npm test`: Passed (6 test files, 23 tests including expanded `tests/unit/services.test.ts`).
  - `npm run build`: Passed (25/25 static pages including all 10 SSG `/services/[slug]` routes).
  - `git diff --check`: Passed.
  - Live Browser Verification (Headless Chrome CDP on `http://localhost:3005`):
    - `/services` checked across `320px`, `375px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`: 0 horizontal overflow, 0 broken images, all 10 service links verified, interactive ecosystem & chooser filter controls verified.
    - All 10 `/services/[slug]` pages verified at `1440px` and `375px` (plus `768px` & `1024px` on `ai-machine-learning` and `web-development`): 0 overflow, 0 broken images, 0 console/hydration/network errors, `h1FontSize: 56px`, breadcrumbs, JSON-LD `Service`, related services, FAQ accordion toggling, `/contact?service=<slug>` CTA navigation, `prefers-reduced-motion: reduce`, and invalid slug HTTP `404` verified.
    - Visual inspection caught and fixed a `tailwind-merge` (`cn()`) utility conflict in `ServiceHero.tsx` that had stripped `text-display-xl` and `text-body-lg`.


---

## 26. Phase 06 — Motion Graphics & Interaction System (2026-12-13)

- **Implementation Status:** COMPLETE — Centralized motion architecture, five modular interactive product demonstrations, homepage motion enhancements, dynamic code-splitting, unit tests, and headless Chrome CDP performance/responsive verification completed.
- **Technology Selection:**
  - Retained existing `motion` (`12.43.0`) + CSS transitions + SVG.
  - **Intentionally Not Installed:** GSAP, Rive, Lottie, Remotion, and Three.js were omitted because `motion` + CSS + SVG cover all UI, layout, state-driven, and reduced-motion requirements without adding runtime bundle overhead or unused asset pipelines.
- **Centralized Motion Architecture:**
  - `src/lib/motion/`: `transitions.ts`, `variants.ts`, `presets.ts`, `accessibility.ts` (`resolveTransition`, `resolveVariants`, `reducedMotionConfig`), and `index.ts` (replaced flat `src/lib/motion.ts`).
  - `src/components/motion/`: `MotionProvider`, `FadeIn`, `Reveal`, `StaggerGroup`/`StaggerItem`, `ScaleIn`, `SlideIn`, and `index.ts` (re-exported via `src/components/shared/MotionPrimitives.tsx` for backward compatibility).
- **Interactive Service Demonstrations (`src/components/demos/`):**
  - Shared primitives (`DemoPrimitives.tsx`): `DemoContainer`, `DemoToolbar`, `DemoStatus` (`aria-live="polite"`), `DemoCodeBlock`, `DemoChart`, `DemoDeviceFrame`.
  - **AI Demo (`AiDemo/`):** Text input, 3 suggested prompts, simulated 4-stage pipeline (`User Input → Context Retrieval → Guarded Reasoning → Response Generation`), deterministic local responses, and reset.
  - **Dashboard Demo (`DashboardDemo/`):** Responsive sidebar/mobile-tabs (`Overview`, `Operations`, `Releases`), `7d`/`30d` timeframe filters, sample metrics, interactive `DemoChart`, and queue items.
  - **Mobile App Demo (`MobileAppDemo/`):** Responsive `DemoDeviceFrame` with switchable `Overview`, `Booking` (time-slot confirmation), and `Alerts` (dismiss/restore) screens.
  - **Automation Demo (`AutomationDemo/`):** 4-node workflow (`Trigger Event → Validate Condition → Execute Action → Record Result`), animated progress bar, failure-simulation toggle at Node 02, and retry/reset.
  - **API Demo (`ApiDemo/`):** Deterministic local visualizer for `GET /api/v1/products`, `POST /api/v1/orders`, and `GET /api/v1/users` with simulated loading, status badges, and illustrative sample latency.
- **Homepage & Code-Splitting Enhancements:**
  - `ServiceVisual.tsx` and `InteractiveServiceShowcase.tsx` use `next/dynamic` so heavy demo chunks load only for the active service or selected showcase tab.
  - `HomeHero.tsx`, `HeroVisual.tsx`, `WhyArrry.tsx`, `TechnologyCapabilities.tsx`, and `DevelopmentProcess.tsx` enhanced with centralized `FadeIn`, `ScaleIn`, `StaggerGroup`, and `AnimatePresence` transitions.
- **Bundle-Size & Performance Measurements:**
  - `/services/[slug]` First Load JS reduced from `165 kB` (Phase 05) to `119 kB` (Phase 06) via per-slug `next/dynamic` splitting (`/` `175 kB` First Load JS; shared chunk `103 kB`).
  - Local headless Chrome CDP measurements against production `next start`: `/` (`FCP 104 ms`, `LCP 668 ms`, `CLS 0`), `/services/ai-machine-learning` (`FCP 64 ms`, `LCP 64 ms`, `CLS 0`), `/services/web-development` (`FCP 32 ms`, `LCP 32 ms`, `CLS 0`). (Lighthouse CLI and INP were not directly measured in this local pass.)
- **Verification Results:**
  - `npm run typecheck`, `npm run lint`, `npm test` (8 files, 30 tests), `npm run build` (25/25 routes), `git diff --check`: all passed.
  - Headless Chrome CDP: verified all 5 homepage showcase tabs, all 5 interactive demos, remaining 5 service visuals, 10 viewports (`320px`–`1920px`) with zero horizontal overflow, `prefers-reduced-motion: reduce`, and 0 console/page/network errors.


---

## 27. Phase 07 — Portfolio & Case Studies (2026-12-13)

- **Implementation Status:** COMPLETE — Implemented `/work` listing, `/work/[slug]` SSG detail routes, typed project registry, category filtering, media gallery/lightbox component, sitemap integration, and unit tests.
- **Project Schema & Publishing Rules (`src/content/projects.ts`):**
  - `ProjectRecord` supports `slug`, `title`, `subtitle`, `description`, `category`, `projectType` (`client` | `internal` | `self-initiated` | `demonstration`), `services`, `technologies`, optional `coverImage`/`gallery`, `overview`, `problem`, `solution`, `features`, optional `approach`, `outcomes`/`outcomeSummary`, optional `projectUrl`/`githubUrl`, `publicationStatus` (`published` | `unpublished`), and `seo`.
  - Only records with `publicationStatus: 'published'` are exposed in `getPublishedProjects()`, `generateStaticParams()`, and `src/app/sitemap.ts`; unpublished records return HTTP `404` on `/work/[slug]`.
  - **How to add a project:** Append a `ProjectRecord` to `projectRecords` in `src/content/projects.ts`, place any verified screenshots under `public/assets/images/work/<slug>/`, and set `publicationStatus: 'published'` only after verifying accuracy and approval (keep `publicationStatus: 'unpublished'` while incomplete or awaiting client sign-off).
- **Published Work:** Published `arrry-web-platform` explicitly labeled `Internal ARRRY Product` (zero fabricated client names, logos, metrics, or placeholder screenshots). Kept `client-portal-draft` (`publicationStatus: 'unpublished'`) excluded from all public views.
- **Verification:** `tests/unit/projects.test.ts` (4 tests) + headless Chrome CDP across `/work` and `/work/arrry-web-platform` (`320px`–`1920px`, 0 overflow, 0 errors, `404` on unpublished slug).


---

## 28. Phase 08 — About & Development Process (2026-12-13)

- **Implementation Status:** COMPLETE — Implemented `/about` and `/process` with typed content registries and interactive lifecycle visualization.
- **About (`/about`, `src/content/about.ts`, `src/components/about/AboutDeliveryVisual.tsx`):**
  - Covers Hero (`Building Technology Around Your Vision.`), company introduction positioning ARRRY as one accountable delivery partner coordinating internal and specialist contributors, Mission & Vision, all 10 capabilities pulled from `src/config/services.ts`, 7 working principles, coordinated delivery visual, and inquiry CTA.
- **Process (`/process`, `src/content/process.ts`, `src/components/process/`):**
  - Implements all eight canonical stages in exact order (`01 Discovery`, `02 Requirement Analysis`, `03 Planning`, `04 UI/UX Design`, `05 Development`, `06 Testing & QA`, `07 Deployment`, `08 Maintenance & Support`) via `ProcessStageCard.tsx`, interactive 9-node `InteractiveProcessTimeline.tsx`, collaboration & flexible engagement sections, `ProcessFAQ.tsx`, and closing CTA.
- **Verification:** `tests/unit/about-process.test.ts` (3 tests) + headless Chrome CDP across `/about` and `/process` (`320px`–`1920px`, 0 overflow, 0 errors, interactive timeline verified).


---

## 29. Phase 09 — Contact & Lead Management (2026-12-13)

- **Implementation Status:** IMPLEMENTED & LOCALLY VERIFIED (Email delivery and Turnstile require production environment credentials).
- **Contact UI (`/contact`, `src/components/contact/ContactForm.tsx`):**
  - Required fields: Full Name, Email Address, Service Required (derived from `src/config/services.ts` + `Not Sure Yet / Need Guidance`, safely preselected via `?service=<slug>`), and Project Description (`20`–`2000` chars with counter).
  - Optional fields: Budget Range (`Not Decided Yet` default) and Expected Timeline (`Not Decided Yet` default).
  - Includes hidden honeypot field, optional Cloudflare Turnstile widget (rendered only when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is set), field-level & form-level error messages, `aria-live="polite"` status, duplicate-submit lock, and input preservation on recoverable errors. Never displays success before server confirmation.
- **Contact API (`POST /api/contact`, `src/app/api/contact/route.ts`):**
  - Enforces 16 KB payload limit, JSON parsing, Zod validation (`src/lib/contact/schema.ts`), honeypot check, sliding-window rate limiting & 60s duplicate-submission guard (`src/lib/server/rate-limit.ts`), optional Turnstile `siteverify` (`src/lib/server/turnstile.ts`), HTML-escaped Resend email delivery (`src/lib/server/email.ts`), and redacted logging (`src/lib/logger.ts`).
  - Returns HTTP `503 CONFIGURATION_ERROR` when `RESEND_API_KEY` or `CONTACT_RECIPIENT_EMAIL` is missing—never simulates successful delivery.
- **Environment Variables & Production Checklist:**
  - Public: `NEXT_PUBLIC_SITE_URL`, optional `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
  - Server-only: `RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, optional `RESEND_FROM_EMAIL` (verified Resend sender domain), optional `TURNSTILE_SECRET_KEY`.
  - *Note on rate limiting:* `src/lib/server/rate-limit.ts` uses a bounded in-memory sliding window suitable for single-instance/development; for multi-region serverless production, back it with a shared store (e.g., Upstash/KV or WAF rate limiting).
- **Privacy Policy (`/privacy-policy`):** Updated to accurately disclose contact inquiry fields collected, purpose, and Resend/Turnstile processing.
- **Verification:** `tests/unit/contact.test.ts` (10 tests with mocked `fetch`) + live headless Chrome CDP on `/contact?service=ai-machine-learning` and `/privacy-policy`.


---

## 30. Phase 10 — Blog & Content Management (2026-12-16)

- **Implementation Status:** COMPLETE — Evaluated CMS options, selected Repository-Based Content Management, implemented `/blog` and `/blog/[slug]` with Zod-validated structured content, publishing-state enforcement, SEO metadata, `BlogPosting` JSON-LD, sitemap integration, and unit + browser verification.
- **CMS Architecture Decision:**
  - **Selected Approach:** Option A — Repository-Based Content Management (strongly typed TypeScript registries validated with Zod).
  - **Why:** ARRRY's team works natively in Git/GitHub, and current requirements do not justify a database, auth/RBAC system, or recurring headless CMS subscription.
  - **Database & External Services:** None required (`$0/month` additional operating cost).
  - **Admin CMS:** Not implemented; Git pull requests and CI checks serve as the editorial review and publishing workflow.
  - **Migration Path:** Content schemas (`blogArticleSchema`, `testimonialSchema`) and query helpers (`src/lib/content/blog-queries.ts`) decouple UI templates from the storage source, allowing future migration to MDX files or a headless CMS without rewriting route components.
- **Content Types & Governance:**
  - **Blog Articles (`src/content/blog.ts`, `src/lib/content/blog-schema.ts`, `src/lib/content/blog-queries.ts`):** Supports `draft`, `published`, `scheduled`, and `archived` states. Drafts, archived articles, and future-scheduled articles are excluded at the retrieval layer, omitted from `generateStaticParams()` (`dynamicParams = false`), omitted from `sitemap.xml`, and return HTTP `404`.
  - **Services (`src/config/services.ts`, `src/content/services.ts`):** Remain code-managed canonical sources of truth. To add or update a service, update `serviceCategories` in `src/config/services.ts` and the matching entry in `src/content/services.ts`, then run `npm test`.
  - **Portfolio & Case Studies (`src/content/projects.ts`):** Remain code-managed with strict `publicationStatus` (`published` | `unpublished`) filtering and zero fabricated client records.
  - **Testimonials (`src/content/testimonials.ts`, `src/lib/content/testimonial-schema.ts`):** Schema-enforced (`approved` | `pending` | `archived` with `approvalRef`). Currently `0` approved records; public testimonial sections remain omitted until verified approvals exist.
  - **Contact Inquiries:** Delivered via Phase 09 `POST /api/contact` + Resend email; no database persistence or inquiry dashboard is implemented.
- **Authoring & Publishing Workflow:**
  1. Add or edit an article in `src/content/blog.ts` using structured content blocks (`paragraph`, `heading`, `list`, `code`, `blockquote`, `table`, `image`, `callout`).
  2. Place any verified local images under `public/assets/images/blog/<slug>/` and reference them via root-relative paths.
  3. Set `status: 'draft'` while authoring or `'scheduled'` with a future ISO `publishedAt` timestamp; switch to `'published'` upon review.
  4. Run `npm run typecheck && npm run lint && npm test && npm run build` before merging.
- **Verification:** `tests/unit/blog.test.ts` (8 tests) and `tests/unit/testimonials.test.ts` (3 tests), `npm run typecheck`, `npm run lint`, `npm test` (13 files, 58 tests), `npm run build` (30/30 static routes), and headless Chrome CDP across `/blog` and `/blog/modern-web-application-architecture` (`320px`–`1920px`, 0 overflow, 0 errors, `404` on draft/scheduled/unknown slugs).


---

## 31. Phase 11 & Phase 12 — SEO, Performance, Accessibility & QA (2026-12-16)

- **Implementation Status:** COMPLETE — Full-site SEO, lab performance, WCAG 2.2 AA accessibility, responsive, security, and end-to-end QA completed. See [SEO_AUDIT.md](./SEO_AUDIT.md), [PERFORMANCE_AUDIT.md](./PERFORMANCE_AUDIT.md), [ACCESSIBILITY_AUDIT.md](./ACCESSIBILITY_AUDIT.md), and [QA_REPORT.md](./QA_REPORT.md).
- **Key Improvements Implemented:**
  - **SEO:** Replaced Phase 02 scaffold on `/terms-and-conditions`, added `Disallow: /api/` in `src/app/robots.ts`, added default Open Graph logo fallback in `src/lib/metadata.ts`, and added `Organization` + `WebSite` JSON-LD on `/`.
  - **Performance (CLS):** Eliminated initial-paint footer layout shift on `/` (`CLS: 0.2208 → 0`) by setting `min-h-[calc(100dvh-4rem)]` on `src/app/loading.tsx` and `#main-content` (`src/app/layout.tsx`) plus `min-h-[380px]` on `DemoTabSkeleton`.
  - **Accessibility (WCAG 2.2 AA):** Darkened `--color-muted` from `#87919A` to `#656F7A` (`5.05:1` on white), removed low-contrast opacity classes in `ServiceSubservices.tsx` (`opacity-75`) and `InteractiveProcessTimeline.tsx` (`opacity-80`), added a keyboard `Skip to main content` link in `src/app/layout.tsx`, and fixed the `Header.tsx` hover/click mega-menu toggle race condition.
  - **Testing & CI:** Added `@playwright/test` and `@axe-core/playwright`, implemented `tests/unit/seo-integration.test.ts`, `tests/e2e/journeys.spec.ts` (all 7 critical user journeys), and `tests/e2e/seo-a11y-responsive.spec.ts` (SEO, `axe-core` across 12 routes, 10 viewports `320px`–`1920px`, lab CLS/TTFB/FCP), and wired Playwright E2E + `axe-core` into `.github/workflows/ci.yml`.


---

## 32. Phase 13 — Deployment & Production Readiness (2026-12-16)

- **Implementation Status:** **PREPARED (BLOCKED ON EXTERNAL PRODUCTION DEPLOYMENT & CREDENTIALS)** — Production build, runtime smoke verification, environment validation, `/api/health` endpoint, Node `>=22.0.0` engine pin, and operational documentation completed locally. Live deployment, custom domain/HTTPS, production Resend delivery, Turnstile keys, and analytics await user configuration and explicit deployment approval.
- **Prepared Operational Documentation:** [DEPLOYMENT.md](./DEPLOYMENT.md), [PRODUCTION_ENVIRONMENT.md](./PRODUCTION_ENVIRONMENT.md), [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md), [MONITORING.md](./MONITORING.md), and [ROLLBACK.md](./ROLLBACK.md).
- **Code Improvements:**
  - Added `RESEND_FROM_EMAIL` to `serverEnvSchema` in `src/lib/env.ts` and wired `env.RESEND_FROM_EMAIL` in `src/lib/server/email.ts`.
  - Pinned `"engines": { "node": ">=22.0.0" }` in `package.json`.
  - Added safe, secret-free `GET /api/health` endpoint (`src/app/api/health/route.ts`) with `Cache-Control: no-store` and unit test (`tests/unit/health.test.ts`).
