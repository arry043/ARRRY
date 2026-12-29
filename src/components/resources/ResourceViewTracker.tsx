'use client';

import { useEffect, useRef } from 'react';

export function ResourceViewTracker({
  resourceId,
  pageType = 'detail',
  analyticsEnabled,
  utm,
}: {
  resourceId: string;
  pageType?: 'detail' | 'listing' | 'category' | 'blog_recommendation' | 'portfolio_project' | 'related_service';
  analyticsEnabled: boolean;
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
    content?: string;
    term?: string;
  };
}) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (!analyticsEnabled || sentRef.current) return;
    sentRef.current = true;

    const eventId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : undefined;

    const payload = JSON.stringify({
      resourceId,
      pageType,
      utmSource: utm?.source,
      utmMedium: utm?.medium,
      utmCampaign: utm?.campaign,
      utmContent: utm?.content,
      utmTerm: utm?.term,
      eventId,
    });

    try {
      void fetch('/api/analytics/view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      });
    } catch {
      // Analytics errors must never affect reading experience
    }
  }, [analyticsEnabled, pageType, resourceId, utm?.campaign, utm?.content, utm?.medium, utm?.source, utm?.term]);

  return null;
}
