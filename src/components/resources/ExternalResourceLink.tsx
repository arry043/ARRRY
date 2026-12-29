'use client';

import { ArrowUpRight } from 'lucide-react';
import { buttonSizeClasses, buttonVariantClasses } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export interface ExternalResourceLinkProps {
  resourceId: string;
  resourceSlug: string;
  linkId: string;
  linkType: string;
  destinationUrl: string;
  label: string;
  isAffiliate: boolean;
  trackingMode: 'redirect' | 'direct' | 'none';
  analyticsEnabled: boolean;
  placement: string;
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
    content?: string;
    term?: string;
  };
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ExternalResourceLink({
  resourceId,
  resourceSlug,
  linkId,
  linkType,
  destinationUrl,
  label,
  isAffiliate,
  trackingMode,
  analyticsEnabled,
  placement,
  utm,
  variant = 'primary',
  size = 'md',
  className,
}: ExternalResourceLinkProps) {
  const useTrackedRedirect = isAffiliate && trackingMode === 'redirect';

  const href = useTrackedRedirect
    ? (() => {
        const params = new URLSearchParams({ placement });
        if (utm?.source) params.set('utm_source', utm.source);
        if (utm?.medium) params.set('utm_medium', utm.medium);
        if (utm?.campaign) params.set('utm_campaign', utm.campaign);
        if (utm?.content) params.set('utm_content', utm.content);
        if (utm?.term) params.set('utm_term', utm.term);
        return `/go/${encodeURIComponent(resourceSlug)}?${params.toString()}`;
      })()
    : destinationUrl;

  function handleClick() {
    // Never double-record when routing through /go/[slug] (redirect handler logs server-side)
    if (useTrackedRedirect || !analyticsEnabled) return;

    const payload = JSON.stringify({
      resourceId,
      linkId,
      linkType,
      placement,
      utmSource: utm?.source,
      utmMedium: utm?.medium,
      utmCampaign: utm?.campaign,
      utmContent: utm?.content,
      utmTerm: utm?.term,
      eventId: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : undefined,
    });

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/analytics/click', blob);
      } else {
        void fetch('/api/analytics/click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        });
      }
    } catch {
      // Analytics errors must never block navigation
    }
  }

  return (
    <a
      href={href}
      target="_blank"
      rel={isAffiliate ? 'sponsored nofollow noopener' : 'noopener noreferrer'}
      onClick={handleClick}
      className={cn(
        'inline-flex items-center justify-center rounded-[var(--radius-xs)] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2',
        buttonVariantClasses[variant],
        buttonSizeClasses[size],
        className,
      )}
    >
      <span>{label}</span>
      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </a>
  );
}
