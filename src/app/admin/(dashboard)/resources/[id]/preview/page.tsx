import { notFound } from 'next/navigation';
import { Eye } from 'lucide-react';
import {
  EXPERIENCE_DESCRIPTIONS,
  EXPERIENCE_LABELS,
  PRICING_LABELS,
  utcIsoToIstLocalInput,
} from '@/lib/resources/schema';
import { getAdminResourceById } from '@/lib/server/admin-resources';
import { listAdminCategoriesWithCounts } from '@/lib/server/admin-categories';
import { SafeMarkdown } from '@/components/resources/SafeMarkdown';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { StatusBadge, type ResourceStatus } from '@/components/admin/ui/StatusBadge';

export const dynamic = 'force-dynamic';

export default async function PrivateResourcePreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [record, categories] = await Promise.all([
    getAdminResourceById(id),
    listAdminCategoriesWithCounts(),
  ]);

  if (!record) {
    notFound();
  }

  const r = record.row;
  const category = categories.find((c) => c.id === r.category_id);

  return (
    <div className="space-y-6">
      {/* Private Preview Banner */}
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] px-4 py-3 text-sm text-[var(--color-warning)]"
      >
        <div className="flex items-center gap-2 font-medium">
          <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Private preview — This resource is not publicly visible unless published and scheduled time is reached.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={r.status as ResourceStatus} />
          <ButtonLink href={`/admin/resources/${r.id}/edit`} variant="outline" size="sm">
            Back to editor
          </ButtonLink>
        </div>
      </div>

      {/* Preview Body */}
      <Card variant="standard" padding="lg" className="space-y-6 rounded-[var(--radius-lg)] bg-white">
        <div className="flex flex-wrap items-start gap-4">
          {record.logoPreviewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={record.logoPreviewUrl}
              alt={r.logo_alt ?? r.title}
              className="h-14 w-14 rounded-[var(--radius-md)] border border-[var(--color-border)] object-contain p-1"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] font-mono text-base font-semibold text-[var(--color-primary)]">
              {r.title.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {category && <Badge variant="primary">{category.name}</Badge>}
              <Badge variant="neutral">
                {PRICING_LABELS[r.pricing_model as keyof typeof PRICING_LABELS] ?? r.pricing_model}
              </Badge>
              <Badge variant="status">
                {EXPERIENCE_LABELS[r.experience_level as keyof typeof EXPERIENCE_LABELS] ?? r.experience_level}
              </Badge>
            </div>
            <h1 className="text-display-md text-[var(--color-charcoal)]">{r.title}</h1>
            {r.tagline && <p className="text-body-md text-[var(--color-slate)]">{r.tagline}</p>}
          </div>
        </div>

        {record.coverPreviewUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={record.coverPreviewUrl}
            alt={r.cover_image_alt ?? r.title}
            className="max-h-[360px] w-full rounded-[var(--radius-md)] border border-[var(--color-border)] object-cover"
          />
        )}

        {r.summary && (
          <div className="space-y-1">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Overview
            </h2>
            <p className="text-base leading-relaxed text-[var(--color-charcoal)]">{r.summary}</p>
          </div>
        )}

        {r.personal_recommendation && (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-4">
            <h2 className="text-sm font-semibold text-[var(--color-primary-deep)]">
              Personal Recommendation
            </h2>
            <p className="mt-1 text-sm text-[var(--color-charcoal)]">
              {r.personal_recommendation}
            </p>
            <p className="mt-2 text-xs text-[var(--color-slate)]">
              {EXPERIENCE_DESCRIPTIONS[r.experience_level as keyof typeof EXPERIENCE_DESCRIPTIONS]}
              {r.experience_note ? ` — ${r.experience_note}` : ''}
            </p>
          </div>
        )}

        {r.review_body && (
          <div className="space-y-2 border-t border-[var(--color-border)] pt-4">
            <h2 className="text-base font-semibold text-[var(--color-charcoal)]">
              Full Review
            </h2>
            <SafeMarkdown content={r.review_body} />
          </div>
        )}

        {(r.pros.length > 0 || r.cons.length > 0) && (
          <div className="grid grid-cols-1 gap-4 border-t border-[var(--color-border)] pt-4 md:grid-cols-2">
            {r.pros.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-[var(--color-primary)]">Pros</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--color-slate)]">
                  {r.pros.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </div>
            )}
            {r.cons.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-[var(--color-danger)]">Limitations</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--color-slate)]">
                  {r.cons.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="border-t border-[var(--color-border)] pt-3 font-mono text-xs text-[var(--color-muted)]">
          Published / Scheduled (IST): {utcIsoToIstLocalInput(r.published_at) || 'Unset'}
        </div>
      </Card>
    </div>
  );
}
