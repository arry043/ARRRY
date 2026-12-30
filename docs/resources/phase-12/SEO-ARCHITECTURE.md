# PHASE-12 — Technical SEO Architecture

## Overview

Phase-12 extends ARRRY's existing metadata and structured-data utilities (`src/lib/metadata.ts`, `src/lib/structured-data.ts`) across `/resources`, `/resources/category/[slug]`, `/resources/[slug]`, and `/disclosure` while preserving all 35 existing marketing/blog/portfolio/service routes and `103 kB` shared First Load JS.

## Core Principles

1. **Single Canonical Origin:** Controlled by `siteConfig.url` (`https://arrry.in` in production).
2. **Public Projection Isolation:** Metadata, JSON-LD, Open Graph images, slug history redirects, and `sitemap.xml` read strictly from `public_resources`, `public_resource_categories`, and `resource_slug_history` (gated by RLS against `public_resources`). Draft, scheduled future, archived, and inactive-category records never leak into HTML metadata, JSON-LD, OG images, or `sitemap.xml`.
3. **True HTTP Statuses:** Non-existent, draft, archived, and inactive-category resource URLs return genuine HTTP `404` (`(directory)` route-group isolation prevents parent `loading.tsx` streaming HTTP `200`).
4. **Historical Slug Equity:** Published slug changes record `old_slug` in `public.resource_slug_history` (`20261230000900_resource_slug_history.sql`), issuing HTTP `308` permanent redirects preserving permitted `utm_*` parameters while deleting matching `old_slug` entries on revert to prevent loops.
