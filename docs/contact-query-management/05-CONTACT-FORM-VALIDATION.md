# 05 — Contact Form Validation

Implemented in [`src/lib/contact/schema.ts`](../../src/lib/contact/schema.ts) and [`src/lib/contact/phone.ts`](../../src/lib/contact/phone.ts).

## Field Rules

| Field | Required | Validation & Normalization |
| --- | --- | --- |
| Full Name | Yes | 2–100 chars, trimmed, Unicode supported, `\r`/`\n`/`\0` rejected |
| Email Address | Yes | Valid email, max 254 chars, trimmed, plus aliases preserved, `normalized_email` lowercased, header injection rejected |
| Phone Number | No | Country selector (default India `+91`), E.164 normalization (`^\+[1-9][0-9]{6,14}$`), standalone `+91` or empty treated as `null` |
| Service Required | Yes | Validated against `serviceSlugs` + `'not-sure'` (`Other / General Inquiry`) |
| Project Description | Yes | 20–2,000 chars, CRLF normalized to LF, line breaks preserved, plain-text stored |
| Budget Range | No | Preserved enum + currency (`USD` or `null` for `not-decided`) |
| Expected Timeline | No | Preserved enum (`not-decided`, `asap`, `within-1-month`, `1-3-months`, `3-6-months`, `flexible`) |
