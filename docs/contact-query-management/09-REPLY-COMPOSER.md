# 09 — Reply Composer

Implemented in [`src/components/admin/queries/QueryReplyComposer.tsx`](../../src/components/admin/queries/QueryReplyComposer.tsx).

- Read-only `From: ARRRY <contact@arrry.in>` and `To: [Customer Email]`.
- Editable subject (defaults to `Re: Your [Service Name] Inquiry — [Reference ID] | ARRRY`).
- Quick Reply Template selector with safe placeholder interpolation.
- Formatting toolbar (Bold, Italic, Bullet list, Numbered list, HTTPS link insertion).
- 20,000-character limit with live counter, `localStorage` draft auto-save, and `beforeunload` unsaved-change warning.
- Branded HTML email preview toggle and duplicate-send prevention via `clientSendKey`.
