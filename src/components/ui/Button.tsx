import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger' | 'dark';
type Size = 'sm' | 'md' | 'lg';

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-brand-900 text-white hover:bg-brand-800 focus-visible:outline-brand-900 shadow-sm shadow-brand-900/20',
  accent:
    'bg-lime-accent text-brand-950 hover:bg-lime-accent-dark focus-visible:outline-lime-accent-dark shadow-sm shadow-lime-accent/40',
  outline: 'border border-neutral-300 bg-white text-brand-950 hover:border-brand-500 hover:bg-brand-50',
  ghost: 'text-brand-900 hover:bg-brand-50',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  dark: 'bg-neutral-900 text-white hover:bg-neutral-800',
};

const SIZES: Record<Size, string> = {
  sm: 'px-4 py-2 text-xs gap-1.5',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-7 py-3.5 text-[15px] gap-2.5',
};

const BASE =
  'inline-flex items-center justify-center rounded-full font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60';

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: CommonProps & ComponentProps<'button'>) {
  return (
    <button className={cn(BASE, VARIANTS[variant], SIZES[size], className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  children,
  href,
  ...props
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link href={href} className={cn(BASE, VARIANTS[variant], SIZES[size], className)} {...props}>
      {children}
    </Link>
  );
}
