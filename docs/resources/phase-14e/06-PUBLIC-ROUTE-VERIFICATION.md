# 06 — Public Route Verification (`https://arrry.in`)

| Route | HTTP Status | Result |
| --- | --- | --- |
| `/` | `200` | Preserved; `Resources` in desktop nav, mobile drawer & footer; `Affiliate Disclosure` in footer; no admin login link |
| `/services`, `/work`, `/about`, `/process`, `/contact`, `/blog`, `/privacy-policy`, `/terms-and-conditions` | `200` | All existing marketing routes preserved |
| `/resources` | `200` | Accurate zero-resource empty state (`New resources are being prepared`), canonical `https://arrry.in/resources`, 0 console errors |
| `/disclosure` | `200` | Affiliate Disclosure & Editorial Transparency page rendered cleanly |
| `/sitemap.xml` | `200` | Includes `https://arrry.in/resources`; excludes `/admin` |
| `/robots.txt` | `200` | Production crawl rules served |
| `/api/health` | `200` | `{"ok":true,"status":"healthy"}` |
| `/admin`, `/admin/resources`, `/admin/categories`, `/admin/affiliates`, `/admin/analytics`, `/admin/mfa/setup` | `307` | Redirect cleanly to `/admin/login` |
| `/admin/login` | `200` | `Sign in to ARRRY` rendered cleanly |
