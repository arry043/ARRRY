import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Skeleton } from '@/components/ui/Skeleton';

export default function ResourcesLoading() {
  return (
    <main className="bg-white">
      <Section surface="white" spacing="lg" className="border-b border-[var(--color-border)]">
        <Container>
          <Skeleton className="h-6 w-28" />
          <Skeleton className="mt-4 h-12 w-96 max-w-full" />
          <Skeleton className="mt-4 h-5 w-full max-w-xl" />
        </Container>
      </Section>
      <Section surface="soft" spacing="lg" bordered>
        <Container>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 w-full rounded-[var(--radius-lg)]" />
            ))}
          </div>
        </Container>
      </Section>
    </main>
  );
}
