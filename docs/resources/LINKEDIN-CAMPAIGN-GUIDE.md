# ARRRY Resources — LinkedIn & Social Campaign URL Builder Guide

**Tool Location:** `/admin/analytics` → **Campaign URL Builder**  
**Helper Implementation:** `buildCampaignUrl()`, `CAMPAIGN_PRESETS` (`src/lib/analytics/resources-analytics.ts`)

---

## 1. Purpose

Generate clean, consistent UTM-tagged URLs for LinkedIn posts, LinkedIn profile links, YouTube descriptions, newsletters, and social posts so every visit and outbound click attributes cleanly inside **Traffic Sources** and **Campaign Performance**.

---

## 2. Channel Presets

| Preset | `utm_source` | `utm_medium` |
|---|---|---|
| LinkedIn Post | `linkedin` | `social` |
| LinkedIn Profile | `linkedin` | `profile` |
| YouTube Description | `youtube` | `video` |
| Facebook Post | `facebook` | `social` |
| Instagram Bio | `instagram` | `profile` |
| Newsletter | `newsletter` | `email` |

---

## 3. Usage Workflow

1. Choose **Destination**: `/resources` (directory), `/resources/[slug]` (resource review), or `/resources/category/[slug]`.
2. Choose **Channel Preset** (or **Custom**) and fill `utm_campaign` (e.g. `nextjs-stack-q1`), optional `utm_content` (e.g. `carousel-slide-1`), and `utm_term`.
3. Click **Copy URL** and paste into your LinkedIn post or bio.
4. Both **Source Attribution** (`classifySource()` normalizes `linkedin` UTMs and `linkedin.com`/`lnkd.in` referrers into **LinkedIn**) and **Campaign Performance** (matching `utm_campaign` across views and `/go/[slug]` clicks) update automatically in `/admin/analytics`.
5. Never embed personal emails (`@`), tokens, or private tracking data inside UTM parameters.
