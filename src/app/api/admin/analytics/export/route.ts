import { NextRequest, NextResponse } from 'next/server';
import { escapeCsvCell } from '@/lib/analytics/resources-analytics';
import { requireAdminAction } from '@/lib/server/admin-auth';
import { getAdminAnalyticsData } from '@/lib/server/admin-analytics';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await requireAdminAction();
  } catch {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const sp = request.nextUrl.searchParams;
  const data = await getAdminAnalyticsData({
    preset: sp.get('preset') ?? '30d',
    from: sp.get('from') ?? undefined,
    to: sp.get('to') ?? undefined,
    resourceId: sp.get('resource') ?? undefined,
    categoryId: sp.get('category') ?? undefined,
    source: sp.get('source') ?? undefined,
    campaign: sp.get('campaign') ?? undefined,
  });

  const headers = [
    'Resource',
    'Slug',
    'Detail Views',
    'Outbound Clicks',
    'Affiliate Clicks',
    'Detail CTR (%)',
    'Range Start (UTC)',
    'Range End (UTC)',
  ];

  const rows = data.topResources.map((r) => [
    r.title,
    r.slug,
    r.detailViews,
    r.outboundClicks,
    r.affiliateClicks,
    r.detailCtr === null ? '' : r.detailCtr,
    data.rangeStartIso,
    data.rangeEndIso,
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  return new NextResponse(csvLines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="arrry-resources-analytics.csv"',
      'Cache-Control': 'no-store, private, max-age=0',
    },
  });
}
