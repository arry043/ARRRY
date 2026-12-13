import { technologyEcosystem } from '@/content/home';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { StaggerGroup, StaggerItem } from '@/components/motion';

export function TechnologyCapabilities() {
  return (
    <Section surface="white" spacing="lg">
      <Container>
        <div className="max-w-2xl">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
            Technology Ecosystem
          </p>
          <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
            Tools chosen for the problem, not the trend
          </h2>
          <p className="mt-3 text-body-md text-[var(--color-slate)]">
            We build on proven web, mobile, AI, data, and cloud foundations—selecting
            the simplest stack that meets your reliability and scale goals.
          </p>
        </div>

        <StaggerGroup className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {technologyEcosystem.map((group) => (
            <StaggerItem
              key={group.category}
              className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-6"
            >
              <h3 className="text-base font-medium text-[var(--color-charcoal)]">
                {group.category}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-slate)]">
                {group.summary}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-1 font-mono text-xs text-[var(--color-charcoal)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
