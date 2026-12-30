import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getResourcesFeatureConfig } from '@/lib/supabase/config';
import { createPublicSupabaseClient } from '@/lib/supabase/public';

const BOT_PATTERN = /bot|crawler|spider|headless|slurp|bingpreview|lighthouse/i;

const engagementSchema = z.object({
  eventType: z.enum([
    'collection_view',
    'offer_view',
    'coupon_copy',
    'collection_resource_click',
    'offer_redemption_click',
  ]),
  entityId: z.string().uuid().optional().nullable(),
  resourceId: z.string().uuid().optional().nullable(),
  eventId: z.string().uuid(),
  utmSource: z.string().max(100).optional().nullable(),
  utmMedium: z.string().max(100).optional().nullable(),
  utmCampaign: z.string().max(120).optional().nullable(),
});

export async function POST(request: NextRequest) {
  const { resourcesEnabled, analyticsEnabled } = getResourcesFeatureConfig();
  if (!resourcesEnabled || !analyticsEnabled) {
    return NextResponse.json({ recorded: false, reason: 'disabled' }, { status: 202 });
  }

  const ua = request.headers.get('user-agent') ?? '';
  const purpose = request.headers.get('purpose') ?? request.headers.get('next-router-prefetch') ?? '';
  if (BOT_PATTERN.test(ua) || purpose.toLowerCase().includes('prefetch')) {
    return NextResponse.json({ recorded: false, reason: 'filtered' }, { status: 202 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const parsed = engagementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed' }, { status: 400 });
  }

  let supabase: ReturnType<typeof createPublicSupabaseClient> = null;
  try {
    supabase = createPublicSupabaseClient();
  } catch {
    supabase = null;
  }
  if (!supabase) {
    return NextResponse.json({ recorded: false }, { status: 202 });
  }

  let referrerHost: string | null = null;
  const rawRef = request.headers.get('referer');
  if (rawRef) {
    try {
      referrerHost = new URL(rawRef).hostname.slice(0, 120);
    } catch {
      referrerHost = null;
    }
  }

  const d = parsed.data;
  const { data } = await supabase.rpc('record_resource_engagement', {
    p_event_type: d.eventType,
    p_entity_id: (d.entityId ?? null) as unknown as string,
    p_resource_id: (d.resourceId ?? null) as unknown as string,
    p_event_id: d.eventId,
    p_utm_source: d.utmSource ?? undefined,
    p_utm_medium: d.utmMedium ?? undefined,
    p_utm_campaign: d.utmCampaign ?? undefined,
    p_referrer_host: referrerHost ?? undefined,
  });

  return NextResponse.json({ recorded: Boolean(data) }, { status: 200 });
}
