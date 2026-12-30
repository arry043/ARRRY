import { NextRequest, NextResponse } from 'next/server';
import { AppError } from '@/lib/errors';
import { exportEarningsCsvAction } from '@/lib/server/admin-earnings';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const csv = await exportEarningsCsvAction({
      status: sp.get('status') ?? undefined,
      programId: sp.get('programId') ?? undefined,
      currency: sp.get('currency') ?? undefined,
    });
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="arrry-affiliate-earnings.csv"',
        'Cache-Control': 'no-store, private, max-age=0',
      },
    });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: 'Export unavailable' }, { status: 500 });
  }
}
