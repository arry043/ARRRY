# Phase-16A — Brand Assets & OG Images

- `ResourceCard.tsx` renders 44×44px logos (`loading="lazy"`, `decoding="async"`, zero CLS) with optical monogram fallbacks.
- Dynamic OG images (`1200×630`) are served via `/api/og/resources` for published resources only (drafts excluded).
