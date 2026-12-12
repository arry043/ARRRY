import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { Logo } from '@/components/shared/Logo';
import { Badge } from '@/components/ui/Badge';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center bg-white">
      <Section surface="white" spacing="lg" className="w-full">
        <Container size="narrow" className="text-center">
          <div className="mb-6 flex justify-center">
            <Logo variant="full" size="md" />
          </div>
          <Badge variant="neutral" className="mb-4">
            404 — Page Not Found
          </Badge>
          <h1 className="text-display-md text-[var(--color-charcoal)]">
            We couldn&apos;t find that page
          </h1>
          <p className="mx-auto mt-4 max-w-md text-body-sm text-[var(--color-slate)]">
            The requested route does not exist or has been moved. Return to the
            main page or explore our service categories.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-4.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              Return Home
            </Link>
            <Link
              href="/services"
              className="inline-flex h-10 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-4.5 text-sm font-medium text-[var(--color-charcoal)] transition-colors hover:bg-[var(--color-soft-white)]"
            >
              Browse Services
            </Link>
          </div>
        </Container>
      </Section>
    </main>
  );
}
