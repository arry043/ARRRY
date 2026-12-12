import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ServiceCategory } from '@/config/services';
import { getServiceIcon } from '@/components/services/service-icons';
import { Badge } from '@/components/ui/Badge';
import { IconWrapper } from '@/components/ui/IconWrapper';
import { cn } from '@/lib/utils';

export interface ServiceCardProps {
  service: ServiceCategory;
  ctaLabel?: string;
  showIndex?: boolean;
  className?: string;
}

export function ServiceCard({
  service,
  ctaLabel = 'Explore service',
  showIndex = true,
  className,
}: ServiceCardProps) {
  const Icon = getServiceIcon(service.slug);

  return (
    <Link
      href={service.route}
      className={cn(
        'group flex h-full flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white p-5 transition-[border-color,box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 sm:p-6',
        className,
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <IconWrapper variant="subtle" size="sm">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </IconWrapper>
            {showIndex && (
              <span className="font-mono text-xs font-medium text-[var(--color-muted)]">
                {service.id}
              </span>
            )}
          </div>
          {service.isCore ? (
            <Badge variant="primary" dot>
              Core
            </Badge>
          ) : (
            <ArrowUpRight
              className="h-4 w-4 text-[var(--color-muted)] transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-primary)]"
              aria-hidden="true"
            />
          )}
        </div>

        <h3 className="mt-4 text-lg font-medium leading-snug text-[var(--color-charcoal)] transition-colors group-hover:text-[var(--color-primary)]">
          {service.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-slate)]">
          {service.shortDescription}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-1.5 border-t border-[var(--color-border)] pt-4 text-xs font-medium text-[var(--color-primary)]">
        <span>{ctaLabel}</span>
        <ArrowUpRight
          className="h-3.5 w-3.5 transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
