# 03 — Production Environment

Configured on Vercel project `arrry` (`prj_BmED8cSsI62ueGzaCs8fNSCie66Y`, **Production** scope):

| Variable | Stage One | Stage Two (Final) | Type | Scope |
| --- | --- | --- | --- | --- |
| `RESOURCES_ENABLED` | `false` | `true` | Secret | Production |
| `AFFILIATE_LINKS_ENABLED` | `false` | `false` | Secret | Production |
| `RESOURCE_ANALYTICS_ENABLED` | `false` | `false` | Secret | Production |
| `NEXT_PUBLIC_SUPABASE_URL` | Hosted URL | Hosted URL | Config | Production |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Hosted Publishable Key | Hosted Publishable Key | Config | Production |
| `ADMIN_USER_ID` | Owner UUID | Owner UUID | Secret | Production |
| `AUTH_RATE_LIMIT_SECRET` | Server-only Secret | Server-only Secret | Secret | Production |

No secret values are logged or committed. `feat/admin` Preview variables remain isolated on `Preview (feat/admin)`.
