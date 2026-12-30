# 11 — Private Notes and Follow-ups

## Private Notes (`contact_query_notes`)

- Strictly owner-only via Email OTP RLS; never included in customer emails or notifications.
- Supports adding, pinning/unpinning, and deleting notes, plus automatic call outcome notes.

## Follow-ups (`contact_query_followups` & `/admin/queries/follow-ups`)

- Quick presets in `Asia/Kolkata` (`Later Today`, `Tomorrow`, `In 3 Days`, `In 7 Days`) plus custom date & time.
- Stored in UTC, displayed in `Asia/Kolkata` (`IST`).
- Dedicated `/admin/queries/follow-ups` view grouped into **Overdue**, **Due Today**, **Upcoming**, and **Completed** with one-click Complete and Cancel actions.
