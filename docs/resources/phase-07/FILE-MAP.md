# PHASE-07 — File Map

| File | Responsibility |
|---|---|
| [navigation.ts](src/config/navigation.ts) | Public header `Resources` link and footer `Resources` / `Affiliate Disclosure` links |
| [navigation.test.ts](tests/unit/navigation.test.ts) | Unit tests verifying header & footer links |
| [public-queries.ts](src/lib/resources/public-queries.ts) | Feature-flagged, projection-only public queries for directory, category, detail, and cross-links |
| [ResourceCard.tsx](src/components/resources/ResourceCard.tsx) | Reusable resource summary card supporting directory & compact cross-link layouts |
| [ResourcesDirectoryClient.tsx](src/components/resources/ResourcesDirectoryClient.tsx) | Search, filters, category pills, pagination, empty state, and directory disclosure |
| [(directory)/page.tsx](src/app/resources/(directory)/page.tsx) | `/resources` public directory page |
| [(directory)/loading.tsx](src/app/resources/(directory)/loading.tsx) | Directory skeleton loader |
| [category/[slug]/page.tsx](src/app/resources/category/[slug]/page.tsx) | `/resources/category/[slug]` filtered category page |
