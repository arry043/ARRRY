# 19 — Owner User Guide

1. **Customer Inquiry**: Visitors submit via `https://arrry.in/contact`. Each valid submission generates a unique `ARQ-YYYY-NNNNNN` reference ID.
2. **Owner Notifications**: Instant notifications arrive at `arifquerry@gmail.com` from `ARRRY <contact@arrry.in>` with direct links to the dashboard.
3. **Open Dashboard**: Sign in via Email OTP at `https://arrry.in/admin/login` and open `https://arrry.in/admin/queries`.
4. **Unread & Search**: Unread inquiries show a badge in the sidebar (`Queries 03`) and bold rows. Search by name, email, phone, or `ARQ-2026-...`.
5. **Inspect & Reply**: Open any inquiry (`/admin/queries/[id]`), review project details, choose a Quick Reply Template or write a custom message, click **Preview**, and click **Send Email** to send directly from `contact@arrry.in`.
6. **Delivery Status & Retry**: Track `queued`, `sent`, `delivered`, `bounced`, or `failed` badges on each message; use **Retry Delivery** if a transient failure occurs.
7. **Call Client**: When a phone number was provided, click **Call Client** (`tel:` URI) and record the call outcome (`Connected`, `No Answer`, `Busy`, `Call Back Later`, `Invalid Number`) with an optional private note.
8. **Private Notes & Follow-ups**: Add pinned or standard internal notes (never sent to clients) and schedule follow-ups (`Later Today`, `Tomorrow`, `In 3 Days`, `In 7 Days`, or custom IST date/time), managed at `https://arrry.in/admin/queries/follow-ups`.
9. **Lifecycle & Archiving**: Update Status (`New`, `Reviewing`, `Replied`, `In Discussion`, `Proposal Sent`, `Won`, `Lost`, `Closed`, `Spam`, `Archived`) and Priority (`Low`, `Normal`, `High`, `Urgent`).
10. **Inbound Replies**: Customer replies to `contact@arrry.in` are forwarded via Cloudflare Email Routing to `arifquerry@gmail.com`.
