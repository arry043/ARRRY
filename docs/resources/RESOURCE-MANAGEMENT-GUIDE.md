# ARRRY Resources — Resource Management Guide

**Audience:** Website Owner (Single-Owner Administration)  
**Routes:** `/admin/resources`, `/admin/resources/new`, `/admin/resources/[id]/edit`, `/admin/resources/[id]/preview`, `/admin/categories`

---

## 1. Managing Categories (`/admin/categories`)

1. Sign in via `/admin/login` (Email OTP + Authenticator TOTP MFA required).
2. Navigate to **Categories** in the admin sidebar.
3. **Create a Category:** Click **Add category**, provide a Name, unique lowercase Slug, Description, Lucide Icon (from the approved icon allowlist), Sort Order, and Active status.
4. **Activate / Deactivate:** Deactivating a category hides that category and all its assigned resources from public `/resources`, `/resources/category/[slug]`, and `sitemap.xml` without deleting any database records.
5. **Reassign or Delete:** Deleting a category with existing resources is blocked until you choose a replacement category in the reassignment confirmation dialog.

---

## 2. Creating & Editing Resources (`/admin/resources/new`, `/admin/resources/[id]/edit`)

1. **Basic Information:**
   - **Product Title & Slug:** Slugs auto-generate on creation and remain editable. Reserved application slugs (`category`, `collections`, `admin`, `api`, `auth`, `go`, `disclosure`, `new`, `edit`, `preview`) are rejected.
   - **Featured Toggle & Manual Sort Order:** Featured resources highlight at the top of `/resources` when no search or filter is active.
2. **Editorial Review & Personal Experience:**
   - Choose one explicit Experience Classification (`Personally Used`, `Production Tested`, `Currently Exploring`, `Research Based`, `ARRRY Product`). Never mark unreviewed tools as `Personally Used`.
   - Write Safe Markdown in **Full Review** (`#`, `##`, lists, bold, italic, inline code, fenced code blocks, and `https://` links). Raw HTML / `<script>` tags are stripped/ignored. Use **Preview** to inspect rendered output before saving.
   - Populate **Best For**, **Think Twice If**, **Pros**, **Limitations / Cons**, **Key Features**, and **Practical Use Cases** (one item per line).
3. **Pricing & Licensing (Separated):**
   - Select **Pricing Model** (`Free`, `Freemium`, `Paid`, `Custom`) independently from **License Type** (e.g., `MIT`, `Apache-2.0`, `Proprietary` — open source tools can offer paid hosted plans).
   - Provide **Starting Price** + 3-letter ISO currency (`INR`, `USD`, etc.) together or leave both blank when pricing is unknown.
   - Maintain **Pricing Checked (IST)** explicitly; records older than 90 days show a freshness warning badge.
4. **Media Uploads (`resource-drafts` → `resource-assets`):**
   - Accepted formats: **PNG, JPEG, WebP, AVIF** up to **2 MiB** (verified server-side by magic bytes; SVG and malformed binaries are rejected).
   - Alt text (at least 3 characters) is required whenever a logo or cover image is attached.
   - Draft uploads remain strictly private inside `resource-drafts` (short-lived signed URLs for admin only) until you publish or schedule the resource, which promotes them to `resource-assets`.
5. **Related ARRRY Content:**
   - Select published Blog articles, Portfolio projects, and ARRRY Services to cross-link bidirectionally.
6. **Publishing & Concurrency Protection:**
   - Use **Save as draft**, **Publish now**, **Schedule publication** (with future IST timestamp), or **Archive resource**.
   - **Private Preview (`/admin/resources/[id]/preview`):** Inspect drafts and scheduled items privately before public release.
   - **Optimistic Concurrency:** Concurrent edits from another tab are detected via `updated_at` to prevent silent overwrites.
   - Press **`Cmd+S` / `Ctrl+S`** for keyboard saving.
