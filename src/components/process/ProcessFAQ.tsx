'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { processFaqs } from '@/content/process';
import { cn } from '@/lib/utils';

export function ProcessFAQ() {
  const [openId, setOpenId] = useState<string | null>(processFaqs[0]?.id ?? null);

  return (
    <div className="divide-y divide-[var(--color-border)] rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white">
      {processFaqs.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `process-faq-panel-${item.id}`;
        const buttonId = `process-faq-button-${item.id}`;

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
  );
}
