import { parseSafeMarkdown, tokenizeInlineMarkdown } from '@/lib/resources/markdown';

function InlineTokens({ text }: { text: string }) {
  const tokens = tokenizeInlineMarkdown(text);
  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-[var(--color-charcoal)]">
              {tok.text}
            </strong>
          );
        }
        if (tok.type === 'italic') {
          return <em key={idx}>{tok.text}</em>;
        }
        if (tok.type === 'code') {
          return (
            <code
              key={idx}
              className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--color-charcoal)]"
            >
              {tok.text}
            </code>
          );
        }
        if (tok.type === 'link' && tok.href) {
          const isExternal = tok.href.startsWith('https://');
          return (
            <a
              key={idx}
              href={tok.href}
              {...(isExternal
                ? { target: '_blank', rel: 'nofollow noopener noreferrer' }
                : {})}
              className="font-medium text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-hover)]"
            >
              {tok.text}
            </a>
          );
        }
        return <span key={idx}>{tok.text}</span>;
      })}
    </>
  );
}

export function SafeMarkdown({ content }: { content: string }) {
  const blocks = parseSafeMarkdown(content);

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-[var(--color-slate)]">
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          if (block.level === 2) {
            return (
              <h3
                key={idx}
                className="pt-2 text-lg font-semibold tracking-tight text-[var(--color-charcoal)]"
              >
                <InlineTokens text={block.text} />
              </h3>
            );
          }
          return (
            <h4
              key={idx}
              className="pt-1 text-base font-semibold text-[var(--color-charcoal)]"
            >
              <InlineTokens text={block.text} />
            </h4>
          );
        }

        if (block.type === 'list') {
          const Tag = block.ordered ? 'ol' : 'ul';
          return (
            <Tag
              key={idx}
              className={`space-y-1.5 pl-5 ${block.ordered ? 'list-decimal' : 'list-disc'}`}
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>
                  <InlineTokens text={item} />
                </li>
              ))}
            </Tag>
          );
        }

        if (block.type === 'code') {
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)] p-4 font-mono text-xs leading-relaxed text-white"
            >
              <code>{block.code}</code>
            </pre>
          );
        }

        return (
          <p key={idx}>
            <InlineTokens text={block.text} />
          </p>
        );
      })}
    </div>
  );
}
