import { whyArrryItems } from '@/content/home';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { StaggerGroup, StaggerItem } from '@/components/motion';

export function WhyArrry() {
  return (
    <Section surface="soft" spacing="lg" bordered>
      <Container>
        <div className="max-w-2xl">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
            Why ARRRY
          </p>
          <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
            More Than Development. A Technology Partner.
          </h2>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            Accountable engineering focused on clarity, architectural soundness,
            and long-term reliability—coordinating specialized talent whenever a
            project requires it.
          </p>
        </div>

        <StaggerGroup className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {whyArrryItems.map((item) => (
            <StaggerItem
              key={item.number}
              className="flex flex-col border-t-2 border-[var(--color-primary)] bg-white p-6 rounded-b-[var(--radius-md)] border-x border-b border-x-[var(--color-border)] border-b-[var(--color-border)]"
            >
              <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                {item.number}
              </span>
              <h3 className="mt-3 text-lg font-medium text-[var(--color-charcoal)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-slate)]">
                {item.description}
              </p>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
