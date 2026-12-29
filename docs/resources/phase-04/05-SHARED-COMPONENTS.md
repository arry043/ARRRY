# 05 — Shared Admin Components

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-04  
**Location:** `src/components/admin/ui/` & `src/components/admin/layout/`

---

- `DashboardMetric` — Metric card with `tabular-nums`, unavailable error state, and optional secondary badge.
- `StatusBadge` — Maps `published`, `scheduled`, `draft`, `archived` to `Badge` variants.
- `DataTable<T>` — Typed columns, semantic `<table>`, loading skeletons, `StatePanel` empty/error states, `overflow-x-auto`.
- `Pagination` — Controlled accessible page navigation.
- `Dialog` & `ConfirmationDialog` — Portal modal with `aria-modal="true"`, `Escape`, backdrop click, focus restoration.
- `DropdownMenu` — `aria-expanded`, `aria-haspopup="menu"`, `Escape`, outside-click close.
- `ToastProvider` & `useToast` — `aria-live="polite"` notifications (`success`, `error`, `warning`, `info`).
