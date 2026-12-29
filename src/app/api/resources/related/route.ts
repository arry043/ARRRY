import { NextRequest, NextResponse } from 'next/server';
import { getPublicResourcesForContent } from '@/lib/resources/public-queries';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const blogSlug = sp.get('blog') ?? undefined;
  const projectSlug = sp.get('project') ?? undefined;
  const serviceSlug = sp.get('service') ?? undefined;

  const { resources, analyticsEnabled } = await getPublicResourcesForContent({
    blogSlug,
    projectSlug,
    serviceSlug,
  });

  return NextResponse.json(
    { ok: true, resources, analyticsEnabled },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    },
  );
}
