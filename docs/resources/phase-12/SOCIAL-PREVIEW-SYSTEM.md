# PHASE-12 — Dynamic Social Preview System (Open Graph)

**Implementation:** [src/app/api/og/resources/route.tsx](src/app/api/og/resources/route.tsx)

## Specification

- **Dimensions & Format:** `1200×630` PNG rendered via Next.js `ImageResponse` (`next/og`).
- **Brand Design:** ARRRY Dark Charcoal `#1C222B` canvas, `#007862` emerald accent badge, `ARRRY` wordmark, `"Your Idea, Our Code."` footer, and `arrry.in/resources` canonical tag.
- **Query Modes:**
  - `?slug=<slug>`: Fetches strictly from `public_resources`. Draft, archived, or missing slugs render the generic ARRRY Resources fallback card (zero draft metadata leakage).
  - `?category=<slug>`: Renders `<Category> Tools & Resources` from `public_resource_categories`.
  - `?mode=disclosure`: Renders `Affiliate Disclosure & Editorial Standards`.
  - Default: Renders `Tools I Trust. Resources I Recommend.`
- **Verified Outputs:** Visual artifacts saved and inspected at [og-resources-directory.png](docs/resources/screenshots/og-resources-directory.png), [og-resource-detail.png](docs/resources/screenshots/og-resource-detail.png), and [og-disclosure.png](docs/resources/screenshots/og-disclosure.png).
