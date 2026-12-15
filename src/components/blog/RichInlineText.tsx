import Link from 'next/link';
import type { ReactNode } from 'react';

function isSafeHref(href: string): boolean {
  return (
    href.startsWith('/') ||
    href.startsWith('https://') ||
    href.startsWith('http://')
  );
}

/**
 * Safely parses a restricted inline formatting subset (`**bold**`, `*italic*`,
 * `` `code` ``, and `[label](url)`) into React nodes without `dangerouslySetInnerHTML`.
 */
export function RichInlineText({ text }: { text: string }) {
  const tokenPattern =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIndex = 0;

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `tok-${keyIndex++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={key} className="font-medium text-[var(--color-charcoal)]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={key}
          className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-1.5 py-0.5 font-mono text-[0.875em] text-[var(--color-charcoal)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, rawHref] = linkMatch;
        const href = rawHref.trim();
        if (isSafeHref(href)) {
          if (href.startsWith('/')) {
            parts.push(
              <Link
                key={key}
                href={href}
                className="font-medium text-[var(--color-primary)] underline decoration-[var(--color-primary-light)] underline-offset-4 transition-colors hover:text-[var(--color-primary-hover)] hover:decoration-[var(--color-primary)]"
              >
                {label}
              </Link>,
            );
          } else {
            parts.push(
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--color-primary)] underline decoration-[var(--color-primary-light)] underline-offset-4 transition-colors hover:text-[var(--color-primary-hover)] hover:decoration-[var(--color-primary)]"
              >
                {label}
              </a>,
            );
          }
        } else {
          parts.push(label);
        }
      } else {
        parts.push(token);
      }
    } else {
      parts.push(token);
    }

    lastIndex = tokenPattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
}
