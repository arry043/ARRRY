import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminDashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-2 border-b border-[var(--color-border)] pb-5">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-[132px] w-full rounded-[var(--radius-lg)]" />
        ))}
      </div>

      <Skeleton className="h-[140px] w-full rounded-[var(--radius-lg)]" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Skeleton className="h-[300px] w-full rounded-[var(--radius-lg)] xl:col-span-2" />
        <Skeleton className="h-[300px] w-full rounded-[var(--radius-lg)]" />
      </div>
    </div>
  );
}
