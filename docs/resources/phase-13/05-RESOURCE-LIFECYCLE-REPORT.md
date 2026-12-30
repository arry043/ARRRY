# PHASE-13 — Resource Lifecycle & Scheduled Publication Report

- **Full Lifecycle (`master-05-11-e2e.mjs` & `phase-12-13-verify.mjs`):** Verified category creation, incomplete draft save, editorial Markdown + pricing + official/affiliate links + related content, invalid SVG rejection + PNG upload to `resource-drafts`, private preview (`/admin/resources/[id]/preview`) while returning HTTP `404` publicly, publication promoting media to `resource-assets`, editing + slug rename (`308` historical redirect preserving UTMs), archival (`404` publicly with historical analytics retained), and duplication into a private draft.
- **Scheduled Publication Clock-Boundary (`phase-12-13-verify.mjs`):**
  - Created isolated `scheduled` resource `5s` in the future (`published_at = now + 5s`).
  - Verified HTTP `404` and sitemap exclusion immediately prior to boundary.
  - At boundary (`published_at <= now()`), public `/resources/[slug]` returned HTTP `200` and `/sitemap.xml` included the slug automatically **without** manual republish or redeploy (measured post-boundary visibility delay: **38.7 ms**).
- **2-Context Concurrency (`phase-12-13-verify.mjs`):** Simultaneous edits from two authenticated owner contexts on `/admin/resources/[id]/edit` triggered optimistic concurrency rejection (`expected_updated_at` mismatch) on the second context, preventing silent overwrite.
