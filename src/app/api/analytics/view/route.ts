import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  analyticsViewPayloadSchema,
  extractReferrerHost,
  isAutomatedUserAgent,
  isPrefetchRequest,
} from '@/lib/analytics/resources-analytics';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const features = getResourcesFeatureConfig();
  if (!features.resourcesEnabled || !features.analyticsEnabled) {
    return NextResponse.json({ ok: false, ignored: 'disabled' }, { status: 202 });
  }

  if (
    isPrefetchRequest(request.headers) ||
    isAutomatedUserAgent(request.headers.get('user-agent'))
  ) {
    return NextResponse.json({ ok: false, ignored: 'automated' }, { status: 202 });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, 'utf8') > 4096) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = analyticsViewPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ ok: false }, { status: 202 });
  }

  const d = parsed.data;
  const referrerHost = extractReferrerHost(request.headers.get('referer'));

  try {
    const { data: recorded } = await supabase.rpc('record_resource_view', {
      p_resource_id: d.resourceId,
      p_page_type: d.pageType,
      p_source: d.utmSource ?? undefined,
      p_medium: d.utmMedium ?? undefined,
      p_campaign: d.utmCampaign ?? undefined,
      p_utm_content: d.utmContent ?? undefined,
      p_utm_term: d.utmTerm ?? undefined,
      p_referrer_host: referrerHost ?? undefined,
      p_event_id: d.eventId ?? randomUUID(),
    });
    return NextResponse.json({ ok: Boolean(recorded) }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 202 });
  }
}
