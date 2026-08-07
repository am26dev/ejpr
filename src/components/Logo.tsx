import Link from 'next/link';

import { cn } from '@/lib/utils';

/**
 * Marca da EJPR: silhueta estilizada do território angolano com o monograma,
 * seguida do nome pontuado — a mesma leitura do logótipo original.
 */
export function Logo({
  className,
  variant = 'dark',
  href = '/',
}: {
  className?: string;
  variant?: 'dark' | 'light';
  href?: string | null;
}) {
  const mark = (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        className={cn('h-9 w-9 shrink-0', variant === 'light' ? 'text-lime-accent' : 'text-brand-900')}
      >
        <path
          fill="currentColor"
          d="M9.4 3.6c2.6-.5 5.3-.2 7.9.3 2.3.5 4.6 1.1 7 1 1.7 0 3.4-.4 5.1-.2 1.9.3 3.2 1.9 3.4 3.8.2 2-.5 3.9-1 5.8-.6 2.3-.9 4.7-.4 7 .4 2 1.4 3.9 1.6 6 .2 2.2-.6 4.5-2.2 6-1.8 1.7-4.3 2.3-6.7 2.6-3 .4-6.1.4-9 1.4-2 .7-4 1.9-6.2 1.6-2-.3-3.6-1.9-4.2-3.8-.7-2.2-.3-4.5.2-6.7.6-2.6 1.2-5.2 1-7.9-.2-2.6-1-5.1-1.2-7.7-.2-2.3.2-4.8 1.7-6.6C7.2 4.6 8.3 3.9 9.4 3.6Z"
        />
        <text
          x="20"
          y="24.5"
          textAnchor="middle"
          className="fill-white"
          style={{ font: 'bold 11px Georgia, serif', letterSpacing: '-0.5px' }}
        >
          EJPR
        </text>
      </svg>
      <span
        className={cn(
          'font-display text-2xl leading-none font-bold tracking-tight',
          variant === 'light' ? 'text-white' : 'text-brand-950',
        )}
      >
        E<span className="text-lime-accent-dark">.</span>J
        <span className="text-lime-accent-dark">.</span>P
        <span className="text-lime-accent-dark">.</span>R
      </span>
    </span>
  );

  if (!href) return mark;

  return (
    <Link href={href} aria-label="EJPR — página inicial" className="inline-flex">
      {mark}
    </Link>
  );
}
