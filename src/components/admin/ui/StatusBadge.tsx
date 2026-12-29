import { Badge } from '@/components/ui/Badge';

export type ResourceStatus = 'draft' | 'scheduled' | 'published' | 'archived';

const STATUS_MAP: Record<
  ResourceStatus,
  { label: string; variant: 'success' | 'warning' | 'neutral' }
> = {
  published: { label: 'Published', variant: 'success' },
  scheduled: { label: 'Scheduled', variant: 'warning' },
  draft: { label: 'Draft', variant: 'neutral' },
  archived: { label: 'Archived', variant: 'neutral' },
};

export function StatusBadge({ status }: { status: ResourceStatus }) {
  const cfg = STATUS_MAP[status] ?? { label: status, variant: 'neutral' as const };
  return (
    <Badge variant={cfg.variant} dot>
      {cfg.label}
    </Badge>
  );
}
