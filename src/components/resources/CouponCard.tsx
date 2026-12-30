'use client';

import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';

export function CouponCard({
  productName,
  offerTitle,
  couponCode,
  destinationUrl,
  redemptionInstructions,
  expiresAt,
  isAffiliateEligible,
  offerId,
  resourceId,
  analyticsEnabled = false,
}: {
  productName: string;
  offerTitle: string;
  couponCode: string | null;
  destinationUrl: string;
  redemptionInstructions?: string | null;
  expiresAt?: string | null;
  isAffiliateEligible?: boolean;
  offerId?: string;
  resourceId?: string;
  analyticsEnabled?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [copyFallback, setCopyFallback] = useState(false);

  async function handleCopy() {
    if (!couponCode) return;
    try {
      await navigator.clipboard.writeText(couponCode);
      setCopied(true);
      setCopyFallback(false);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyFallback(true);
    }

    if (analyticsEnabled && offerId) {
      fetch('/api/analytics/engagement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'coupon_copy',
          entityId: offerId,
          resourceId: resourceId ?? null,
          eventId: crypto.randomUUID(),
        }),
      }).catch(() => {});
    }
  }

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            {productName}
          </p>
          <h3 className="mt-1 text-base font-semibold text-[var(--color-charcoal)]">
            {offerTitle}
          </h3>
        </div>
        {expiresAt && (
          <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-soft-white)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--color-slate)]">
            Valid until {new Date(expiresAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
          </span>
        )}
      </div>

      {redemptionInstructions && (
        <p className="mt-2 text-sm text-[var(--color-slate)]">{redemptionInstructions}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {couponCode && (
          <div className="inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-primary)] bg-[var(--color-soft-white)] px-3 py-1.5">
            <code className="font-mono text-sm font-semibold tracking-wider text-[var(--color-charcoal)]">
              {couponCode}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy coupon code ${couponCode}`}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--color-charcoal)] border border-[var(--color-border)] hover:border-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[var(--color-slate)]" aria-hidden="true" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
        )}

        <a
          href={destinationUrl}
          target="_blank"
          rel={isAffiliateEligible ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
          className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          <span>Visit Website</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {copied ? `Coupon code ${couponCode} copied to clipboard.` : ''}
      </p>
      {copyFallback && couponCode && (
        <p className="mt-2 text-xs text-[var(--color-slate)]">
          Clipboard access is unavailable in this browser. Select and copy <code className="font-mono">{couponCode}</code> manually.
        </p>
      )}
    </div>
  );
}
