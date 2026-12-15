import Image from 'next/image';
import type { BlogContentBlock } from '@/lib/content/blog-schema';
import { RichInlineText } from './RichInlineText';

export function BlogContentRenderer({
  blocks,
}: {
  blocks: readonly BlogContentBlock[];
}) {
  return (
    <div className="space-y-6 text-base leading-relaxed text-[var(--color-charcoal)]">
      {blocks.map((block, index) => {
        const key = `block-${index}`;

        switch (block.type) {
          case 'paragraph':
            return (
              <p key={key} className="text-[1.0625rem] leading-[1.75] text-[var(--color-slate)]">
                <RichInlineText text={block.text} />
              </p>
            );

          case 'heading':
            if (block.level === 2) {
              return (
                <h2
                  key={key}
                  id={block.id}
                  className="scroll-mt-24 pt-4 text-2xl font-normal tracking-tight text-[var(--color-charcoal)] sm:text-[1.75rem]"
                >
                  {block.text}
                </h2>
              );
            }
            return (
              <h3
                key={key}
                id={block.id}
                className="scroll-mt-24 pt-2 text-xl font-normal tracking-tight text-[var(--color-charcoal)]"
              >
                {block.text}
              </h3>
            );

          case 'list': {
            const ListTag = block.ordered ? 'ol' : 'ul';
            return (
              <ListTag
                key={key}
                className={
                  block.ordered
                    ? 'list-decimal space-y-2.5 pl-6 text-[1.0625rem] leading-[1.7] text-[var(--color-slate)] marker:font-medium marker:text-[var(--color-primary)]'
                    : 'list-disc space-y-2.5 pl-6 text-[1.0625rem] leading-[1.7] text-[var(--color-slate)] marker:text-[var(--color-primary)]'
                }
              >
                {block.items.map((item, itemIdx) => (
                  <li key={`${key}-item-${itemIdx}`}>
                    <RichInlineText text={item} />
                  </li>
                ))}
              </ListTag>
            );
          }

          case 'blockquote':
            return (
              <blockquote
                key={key}
                className="rounded-r-[var(--radius-md)] border-l-4 border-[var(--color-primary)] bg-[var(--color-primary-subtle)] px-5 py-4"
              >
                <p className="text-base italic leading-relaxed text-[var(--color-charcoal)]">
                  “<RichInlineText text={block.quote} />”
                </p>
                {block.attribution && (
                  <footer className="mt-2 text-xs font-medium text-[var(--color-primary-deep)]">
                    — {block.attribution}
                  </footer>
                )}
              </blockquote>
            );

          case 'code':
            return (
              <figure
                key={key}
                className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-dark)] bg-[var(--color-charcoal-deep)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--color-border-dark)] px-4 py-2 text-xs text-[var(--color-muted-on-dark)]">
                  <span className="font-mono">
                    {block.filename ?? block.language}
                  </span>
                  <span className="uppercase tracking-wider text-[11px]">
                    {block.language}
                  </span>
                </div>
                <pre
                  tabIndex={0}
                  aria-label={`${block.language} code snippet`}
                  className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-white focus-visible:outline-2 focus-visible:outline-[var(--color-primary-on-dark)]"
                >
                  <code>{block.code}</code>
                </pre>
              </figure>
            );

          case 'table':
            return (
              <div
                key={key}
                className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white"
              >
                <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                  <thead className="border-b border-[var(--color-border)] bg-[var(--color-soft-white)]">
                    <tr>
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={`${key}-h-${hIdx}`}
                          scope="col"
                          className="px-4 py-3 font-medium text-[var(--color-charcoal)]"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {block.rows.map((row, rIdx) => (
                      <tr key={`${key}-r-${rIdx}`}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={`${key}-r-${rIdx}-c-${cIdx}`}
                            className="px-4 py-3 align-top text-[var(--color-slate)]"
                          >
                            <RichInlineText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'image':
            return (
              <figure
                key={key}
                className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)]"
              >
                <div className="relative aspect-video w-full">
                  <Image
                    src={block.src}
                    alt={block.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 768px"
                    className="object-cover"
                  />
                </div>
                {block.caption && (
                  <figcaption className="border-t border-[var(--color-border)] bg-white px-4 py-2.5 text-xs text-[var(--color-muted)]">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );

          case 'callout':
            return (
              <aside
                key={key}
                aria-label={block.title}
                className="rounded-[var(--radius-md)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-5"
              >
                <p className="text-sm font-medium text-[var(--color-primary-deep)]">
                  {block.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-charcoal)]">
                  <RichInlineText text={block.text} />
                </p>
              </aside>
            );
        }
      })}
    </div>
  );
}
