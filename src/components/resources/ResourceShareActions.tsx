'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function ResourceShareActions({
  canonicalUrl,
  title,
}: {
  canonicalUrl: string;
  title: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  }

  async function handleNativeShare() {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url: canonicalUrl });
      } catch {
        // User cancelled share sheet
      }
    }
  }

  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    canonicalUrl,
  )}`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleCopy}
        leftIcon={
          copied ? (
            <Check className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )
        }
      >
        {copied ? 'Link copied' : 'Copy link'}
      </Button>

      {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleNativeShare}
          leftIcon={<Share2 className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Share
        </Button>
      )}

      <a
        href={linkedInUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-white px-3 text-sm font-medium text-[var(--color-charcoal)] hover:bg-[var(--color-soft-white)]"
      >
        Share on LinkedIn
      </a>
    </div>
  );
}
