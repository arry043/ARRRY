# 08 — Environment Separation

| Boundary | Production (`main` / `arrry.in`) | Preview (`feat/admin`) | Local Preview (`.env.preview.local`) | Local Dev / CI |
| --- | --- | --- | --- | --- |
| `RESOURCES_ENABLED` | Unset (`false` default) | `true` (branch `feat/admin` only) | `true` (Git-ignored) | `false` or isolated local Docker |
| `AFFILIATE_LINKS_ENABLED` | Unset (`false`) | `false` | `false` | `false` |
| `RESOURCE_ANALYTICS_ENABLED` | Unset (`false`) | `false` | `false` | `false` |
| `ADMIN_USER_ID` | Unset | Owner UUID (Secret) | Owner UUID | Disposable test UUID |
| `AUTH_RATE_LIMIT_SECRET` | Unset | Server-only Secret | Local preview secret | Test secret / memory fallback |
| Vercel Deployment Protection | Public (`arrry.in`) | Vercel Authentication enabled | Localhost `127.0.0.1` | Localhost |
