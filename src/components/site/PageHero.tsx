import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

import { Container } from '@/components/ui/Section';

export type Crumb = { label: string; href?: string };

/**
 * Cabeçalho comum às páginas interiores: migalhas de pão, título e descrição
 * sobre o verde institucional.
 */
export function PageHero({
  title,
  description,
  crumbs = [],
  children,
}: {
  title: string;
  description?: string;
  crumbs?: Crumb[];
  children?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden bg-brand-950 pt-12 pb-16 text-white sm:pt-16 sm:pb-20">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-800/40 blur-3xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-lime-accent/10 blur-3xl"
      />

      <Container className="relative">
        <nav aria-label="Migalhas de pão" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-400">
            <li>
              <Link href="/" className="transition hover:text-lime-accent">
                Início
              </Link>
            </li>
            {crumbs.map((crumb) => (
              <li key={crumb.label} className="flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3 text-neutral-600" aria-hidden />
                {crumb.href ? (
                  <Link href={crumb.href} className="transition hover:text-lime-accent">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-neutral-200">{crumb.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <h1 className="max-w-4xl text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        {description && (
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-neutral-300 sm:text-base">
            {description}
          </p>
        )}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </div>
  );
}
