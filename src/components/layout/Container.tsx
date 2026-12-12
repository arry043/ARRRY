import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'default' | 'narrow' | 'wide' | 'prose' | 'full';
}

const maxWidths = {
  default: 'max-w-[1248px]',
  narrow: 'max-w-[1080px]',
  wide: 'max-w-[1440px]',
  prose: 'max-w-[720px]',
  full: 'max-w-none',
} as const;

export function Container({
  size = 'default',
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 sm:px-6 lg:px-8',
        maxWidths[size],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
