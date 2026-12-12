'use client';

import { useEffect } from 'react';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { StatePanel } from '@/components/ui/StatePanel';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Route error boundary triggered', { digest: error.digest });
  }, [error]);

  return (
    <main className="flex min-h-[60vh] items-center bg-white">
      <Section surface="white" spacing="md" className="w-full">
        <Container size="narrow">
          <StatePanel
            variant="error"
            title="Something went wrong"
            description="An unexpected issue occurred while loading this page. Please try again."
            action={
              <Button variant="primary" onClick={reset}>
                Try Again
              </Button>
            }
          />
        </Container>
      </Section>
    </main>
  );
}
