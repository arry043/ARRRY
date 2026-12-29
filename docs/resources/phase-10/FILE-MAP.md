# PHASE-10 — File Map

| File | Responsibility |
|---|---|
| [resources-analytics.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/lib/analytics/resources-analytics.ts) | Analytics Zod schemas, bot/prefetch filters, CTR, CSV formula escaping, Campaign URL builder |
| [admin-analytics.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/lib/server/admin-analytics.ts) | AAL2 server aggregation for daily IST series, top resources, sources, campaigns, and placements |
| [api/analytics/view/route.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/api/analytics/view/route.ts) | `POST /api/analytics/view` endpoint |
| [api/analytics/click/route.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/api/analytics/click/route.ts) | `POST /api/analytics/click` endpoint |
| [go/[slug]/route.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/go/[slug]/route.ts) | `GET /go/[slug]` compliant redirect + single server-side click tracking |
| [api/admin/analytics/export/route.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/api/admin/analytics/export/route.ts) | AAL2-protected CSV export endpoint |
| [ResourceViewTracker.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/resources/ResourceViewTracker.tsx) | Public detail-page view beacon |
| [AnalyticsDashboardClient.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/admin/analytics/AnalyticsDashboardClient.tsx) | Filters, KPI cards, IST bar chart, Top Resources table, Source/Campaign panels, Campaign URL Builder |
| [admin/analytics/page.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/admin/(dashboard)/analytics/page.tsx) | `/admin/analytics` route |
| [analytics-and-crosslinks.test.ts](file:///Users/arry03/Desktop/ARRRY/ARRRY/tests/unit/analytics-and-crosslinks.test.ts) | Unit tests for analytics helpers, CSV escaping, and UTM presets |
