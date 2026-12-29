# PHASE-08 — File Map

| File | Responsibility |
|---|---|
| [[slug]/page.tsx](src/app/resources/[slug]/page.tsx) | Dynamic `/resources/[slug]` detail route, metadata & HTTP 404 enforcement |
| [ResourceDetailView.tsx](src/components/resources/ResourceDetailView.tsx) | Complete editorial product review, pricing, comparison, and cross-link UI |
| [ResourceShareActions.tsx](src/components/resources/ResourceShareActions.tsx) | Accessible Copy Link, native Share, and Share on LinkedIn buttons |
| [ExternalResourceLink.tsx](src/components/resources/ExternalResourceLink.tsx) | Outbound button/link handling `/go/[slug]`, direct beacons, `rel="sponsored nofollow noopener"`, and inline disclosure |
