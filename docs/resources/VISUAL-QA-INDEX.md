# ARRRY Resources — Visual QA & Screenshot Index (Phase-05 through Phase-11)

All screenshots were captured against a live local production Next.js server (`127.0.0.1:3018` / `127.0.0.1:3019` outage test) using a disposable local test owner (`@arrry.local`) and fictional product fixtures (`ARRRY Demo Cloud`, `ARRRY Demo Partner Programme`), with all temporary fixtures removed immediately upon test completion. No real owner credentials, OTPs, TOTP secrets, QR codes, or affiliate URLs are exposed.

## Screenshot Inventory (`docs/resources/screenshots/`)

| # | Filename | Viewport | Verified Behavior |
|---|---|---|---|
| 01 | [01-dashboard-overview.png](docs/resources/screenshots/01-dashboard-overview.png) | 1440×900 | Admin dashboard real DB metrics, publication distribution, 30-day engagement summary, and audit history |
| 02 | [02-admin-resources-list.png](docs/resources/screenshots/02-admin-resources-list.png) | 1440×900 | Resource CRUD list, status counts, search/filters, affiliate readiness, and contextual row actions |
| 03 | [03-admin-resources-mobile.png](docs/resources/screenshots/03-admin-resources-mobile.png) | 375×812 | Mobile-responsive admin resource cards with zero horizontal overflow |
| 04 | [04-admin-resource-editor-desktop.png](docs/resources/screenshots/04-admin-resource-editor-desktop.png) | 1440×900 | Two-column resource editor showing uploaded draft PNG media previews, alt text, SEO preview, and sticky publishing panel |
| 05 | [05-admin-resource-editor-mobile.png](docs/resources/screenshots/05-admin-resource-editor-mobile.png) | 375×812 | Single-column mobile resource editor layout |
| 06 | [06-admin-categories.png](docs/resources/screenshots/06-admin-categories.png) | 1440×900 | Category manager table with 12 seeded categories + newly created category and resource counts |
| 07 | [07-admin-affiliates-list.png](docs/resources/screenshots/07-admin-affiliates-list.png) | 1440×900 | Affiliate programmes directory with status, commission summary, redirect policy, and pause/resume toggle |
| 08 | [08-admin-affiliate-editor.png](docs/resources/screenshots/08-admin-affiliate-editor.png) | 1440×900 | Affiliate programme creation/editing form with compliance guardrails |
| 09 | [09-admin-analytics-desktop.png](docs/resources/screenshots/09-admin-analytics-desktop.png) | 1440×900 | First-party analytics KPI cards, IST daily bar comparison, Top Resources CTR table, Traffic Sources (`LinkedIn`), Campaign Performance (`master-verify`), and Placements (`resource_hero`) |
| 10 | [10-admin-analytics-mobile.png](docs/resources/screenshots/10-admin-analytics-mobile.png) | 375×812 | Mobile analytics dashboard with zero overflow |
| 11 | [11-admin-campaign-builder.png](docs/resources/screenshots/11-admin-campaign-builder.png) | 1440×900 | LinkedIn / social UTM Campaign URL Builder with live preview and Copy URL action |
| 12 | [12-public-resources-desktop.png](docs/resources/screenshots/12-public-resources-desktop.png) | 1440×900 | Public `/resources` directory with disclosure notice, featured strip, category pills, filters, and resource grid |
| 13 | [13-public-resources-mobile.png](docs/resources/screenshots/13-public-resources-mobile.png) | 375×812 | Public mobile directory layout |
| 14 | [14-public-category-page.png](docs/resources/screenshots/14-public-category-page.png) | 1440×900 | Dynamic `/resources/category/[slug]` page with breadcrumb trail |
| 15 | [15-public-resource-detail-desktop.png](docs/resources/screenshots/15-public-resource-detail-desktop.png) | 1440×900 | Full `/resources/[slug]` detail view with promoted logo/cover assets, inline affiliate disclosure, recommendation card, safe Markdown review, pros/cons, pricing, share links, and reverse cross-links |
| 16 | [16-public-resource-detail-mobile.png](docs/resources/screenshots/16-public-resource-detail-mobile.png) | 375×812 | Mobile `/resources/[slug]` detail view |
| 17 | [17-public-affiliate-disclosure-banner.png](docs/resources/screenshots/17-public-affiliate-disclosure-banner.png) | 1440×900 | Inline detail-page Affiliate Disclosure banner linking to `/disclosure` |
| 18 | [18-public-disclosure-page.png](docs/resources/screenshots/18-public-disclosure-page.png) | 1440×900 | Static `/disclosure` transparency page |
| 19 | [19-public-navigation-with-resources.png](docs/resources/screenshots/19-public-navigation-with-resources.png) | 1280×800 | Primary top navigation retaining `Services \| Work \| About \| Process \| Blog \| Resources \| Let's Talk` cleanly on one row |
| 20 | [20-public-footer-disclosure-link.png](docs/resources/screenshots/20-public-footer-disclosure-link.png) | 1440×900 | Global footer displaying `Resources` under Explore and `Affiliate Disclosure` under Legal |
| 21 | [21-blog-related-resources.png](docs/resources/screenshots/21-blog-related-resources.png) | 1440×900 | Static SSG blog article progressively displaying related resource card |
| 22 | [22-portfolio-related-resources.png](docs/resources/screenshots/22-portfolio-related-resources.png) | 1440×900 | Static SSG portfolio case study progressively displaying Technology and Resources card |
| 23 | [23-resources-empty-state.png](docs/resources/screenshots/23-resources-empty-state.png) | 1440×900 | Public `/resources` zero-match search empty state with working **Clear filters** control |
| 24 | [24-analytics-empty-state.png](docs/resources/screenshots/24-analytics-empty-state.png) | 1440×900 | Admin `/admin/analytics` empty range state (`1999-01-01` to `1999-01-02`) |
| 25 | [25-query-error-state.png](docs/resources/screenshots/25-query-error-state.png) | 1440×900 | Graceful public `/resources` StatePanel when Supabase endpoint is unreachable (`127.0.0.1:59999`) |
