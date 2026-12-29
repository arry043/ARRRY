import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  ALLOWED_CTA_PLACEMENTS,
  extractReferrerHost,
  isAutomatedUserAgent,
  isPrefetchRequest,
} from '@/lib/analytics/resources-analytics';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

export const dynamic = 'force-dynamic';

const PRIVATE_REDIRECT_HEADERS = {
  'Cache-Control': 'no-store, private, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow',
} as const;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const features = getResourcesFeatureConfig();

  if (!features.resourcesEnabled) {
    return NextResponse.redirect(new URL('/resources', request.url), {
      status: 307,
      headers: PRIVATE_REDIRECT_HEADERS,
    });
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(new URL('/resources', request.url), {
      status: 307,
      headers: PRIVATE_REDIRECT_HEADERS,
    });
  }

  const { data: resource } = await supabase
    .from('public_resources')
    .select('id')
    .eq('slug', slug)
    .maybeSingle();

  if (!resource?.id) {
    return NextResponse.redirect(new URL('/resources', request.url), {
      status: 307,
      headers: PRIVATE_REDIRECT_HEADERS,
    });
  }

  const { data: links } = await supabase
    .from('public_resource_links')
    .select('id, link_type, url, is_affiliate, allows_redirect, is_primary, sort_order')
    .eq('resource_id', resource.id)
    .order('sort_order', { ascending: true });

  const safeLinks = (links ?? []).filter(
    (l) => typeof l.url === 'string' && l.url.startsWith('https://'),
  );

  // Use affiliate link ONLY if globally enabled AND programme allows redirect; otherwise fall back safely
  const eligibleAff = features.affiliateLinksEnabled
    ? safeLinks.find((l) => l.is_affiliate && l.allows_redirect)
    : undefined;
  const fallback =
    safeLinks.find((l) => l.link_type === 'official_website') ??
    safeLinks.find((l) => l.link_type === 'documentation') ??
    safeLinks.find((l) => l.link_type === 'github_repo');

  const selected = eligibleAff ?? fallback;

  if (!selected?.url || !selected.id || !selected.link_type) {
    return NextResponse.redirect(new URL(`/resources/${slug}`, request.url), {
      status: 307,
      headers: PRIVATE_REDIRECT_HEADERS,
    });
  }

  // Record click when analytics enabled and not automated/prefetch
  if (
    features.analyticsEnabled &&
    !isPrefetchRequest(request.headers) &&
    !isAutomatedUserAgent(request.headers.get('user-agent'))
  ) {
    const sp = request.nextUrl.searchParams;
    const rawPlacement = sp.get('placement') ?? 'primary_cta';
    const placement = (ALLOWED_CTA_PLACEMENTS as readonly string[]).includes(rawPlacement)
      ? rawPlacement
      : 'primary_cta';

    try {
      await supabase.rpc('record_resource_click', {
        p_resource_id: resource.id,
        p_resource_link_id: selected.id,
        p_link_type: selected.link_type,
        p_cta_placement: placement,
        p_utm_source: sp.get('utm_source')?.slice(0, 100) || undefined,
        p_utm_medium: sp.get('utm_medium')?.slice(0, 100) || undefined,
        p_utm_campaign: sp.get('utm_campaign')?.slice(0, 120) || undefined,
        p_utm_content: sp.get('utm_content')?.slice(0, 120) || undefined,
        p_utm_term: sp.get('utm_term')?.slice(0, 120) || undefined,
        p_referrer_host: extractReferrerHost(request.headers.get('referer')) ?? undefined,
        p_is_affiliate: Boolean(selected.is_affiliate && features.affiliateLinksEnabled),
        p_event_id: randomUUID(),
      });
    } catch {
      // Never block redirect if analytics fails
    }
  }

  return NextResponse.redirect(selected.url, {
    status: 307,
    headers: PRIVATE_REDIRECT_HEADERS,
  });
}
