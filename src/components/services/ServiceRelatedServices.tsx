import { getRelatedServices, type ServiceSlug } from '@/config/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { ServiceCard } from '@/components/services/ServiceCard';

export interface ServiceRelatedServicesProps {
  currentSlug: ServiceSlug;
}

export function ServiceRelatedServices({
  currentSlug,
}: ServiceRelatedServicesProps) {
  const related = getRelatedServices(currentSlug);
  if (related.length === 0) return null;

  return (
    <Section surface="white" spacing="lg">
      <Container>
        <div className="max-w-2xl">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
            Complementary Capabilities
          </p>
          <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
            Related services that pair well with this work
          </h2>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            Digital products rarely live in isolation. Explore adjacent ARRRY
            engineering capabilities.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((service) => (
            <ServiceCard key={service.slug} service={service} showIndex={false} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
