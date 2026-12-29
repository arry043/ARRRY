'use client';

import { Button } from '@/components/ui/Button';
import { StatePanel } from '@/components/ui/StatePanel';

export default function AdminDashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-12">
      <StatePanel
        variant="error"
        title="Unable to load administration overview"
        description="A temporary error occurred while loading dashboard data. The public website remains unaffected."
        action={
          <Button type="button" variant="primary" size="md" onClick={reset}>
            Try again
          </Button>
        }
      />
    </div>
  );
}
