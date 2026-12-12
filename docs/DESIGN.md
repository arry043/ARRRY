# ARRRY — Brand Color Override

## 1. Brand Identity

- Brand Name: ARRRY
- Tagline: Your Idea, Our Code
- Brand Positioning: Software Development Studio
- Design Inspiration: Stripe
- Visual Direction: Premium, modern, minimal, technology-focused.

## 2. Color Palette

Replace all Stripe-specific purple, blue, pink and orange brand colors with the ARRRY brand palette.

| Token | Color | Usage |
|---|---|---|
| Primary | `#007862` | Primary CTA, links, active states |
| Primary Hover | `#006653` | Hover and pressed states |
| Primary Light | `#E5F3EF` | Highlight backgrounds |
| Primary Subtle | `#F0F8F5` | Subtle brand surfaces |
| Charcoal | `#2C313B` | Headings and dark surfaces |
| Charcoal Deep | `#1C222B` | Dark visual sections |
| White | `#FFFFFF` | Main canvas and text on dark surfaces |
| Soft White | `#F5F7F7` | Alternate sections and cards |
| Slate | `#5E6873` | Secondary text |
| Muted | `#87919A` | Captions and supporting text |
| Border | `#E5E9E8` | Dividers, borders and outlines |

## 3. Color Application Rules

- White must remain the primary website background.
- ARRRY Teal Green (`#007862`) is the primary interactive and brand accent.
- Charcoal (`#2C313B`) is the primary heading and dark-surface color.
- Soft White (`#F5F7F7`) should separate content sections without making the site visually heavy.
- Use teal gradients sparingly for hero illustrations, animated visual elements and feature highlights.
- Keep body text readable with sufficient contrast.
- Do not introduce Stripe's purple (`#533AFD`) or its original blue, pink and orange palette.
- Do not use unrelated neon colors.
- Do not make every section green. White and charcoal should establish the visual balance.

## 4. Gradient Direction

Use ARRRY colors for gradients instead of Stripe's original gradients.

Approved examples:

- `linear-gradient(135deg, #007862, #004F43)`
- `linear-gradient(135deg, #E5F3EF, #FFFFFF)`
- `radial-gradient(circle, rgba(0,120,98,0.16), rgba(255,255,255,0) 70%)`

Gradients should support visual storytelling and motion graphics, not overwhelm the content.

## 5. Component Color Rules

### Primary Button
- Background: `#007862`
- Text: `#FFFFFF`
- Hover: `#006653`
- Border radius: Preserve the original design system value.

### Secondary Button
- Background: Transparent or `#FFFFFF`
- Text: `#007862`
- Border: `1px solid #007862`

### Cards
- Default: `#FFFFFF`
- Alternate: `#F5F7F7`
- Dark feature cards: `#2C313B`
- Use teal for small visual accents and interactive states.

### Navigation
- Background: `#FFFFFF`
- Text: `#2C313B`
- Links: `#5E6873`
- Active and hover states: `#007862`

### Footer
- Background: `#2C313B` or `#1C222B`
- Primary text: `#FFFFFF`
- Secondary text: `#C3CBCB`
- Links and highlights: `#43B69B`

### Forms
- Background: `#FFFFFF`
- Text: `#2C313B`
- Border: `#E5E9E8`
- Focus ring: `#007862`

## 6. Dark and Light Surfaces

The overall website should remain predominantly light.

Use white and soft-white surfaces for most pages. Introduce charcoal sections selectively for visual contrast, featured projects, interactive demonstrations and footer content.

Dark surfaces must preserve readable white typography and accessible contrast.

## 7. Strict Design Preservation

This is a brand-color override, not a redesign.

Preserve the existing Stripe-inspired design specification, including:

- Typography family, sizes, weights and hierarchy.
- Layout, grids and container widths.
- Spacing system and whitespace philosophy.
- Component dimensions and border-radius values.
- Button sizing and component structure.
- Responsive breakpoints and behavior.
- Visual hierarchy and section patterns.
- Existing design principles and layout conventions.

Only replace the color palette and color-dependent component values with the ARRRY brand colors defined above.

Do not introduce new typography, arbitrary spacing, unrelated decorative colors or unnecessary visual changes.

**Final design identity: Stripe-inspired design language, ARRRY's own teal-green and charcoal branding, balanced with clean white surfaces.**


---

## 8. Phase 01 Design System Specification (Implemented)

### 8.1 Logo Asset Location & Usage

- **Primary Lockup:** `public/assets/brand/arrry-logo.png` (`1024×1024` RGBA PNG, transparent background). Features the two-tone diagonal arrow mark (`#007862` teal upper-left shaft facet, `#3F424C` charcoal lower-right facet and arrowhead) above the `#2C323A` uppercase `ARRRY` wordmark.
- **Standalone Mark:** `public/assets/brand/arrry-mark.png` (`512×512` RGBA PNG, transparent background), cropped cleanly from the original artwork without recoloring.
- **App Icon / Favicon:** `src/app/icon.png` (`64×64` PNG on a `#FFFFFF` rounded plate for contrast across light and dark browser tabs).
- **Surface Rules:** Use `surface="light"` directly on `#FFFFFF`, `#F5F7F7`, and `#F0F8F5` backgrounds. On dark surfaces (`#2C313B`, `#1C222B`), `Logo` renders a `#FFFFFF` plate (`rounded-[6px] p-1.5`) so original brand colors and WCAG contrast are preserved without recoloring.

### 8.2 Centralized Token Architecture

- **CSS Custom Properties:** `src/styles/tokens.css`
- **Tailwind v4 Theme Mapping:** `src/app/globals.css` (`@theme inline`)
- **Typed JS/Motion Tokens:** `src/config/tokens.ts` and `src/config/brand.ts`

### 8.3 Typography

- **Font Stack:** `'sohne-var', var(--font-jakarta), var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif`
- **Monospace Stack:** `var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace`
- **Loading:** Configured via `next/font/google` (`Plus_Jakarta_Sans`, `Inter`, `JetBrains_Mono`) in `src/app/layout.tsx` with `display: 'swap'`.
- **Fluid Scale:** `.text-display-xl` (`36px → 56px`), `.text-display-md` (`32px → 48px`), `.text-heading-md` (`24px → 32px`), `.text-heading-sm` (`20px → 24px`), `.text-body-xl` (`20px → 26px`), `.text-body-lg` (`18px → 22px`), `.text-body-md` (`18px`), `.text-body-sm` (`16px`), `.text-nav` (`14px`), `.text-caption` (`12px`).

### 8.4 Spacing, Layout, Grid, Radii, Shadows & Motion

- **Spacing:** 8px base (`4px` increments from `--space-1` `4px` to `--space-24` `96px`).
- **Containers:** `--container-max: 1248px`, `--content-max: 1080px`, `--prose-max: 720px`; responsive gutters (`16px` mobile, `24px` tablet, `32px` desktop).
- **Grid:** `Grid` primitive supporting 1, 2, 3, 4, 6, and 12-column responsive layouts (`grid-cols-1 md:grid-cols-8 lg:grid-cols-12`).
- **Radii:** `--radius-none: 0px`, `--radius-xs: 4px`, `--radius-sm: 5px`, `--radius-md: 6px`, `--radius-lg: 8px`, `--radius-pill: 9999px`.
- **Shadows:** `--shadow-card`, `--shadow-elevated`, `--shadow-dropdown`, `--shadow-nav`, `--shadow-modal`.
- **Motion:** `--duration-fast: 150ms`, `--duration-standard: 240ms`, `--duration-slow: 420ms`, `--duration-entrance: 520ms`, easing `--ease-standard: cubic-bezier(0.22, 1, 0.36, 1)`, wrapped with `<MotionConfig reducedMotion="user">` and CSS `@media (prefers-reduced-motion: reduce)`.
