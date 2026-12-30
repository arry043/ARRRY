# 08 — Query Dashboard

- **Sidebar Navigation**: Added `Queries` section with `Queries` (`/admin/queries`) + live unread badge (`03`) and `Follow-ups` (`/admin/queries/follow-ups`).
- **Overview Integration**: [`src/app/admin/(dashboard)/page.tsx`](../../src/app/admin/(dashboard)/page.tsx) includes `ClientInquiriesOverviewCard` with New, Unread, Awaiting Reply, Follow-ups Due, Converted Projects, Conversion Rate, and Recent 5 Queries.
- **Query List** (`/admin/queries`): Search (name, email, phone, reference ID), filters (status, priority, service, unread, starred), sort (newest/oldest), pagination (10/25/50), desktop table + mobile cards.
- **Query Detail** (`/admin/queries/[id]`): Full project details, conversation history, integrated reply composer, `tel:` call client button + call outcome recorder, private notes, follow-up scheduler, status/priority controls, archive/spam/delete.
