# ARRRY Resources — Resource Publishing Lifecycle

**Authoritative Implementations:**
- Database Views: `public.public_resources`, `public.public_resource_categories`
- Zod Rules: `src/lib/resources/schema.ts`
- Server Actions: `src/lib/server/admin-resources.ts`
- Revalidation: `src/lib/resources/revalidate.ts`

---

## 1. Status States

| Status | Public Visibility | Sitemap | Admin Preview | Media Bucket |
|---|---|---|---|---|
| `draft` | Never (`404`) | Excluded | Visible (`/admin/resources/[id]/preview`) | `resource-drafts` (private) |
| `scheduled` (future `published_at > now()`) | Never (`404`) until timestamp passes | Excluded until due | Visible | `resource-assets` (promoted at schedule) |
| `scheduled` (due `published_at <= now()`) | **Publicly visible** if category is active | Included | Visible | `resource-assets` |
| `published` (`published_at <= now()`) | **Publicly visible** if category is active | Included | Visible | `resource-assets` |
| `archived` | Never (`404`); historical analytics kept | Excluded | Visible | Unchanged |

---

## 2. Publication Validation & Side Effects

- Transitioning to `published` or `scheduled` requires:
  - `tagline` (>= 3 chars), `summary` (>= 10 chars), and valid `published_at` (future required when scheduling).
  - Matching non-empty `logo_alt` / `cover_image_alt` (>= 3 chars) whenever images are attached.
- Any media still in `resource-drafts` is copied into `resource-assets` on publish/schedule (`promoteImageIfPublishing()`).
- Assigning a resource to an inactive category automatically suppresses public visibility via `public.public_resources` (`JOIN resource_categories c ON c.is_active = true`), without deleting the resource.
- Every creation, update, status transition, and duplication triggers `revalidateResourcePaths()` for `/resources`, `/resources/[slug]`, `/resources/category/[slug]`, `/sitemap.xml`, and `/admin`.

---

## 3. Duplication Semantics

`duplicateResourceAction(id)`:
- Allocates a new UUID and unique draft slug (`<slug>-copy` or `-copy-N`).
- Copies editorial review, experience note, pricing, category, and media references.
- Resets `status = 'draft'`, `published_at = null`, `archived_at = null`, `is_featured = false`.
- Does **not** duplicate private `resource_links` or historical `resource_views` / `resource_clicks` / `admin_audit_logs`.
