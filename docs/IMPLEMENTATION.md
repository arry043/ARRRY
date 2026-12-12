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

## 20. Phase 00 — Repository & Environment Audit

**Audit date:** 2026-12-13  
**Repository:** https://github.com/arry043/ARRRY  
**Audited ref:** `main`  
**Audited commit:** `26dfbfc8ab02fa186214303c35fd2bb943b862b8`  
**Audit scope:** Remote repository contents and GitHub metadata. Local filesystem and local Git status were not accessible during this audit.

### 20.1 Repository Findings

- Repository is public and accessible.
- Default branch: `main`.
- Only one remote branch was found: `main`.
- One initial commit was found.
- The tracked tree contains only the `docs/` directory and four Markdown documents.
- No application source code, package manifest, lockfile, build configuration, test configuration, CI workflow, deployment configuration or environment template was found.
- No existing application implementation needs to be preserved based on the inspected remote tree.

### 20.2 Existing Documentation

| File | Finding |
|---|---|
| `docs/REQUIREMENT.md` | Defines brand, ten service categories, sitemap, interactions and acceptance criteria. |
| `docs/IMPLEMENTATION.md` | Defines sequential implementation phases and quality standards. |
| `docs/CHANGELOG.md` | Contains the initial unreleased documentation baseline. |
| `docs/DESIGN.md` | Contains ARRRY's brand color override and design-preservation rules. |

The repository's `docs/DESIGN.md` is a color override, not the complete Stripe-inspired design specification. The shared design reference at https://designmd.me/s/stripe-ak0tk could not be retrieved during this audit. The full design specification must be exported or supplied before visual implementation.

### 20.3 Assets

- No logo or image assets are currently tracked in the remote repository.
- The requirements refer to a supplied ARRRY logo, but it is not present in the audited tree.
- Add the approved logo and any required brand assets before the design implementation phase.

Suggested future asset location:

```text
public/
└── assets/
    ├── brand/
    │   ├── arrry-logo.svg
    │   └── arrry-logo-mark.svg
    └── motion/
```

Use the actual supplied filenames and formats when available; the names above are conventions, not claims about existing files.

### 20.4 Framework & Dependencies

- Existing framework: None detected.
- Existing runtime: Not configured.
- Existing dependencies: None detected.
- Package manager: Not selected.
- Existing lockfile: None detected.
- Existing build, lint, type-check and test scripts: None detected.

### 20.5 Environment & Security Review

- No `.env`, `.env.example`, environment schema or application configuration was found in the tracked tree.
- No application secrets or exposed credentials were observed in the inspected files.
- No application code exists yet to assess for injection, authentication, authorization, dependency or API vulnerabilities.
- This is a repository-level baseline review, not a complete security certification.
- The default branch is currently reported as unprotected. Consider enabling branch protection and requiring CI checks before production development accelerates.
- Keep secrets out of Git. Add a safe `.env.example` only after actual environment variables are defined.

### 20.6 Local Git Status Limitation

GitHub's remote branch and commit metadata were inspected. The local clone's `git status`, untracked files, ignored files, local branches, remotes and uncommitted changes cannot be verified through remote repository inspection.

Before local development, run:

```bash
git status --short
git branch --show-current
git remote -v
git log -1 --oneline
```

Do not delete or overwrite local files based solely on this remote audit.

### 20.7 Recommended Technology Stack

The following is a proposal for approval, not an installed or verified stack.

| Area | Recommendation | Reason |
|---|---|---|
| Framework | Next.js App Router | SEO-friendly rendering, routing and React ecosystem |
| Language | TypeScript | Type safety and maintainability |
| Styling | Tailwind CSS, aligned to the supplied design specification | Efficient responsive implementation |
| UI | Reusable React components | Consistency across pages and interactive demos |
| UI motion | Motion | Component transitions and interaction |
| Scroll storytelling | GSAP, only where needed | Advanced scroll-driven sequences |
| Interactive animation | Rive, selectively | Stateful interactive motion graphics |
| Rendered motion assets | Remotion, selectively | Pre-rendered service explainers and video |
| 3D | Three.js / React Three Fiber, only when justified | Purposeful 3D visuals |
| Forms/backend | Start with server-side Next.js capabilities; select external services after requirements review | Avoid premature infrastructure |
| Database | Defer until CMS, lead storage or other persistence needs are finalized | No database requirement has been proven yet |
| Hosting | Vercel is the initial deployment recommendation | Natural fit for Next.js; confirm account/domain constraints |
| Source control | GitHub | Existing repository |

Do not install every animation library. Start with the smallest set that can deliver the approved designs while meeting performance and accessibility requirements.

### 20.8 Proposed Initial Folder Structure

This is a proposed target structure, not the current repository state.

```text
ARRRY/
├── docs/
│   ├── DESIGN.md
│   ├── REQUIREMENT.md
│   ├── IMPLEMENTATION.md
│   └── CHANGELOG.md
├── public/
│   └── assets/
│       ├── brand/
│       ├── images/
│       └── motion/
├── src/
│   ├── app/
│   ├── components/
│   │   ├── layout/
│   │   ├── sections/
│   │   ├── services/
│   │   ├── interactive/
│   │   └── ui/
│   ├── content/
│   ├── lib/
│   ├── config/
│   └── styles/
├── tests/
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

Adjust the structure to the selected framework's conventions during Phase 02. Do not create empty directories merely to match this diagram.

### 20.9 Environment Setup Proposal

After the stack is approved and scaffolded:

1. Install the current Node.js LTS release.
2. Use the package manager selected for the repository and commit its lockfile.
3. Install dependencies from the committed manifest.
4. Create a local `.env.local` only for variables actually required.
5. Keep `.env.local` ignored by Git.
6. Maintain a sanitized `.env.example` with variable names and descriptions, never real values.
7. Document development, lint, type-check, test and build commands in the root README.
8. Verify a clean install and production build before marking the foundation complete.

No environment variables are required or defined at the current audit baseline.

### 20.10 Risks, Dependencies & Open Items

| Item | Risk / Dependency | Required action |
|---|---|---|
| Full design specification | Only the color override is present in the repo | Export or provide the complete shared Design.md |
| ARRRY logo | No logo asset found in the repository | Add the approved logo files |
| Local working tree | Cannot be inspected remotely | Verify local Git status before work |
| Technology approval | No stack has been installed or approved | Confirm proposed stack before Phase 02 |
| Backend and database | Requirements are not yet sufficient to justify infrastructure | Decide after contact/CMS workflow design |
| Motion asset production | Custom motion visuals may require design and production time | Define a motion inventory and prioritize hero/service visuals |
| Branch protection | Main is reported unprotected | Configure repository rules and CI checks |

### 20.11 Phase 00 Outcome

**Remote repository audit:** Completed  
**Existing remote code preservation review:** No application code found  
**Documentation review:** Completed  
**Framework and dependencies identification:** None present  
**Logo asset identification:** No asset found in repository  
**Full design specification review:** Blocked pending accessible source/export  
**Environment review:** No environment configuration present  
**Remote branch review:** Completed  
**Local Git status:** Not verified  
**Technology stack:** Proposed, awaiting approval  
**Initial folder structure:** Proposed  
**Environment setup:** Proposed  
**Security review:** Baseline only; no application code to assess

**Phase 00 status: PARTIALLY COMPLETE — audit of the remote repository is complete, but the full design source, logo asset and local Git state remain unverified.**

Do not start Phase 01 visual implementation until the design source and logo are available. Do not start Phase 02 application scaffolding until the technology stack is approved.
