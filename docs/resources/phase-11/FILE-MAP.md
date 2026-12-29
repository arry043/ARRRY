# PHASE-11 — File Map

| File | Responsibility |
|---|---|
| [related-content-options.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/lib/content/related-content-options.ts) | Enumerates published blog, project, and service slugs for the editor |
| [api/resources/related/route.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/api/resources/related/route.ts) | `GET /api/resources/related` GIN-indexed public projection endpoint |
| [RelatedResourcesSection.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/resources/RelatedResourcesSection.tsx) | Progressive cross-link section rendering cleanly only when matches exist |
| [BlogArticleTemplate.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/blog/BlogArticleTemplate.tsx) | Renders related resources before final CTA on `/blog/[slug]` |
| [ProjectDetailView.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/work/ProjectDetailView.tsx) | Renders Technology and resources on `/work/[slug]` |
| [ServiceDetailTemplate.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/services/ServiceDetailTemplate.tsx) | Renders Recommended tools for this capability on `/services/[slug]` |
| [ResourceDetailView.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/resources/ResourceDetailView.tsx) | Renders reverse links to related Projects, Blog Articles, and Services |
