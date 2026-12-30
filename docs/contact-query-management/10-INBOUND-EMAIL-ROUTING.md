# 10 — Inbound Email Routing

- **Primary Inbound Routing**: `contact@arrry.in` configured via Cloudflare Email Routing to forward customer replies to `arifquerry@gmail.com`.
- **Preservation**: Existing domain MX records and `auth@arrry.in` authentication email remain untouched.
- **Limitation**: Automatic inbound reply ingestion back into the `/admin/queries/[id]` conversation thread requires an Email Worker or dedicated inbound subdomain webhook; outbound dashboard replies and forwarding to `arifquerry@gmail.com` operate independently.
