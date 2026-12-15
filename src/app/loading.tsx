import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Skeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-white">
      <Section surface="white" spacing="md">
        <Container>
          <Skeleton className="h-6 w-36" rounded="pill" />
          <Skeleton className="mt-4 h-12 w-3/4 max-w-xl" />
          <Skeleton className="mt-3 h-5 w-2/3 max-w-lg" />
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <Skeleton className="h-44 w-full" rounded="md" />
            <Skeleton className="h-44 w-full" rounded="md" />
            <Skeleton className="h-44 w-full" rounded="md" />
          </div>
        </Container>
      </Section>
    </main>
  );
}
