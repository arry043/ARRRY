'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ServiceFaqItem } from '@/content/services';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { cn } from '@/lib/utils';

export interface ServiceFAQProps {
  serviceShortName: string;
  items: readonly ServiceFaqItem[];
}

export function ServiceFAQ({ serviceShortName, items }: ServiceFAQProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <Section surface="soft" spacing="lg" bordered>
      <Container size="narrow">
        <div className="text-center">
          <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
            Questions &amp; Answers
          </p>
          <h2 className="mt-2 text-display-md text-[var(--color-charcoal)]">
            {serviceShortName} FAQ
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-body-md text-[var(--color-slate)]">
            Practical answers about scope, deliverables, existing systems, and
            how to start.
          </p>
        </div>

        <div className="mt-10 divide-y divide-[var(--color-border)] rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `service-faq-panel-${item.id}`;
            const buttonId = `service-faq-button-${item.id}`;

            return (
              <div key={item.id} className="px-5 sm:px-6">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-base font-medium text-[var(--color-charcoal)] transition-colors hover:text-[var(--color-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-inset"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        'h-4 w-4 shrink-0 text-[var(--color-slate)] transition-transform duration-[var(--duration-fast)]',
                        isOpen && 'rotate-180 text-[var(--color-primary)]',
                      )}
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="pb-5 pr-4 text-sm leading-relaxed text-[var(--color-slate)] sm:pr-8"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
