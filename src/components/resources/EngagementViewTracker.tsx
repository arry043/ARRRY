'use client';

import { useEffect, useRef } from 'react';

export function EngagementViewTracker({
  eventType,
  entityId,
  resourceId,
  analyticsEnabled,
}: {
  eventType: 'collection_view' | 'offer_view';
  entityId: string;
  resourceId?: string | null;
  analyticsEnabled: boolean;
}) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (!analyticsEnabled || sentRef.current) return;
    sentRef.current = true;

    const eventId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : undefined;
    if (!eventId) return;

    try {
      void fetch('/api/analytics/engagement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType,
          entityId,
          resourceId: resourceId ?? null,
          eventId,
        }),
        keepalive: true,
      });
    } catch {
      // Analytics errors must never affect reading experience
    }
  }, [analyticsEnabled, entityId, eventType, resourceId]);

  return null;
}
