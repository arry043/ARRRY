import { notFound } from 'next/navigation';
import { QueryDetailClient } from '@/components/admin/queries/QueryDetailClient';
import { getQueryDetail } from '@/lib/server/admin-queries';

export const dynamic = 'force-dynamic';

export default async function AdminQueryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const composeDefaultOpen = sp.compose === 'reply';

  const detail = await getQueryDetail(id);
  if (!detail) {
    notFound();
  }

  return (
    <QueryDetailClient
      query={detail.query}
      messages={detail.messages}
      notes={detail.notes}
      activity={detail.activity}
      followups={detail.followups}
      outbox={detail.outbox}
      templates={detail.templates}
      composeDefaultOpen={composeDefaultOpen}
    />
  );
}
