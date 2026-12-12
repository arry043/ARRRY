import Image from 'next/image';
import { brand } from '@/config/brand';
import { cn } from '@/lib/utils';

export interface LogoProps {
  /** 'full' includes the arrow mark + ARRRY wordmark; 'mark' renders only the arrow mark. */
  variant?: 'full' | 'mark';
  /** Surface context. On 'dark', renders a crisp white plate to preserve original logo colors and contrast. */
  surface?: 'light' | 'dark';
  /** Visual size preset. */
  size?: 'sm' | 'md' | 'lg';
  priority?: boolean;
  className?: string;
}

const sizeMap = {
  full: {
    sm: 'h-9 w-9',
    md: 'h-11 w-11',
    lg: 'h-16 w-16',
  },
  mark: {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
    lg: 'h-12 w-12',
  },
} as const;

export function Logo({
  variant = 'full',
  surface = 'light',
  size = 'md',
  priority = false,
  className,
}: LogoProps) {
  const src = variant === 'full' ? brand.assets.logoFull : brand.assets.logoMark;
  const dims =
    variant === 'full'
      ? brand.assets.logoDimensions.full
      : brand.assets.logoDimensions.mark;

  const image = (
    <Image
      src={src}
      alt={`${brand.name} — ${brand.tagline}`}
      width={dims.width}
      height={dims.height}
      priority={priority}
      className={cn('object-contain select-none', sizeMap[variant][size], className)}
    />
  );

  if (surface === 'dark') {
    return (
      <span className="inline-flex items-center justify-center rounded-[var(--radius-md)] bg-white p-1.5 shadow-[var(--shadow-card)]">
        {image}
      </span>
    );
  }

  return <span className="inline-flex items-center justify-center">{image}</span>;
}
