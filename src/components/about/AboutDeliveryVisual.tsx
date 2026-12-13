import { aboutContent } from '@/content/about';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { StaggerGroup, StaggerItem } from '@/components/motion';

export function AboutDeliveryVisual() {
  const { eyebrow, title, description, lanes } = aboutContent.deliveryModel;

  return (
    <Section surface="soft" spacing="lg" bordered>
      <Container>
        <div className="max-w-2xl">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
            {eyebrow}
          </p>
          <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
            {title}
          </h2>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            {description}
          </p>
        </div>

        <StaggerGroup className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {lanes.map((lane) => (
            <StaggerItem
              key={lane.stage}
              className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-6"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                  {lane.stage}
                </span>
                <p className="mt-3 text-base font-medium text-[var(--color-charcoal)]">
                  {lane.roles}
                </p>
              </div>
              <p className="mt-5 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-slate)]">
                <strong className="font-medium text-[var(--color-charcoal)]">
                  Output:{' '}
                </strong>
                {lane.outcome}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
