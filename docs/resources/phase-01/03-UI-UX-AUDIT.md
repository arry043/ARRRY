# 03 — UI/UX & Design System Audit

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-01 (Audit & Integration Planning)  
**Related:** [01-REPOSITORY-AUDIT.md](./01-REPOSITORY-AUDIT.md) | [02-ARCHITECTURE-INTEGRATION.md](./02-ARCHITECTURE-INTEGRATION.md)

---

## 1. Design System Verification (`VERIFIED`)

Inspected `src/styles/tokens.css`, `src/app/globals.css`, `src/config/tokens.ts`, `src/config/brand.ts`, and `src/app/layout.tsx`:

| Token | Expected (Brief) | Verified in `src/styles/tokens.css` | Notes |
|---|---|---|---|
| Primary | `#007862` | `#007862` (`--color-primary`) | Exact match |
| Primary Hover | `#006653` | `#006653` (`--color-primary-hover`) | Exact match |
| Charcoal | `#2C313B` | `#2C313B` (`--color-charcoal`) | Exact match |
| Dark Charcoal | `#1C222B` | `#1C222B` (`--color-charcoal-deep`) | Exact match |
| White | `#FFFFFF` | `#FFFFFF` (`--color-white`) | Exact match |
| Soft White | `#F5F7F7` | `#F5F7F7` (`--color-soft-white`) | Exact match |
| Slate | `#5E6873` | `#5E6873` (`--color-slate`) | Exact match |
| **Muted** | `#87919A` | **`#656F7A`** (`--color-muted`) | **Darkened in Phase 11** for >= 4.5:1 WCAG 2.2 AA contrast. Note: `src/config/tokens.ts` line 17 still lists `#87919A` (stale JS mirror). Always use CSS var `--color-muted`. |
| Border | `#E5E9E8` | `#E5E9E8` (`--color-border`) | Exact match |
| Semantic Status | — | `--color-success` (`#007862`), `--color-warning` (`#9A6700`), `--color-danger` (`#B42318`) + `-bg` / `-border` | Ready for admin status badges |
| Fonts | `Plus Jakarta Sans`, `JetBrains Mono` | `Plus_Jakarta_Sans` (`--font-jakarta`), `JetBrains_Mono` (`--font-jetbrains-mono`) via `next/font/google` | Exact match (`--font-sans` also lists `'sohne-var'` fallback) |
| Containers | — | `--container-max: 1248px`, `--content-max: 1080px`, `--prose-max: 720px` | Exact match |
| Radii | — | `4px` (`xs`), `5px` (`sm`), `6px` (`md`), `8px` (`lg`), `9999px` (`pill`) | Exact match |

---

## 2. Visual Baseline & Navigation Assessment (`VERIFIED`)

Playwright E2E responsive checks (`tests/e2e/seo-a11y-responsive.spec.ts`) passed across all 12 representative routes at 10 viewports (`320px` to `1920px`, covering `375x812`, `390x844`, `430x932`, `768x1024`, `1024x768`, `1280x800`, `1440x900`, `1920x1080`) with **0 horizontal overflow**, **0 broken images**, and **0 axe-core WCAG 2.2 AA violations**.

### Adding `Resources` to Main Navigation (`PROPOSED`)
Current `primaryNavLinks` (`src/config/navigation.ts`): `Services | Work | About | Process | Blog` + CTA `Let's Talk`.
Proposed: `Services | Work | About | Process | Blog | Resources | Let's Talk`.
- **Desktop (`>=1024px`, `lg:flex`):** Header uses `Container` (`max-w-[1248px]`) with `gap-1` and `px-3.5` per link (`h-10`). Adding one 9-character link (`Resources`, ~95px) fits comfortably at `1024px`, `1280px`, `1440px`, and `1920px` without wrapping.
- **Mobile/Tablet (`<1024px`):** `MobileNavigation.tsx` renders a full-screen drawer (`lg:hidden`) with vertical links — adding `Resources` requires zero layout changes.
- **Footer (`Footer.tsx`):** Add `Resources` and `Affiliate Disclosure` (`/disclosure`) under `footerNavigation.explore` and `footerNavigation.legal` in `src/config/navigation.ts`.

---

## 3. Existing Component Capability Matrix (`VERIFIED` + `PROPOSED`)

| Component | Existing Path | Key Props / Variants | Reuse | Extend | New Required |
|---|---|---|---|---|---|
| `Container`, `Section`, `Grid` | `src/components/layout/` | `size`, `surface`, `spacing`, `cols` | Yes (100%) | No | — |
| `Header`, `Footer`, `MobileNavigation` | `src/components/layout/` | `primaryNavLinks`, `footerNavigation` | Yes | Config only (`navigation.ts`) | — |
| `Logo` | `src/components/shared/Logo.tsx` | `variant` (`full`/`mark`), `surface` (`light`/`dark`), `size` | Yes | No | — |
| `Card` (+ `Header/Title/Description/Content/Footer`) | `src/components/ui/Card.tsx` | `variant` (`standard/elevated/interactive/service/dark`), `padding` | Yes | No | — |
| `Badge` | `src/components/ui/Badge.tsx` | `variant` (`primary/neutral/success/warning/danger/status/dark`), `dot` | Yes | No | — |
| `Button`, `ButtonLink` | `src/components/ui/Button*.tsx` | `variant`, `size`, `isLoading`, `leftIcon`, `rightIcon` | Yes | No | — |
| `Input`, `Select`, `Textarea`, `Checkbox`, `RadioGroup`, `FormField` | `src/components/ui/` | Accessible labels, `error`, `helperText` | Yes | No | — |
| `StatePanel` | `src/components/ui/StatePanel.tsx` | `variant` (`empty/error/loading`), `title`, `description`, `action` | Yes | No | — |
| `Skeleton`, `Spinner`, `Tooltip`, `Divider`, `IconWrapper` | `src/components/ui/` | Standard sizing & tokens | Yes | No | — |
| `BlogListingClient` / `BlogArticleCard` | `src/components/blog/` | Pattern reference only | Pattern only | — | Keep blog-specific |
| `Modal` / `Dialog`, `Table`, `Toast`, `Pagination` | *Not in `src/components/ui/`* | — | — | — | **New UI primitives** (for Admin) |
| `Dropdown` / `Accordion` | Inline in `Header` / `HomeFAQ` | — | — | — | Extract if needed for `ResourceFAQ` |

### New Domain Components Required (`PROPOSED`)
- **Public (`src/components/resources/`):** `ResourceCard`, `ResourceGrid`, `ResourceFilters`, `ResourceSearch`, `ResourceHero`, `FeaturedResources`, `ResourceCategoryCard`, `ResourceDetail`, `ExperienceBadge` (wraps `Badge`), `AffiliateDisclosure`, `AffiliateButton` (wraps `ButtonLink` with `rel="sponsored nofollow noopener noreferrer"`), `PricingNote`, `OfferCard`, `CouponCopyButton`, `ResourceCollection`, `RelatedResources`, `ResourceFAQ`. (Defer `ResourceComparison` to V2).
- **Admin (`src/components/admin/`):** `AdminLayout`, `AdminSidebar`, `AdminHeader`, `DashboardMetric` (wraps `Card`), `AdminTable`, `ResourceEditor`, `ProductImageUploader`, `StatusBadge` (wraps `Badge`), `PublishControls`, `ConfirmationDialog`, `AnalyticsChart`, `DateRangePicker`.
