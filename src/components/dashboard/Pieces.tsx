import Link from 'next/link';
import type { ReactNode } from 'react';

import { DashboardIcon } from '@/components/dashboard/DashboardIcon';
import { cn } from '@/lib/utils';

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </header>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'default',
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: string;
  tone?: 'default' | 'accent' | 'danger' | 'dark';
  href?: string;
}) {
  const content = (
    <div
      className={cn(
        'flex h-full flex-col rounded-2xl border p-6 transition',
        tone === 'default' && 'border-neutral-200 bg-white',
        tone === 'accent' && 'border-lime-accent-dark/20 bg-lime-accent',
        tone === 'danger' && 'border-rose-200 bg-rose-50',
        tone === 'dark' && 'border-brand-900 bg-brand-950 text-white',
        href && 'hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-900/5',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={cn(
            'text-xs font-semibold tracking-wide uppercase',
            tone === 'dark' ? 'text-neutral-400' : 'text-neutral-500',
            tone === 'accent' && 'text-brand-900/70',
          )}
        >
          {label}
        </p>
        <DashboardIcon
          name={icon}
          className={cn(
            'h-4 w-4 shrink-0',
            tone === 'default' && 'text-neutral-400',
            tone === 'accent' && 'text-brand-900',
            tone === 'danger' && 'text-rose-500',
            tone === 'dark' && 'text-lime-accent',
          )}
        />
      </div>

      <p
        className={cn(
          'mt-3 text-3xl font-bold',
          tone === 'default' && 'text-brand-950',
          tone === 'accent' && 'text-brand-950',
          tone === 'danger' && 'text-rose-700',
          tone === 'dark' && 'text-white',
        )}
      >
        {value}
      </p>
      {hint && (
        <p
          className={cn(
            'mt-1.5 text-xs leading-snug',
            tone === 'dark' ? 'text-neutral-400' : 'text-neutral-500',
            tone === 'accent' && 'text-brand-900/70',
            tone === 'danger' && 'text-rose-600',
          )}
        >
          {hint}
        </p>
      )}
    </div>
  );

  return href ? (
    <Link href={href} className="block h-full">
      {content}
    </Link>
  ) : (
    content
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('rounded-2xl border border-neutral-200 bg-white', className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-6 py-4">
          <div>
            {title && <h2 className="text-base font-bold text-brand-950">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-neutral-500">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function EmptyState({
  icon = 'inbox',
  title,
  description,
  action,
}: {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100">
        <DashboardIcon name={icon} className="h-6 w-6 text-neutral-400" />
      </span>
      <h3 className="mt-5 text-base font-bold text-brand-950">{title}</h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-600">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Contentor de tabela com deslocamento horizontal em ecrãs estreitos. */
export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cn(
        'border-b border-neutral-200 px-6 py-3 text-xs font-semibold tracking-wide text-neutral-500 uppercase',
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <td className={cn('border-b border-neutral-100 px-6 py-4 align-middle', className)}>
      {children}
    </td>
  );
}
