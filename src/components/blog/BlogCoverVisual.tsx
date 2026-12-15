import Image from 'next/image';
import {
  blogCategoryRegistry,
  type BlogCategoryId,
  type BlogImageAsset,
} from '@/lib/content/blog-schema';
import { cn } from '@/lib/utils';

export interface BlogCoverVisualProps {
  coverImage?: BlogImageAsset;
  category: BlogCategoryId;
  title: string;
  priority?: boolean;
  className?: string;
}

export function BlogCoverVisual({
  coverImage,
  category,
  title,
  priority = false,
  className,
}: BlogCoverVisualProps) {
  const categoryLabel = blogCategoryRegistry[category].label;

  if (coverImage) {
    return (
      <div
        className={cn(
          'relative aspect-video w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)]',
          className,
        )}
      >
        <Image
          src={coverImage.src}
          alt={coverImage.alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[linear-gradient(135deg,#F0F8F5_0%,#FFFFFF_55%,#E5F3EF_100%)] p-5',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-70"
        style={{
          background:
            'radial-gradient(circle, rgba(0,120,98,0.16), rgba(255,255,255,0) 70%)',
        }}
      />
      <div className="relative flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--color-success-border)] bg-white/90 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider text-[var(--color-primary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
          {categoryLabel}
        </span>
        <span className="font-mono text-[11px] text-[var(--color-muted)]">
          ARRRY
        </span>
      </div>
      <div className="relative flex items-end justify-between gap-4">
        <p className="line-clamp-2 max-w-[85%] text-sm font-medium leading-snug text-[var(--color-charcoal)]">
          {title}
        </p>
        <div className="flex shrink-0 gap-1">
          <span className="h-1.5 w-6 rounded-full bg-[var(--color-primary)]" />
          <span className="h-1.5 w-2 rounded-full bg-[var(--color-primary-light)]" />
        </div>
      </div>
    </div>
  );
}
