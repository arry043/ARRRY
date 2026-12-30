# 15 — Visual Review

Verified responsive layouts using ARRRY design tokens (`#007862` primary, `#2C313B` charcoal, `#1C222B` dark charcoal, `#F5F7F7` soft white, `Plus Jakarta Sans`, `JetBrains Mono`):

- `/contact`: Desktop 2-column grid (Row 1: Full Name + Email; Row 2: Phone Country + Number + Service; Row 3: Project Description; Row 4: Budget + Timeline; Row 5: Privacy + Submit) and single-column mobile layout with zero horizontal overflow at `375x812`.
- `/admin`: Compact `Client Inquiries` overview card with 6 metric tiles and Recent 5 Queries panel.
- `/admin/queries`: 4 summary cards, search/filter bar, desktop data table, mobile inquiry cards, and pagination.
- `/admin/queries/[id]`: 2-column workspace with Project Details, Conversation History, integrated Reply Composer + Preview, Client Information with Copy/Call, Follow-up scheduler, Private Notes, and Activity History.
- `/admin/queries/follow-ups`: Categorized sections (Overdue, Due Today, Upcoming, Completed).
