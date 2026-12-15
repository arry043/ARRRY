# ARRRY Website — Accessibility Audit Report (Phase 11)

**Audit Date:** 2026-12-16  
**Target Standard:** WCAG 2.2 AA  
**Tooling:** `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) + Playwright keyboard navigation & reduced-motion checks against production build (`next start -p 3015`).

---

## 1. Automated Audit Coverage (12 Representative Routes)

All 12 representative routes passed `@axe-core/playwright` with **0 critical** and **0 serious** violations:

- `/`
- `/services`
- `/services/ai-machine-learning`
- `/work`
- `/work/arrry-web-platform`
- `/about`
- `/process`
- `/contact`
- `/blog`
- `/blog/modern-web-application-architecture`
- `/privacy-policy`
- `/terms-and-conditions`

---

## 2. Fixes Implemented During Audit

1. **Muted Text Contrast (`src/styles/tokens.css`):**
   - `axe-core` flagged `--color-muted` (`#87919A`) on white (`#FFFFFF`) at `3.2:1` (below `4.5:1` AA threshold for small text).
   - Updated `--color-muted` to `#656F7A` (`5.05:1` on `#FFFFFF`, `4.71:1` on `#F5F7F7`), resolving contrast across hero micro-labels, captions, and form helper text.
2. **Service Deliverable Label Contrast (`src/components/services/ServiceSubservices.tsx`):**
   - `axe-core` flagged `opacity-75` on `Deliverable:` (`3.38:1` on white, `4.21:1` on `#1C222B`).
   - Removed `opacity-75` so full token contrast (`5.41:1` on white, `7.4:1` on `#1C222B`) is preserved.
3. **Process Timeline Step Number Contrast (`src/components/process/InteractiveProcessTimeline.tsx`):**
   - `axe-core` flagged `opacity-80` on `01`–`09` step numbers (`3.48:1` on `#F5F7F7`).
   - Removed `opacity-80` so `#5E6873` (`5.19:1` on `#F5F7F7`) passes AA.
4. **Keyboard Skip-to-Content Link (`src/app/layout.tsx`):**
   - Added an accessible `Skip to main content` link targeting `#main-content` (`tabIndex={-1}`).
5. **Desktop Mega-Menu Hover/Click Conflict (`src/components/layout/Header.tsx`):**
   - Fixed `onMouseEnter` + `onClick` race condition where clicking `Services` immediately after hovering toggled the menu closed.

---

## 3. Manual & Interactive Checks

- **Keyboard Navigation:** Verified `Escape` closing and focus restoration on mobile navigation drawer (`Journey 05`), `Tab` / button / tab / accordion interactions across Homepage, Services, Portfolio, Contact, and Blog.
- **Forms:** Verified `<label>` associations, `aria-invalid`, `aria-describedby` error linking, and `role="status"` / `aria-live="polite"` announcements on `/contact`.
- **Reduced Motion:** `MotionConfig reducedMotion="user"` wraps the root app; interactive components respect `useReducedMotion()`.

---

## 4. Remaining Limitations

- Automated `axe-core` + Playwright keyboard tests do not constitute formal WCAG 2.2 AA certification; manual assistive-technology testing with VoiceOver/NVDA on physical devices is recommended prior to public launch.
