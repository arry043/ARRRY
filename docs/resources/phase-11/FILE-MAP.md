# PHASE-11 — File Map

| File | Responsibility |
|---|---|
| [related-content-options.ts](src/lib/content/related-content-options.ts) | Enumerates published blog, project, and service slugs for the editor |
| [api/resources/related/route.ts](src/app/api/resources/related/route.ts) | `GET /api/resources/related` GIN-indexed public projection endpoint |
| [RelatedResourcesSection.tsx](src/components/resources/RelatedResourcesSection.tsx) | Progressive cross-link section rendering cleanly only when matches exist |
| [BlogArticleTemplate.tsx](src/components/blog/BlogArticleTemplate.tsx) | Renders related resources before final CTA on `/blog/[slug]` |
| [ProjectDetailView.tsx](src/components/work/ProjectDetailView.tsx) | Renders Technology and resources on `/work/[slug]` |
| [ServiceDetailTemplate.tsx](src/components/services/ServiceDetailTemplate.tsx) | Renders Recommended tools for this capability on `/services/[slug]` |
| [ResourceDetailView.tsx](src/components/resources/ResourceDetailView.tsx) | Renders reverse links to related Projects, Blog Articles, and Services |
