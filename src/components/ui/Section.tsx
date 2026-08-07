import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('mx-auto w-full max-w-7xl px-5 sm:px-8', className)}>{children}</div>;
}

export function Section({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn('py-16 sm:py-24', className)}>
      <Container>{children}</Container>
    </section>
  );
}

/** Cabeçalho de secção: etiqueta, título e texto de apoio opcional à direita. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center' | 'split';
  className?: string;
}) {
  if (align === 'split') {
    return (
      <div className={cn('grid gap-6 lg:grid-cols-2 lg:items-end', className)}>
        <div>
          {eyebrow && (
            <p className="eyebrow mb-5">
              <span aria-hidden className="text-lime-accent-dark">
                ✳
              </span>
              {eyebrow}
            </p>
          )}
          <h2 className="text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">{title}</h2>
        </div>
        {description && (
          <p className="text-[15px] leading-relaxed text-neutral-600 lg:pb-2">{description}</p>
        )}
      </div>
    );
  }

  return (
    <div className={cn(align === 'center' && 'mx-auto max-w-3xl text-center', className)}>
      {eyebrow && (
        <p className="eyebrow mb-5">
          <span aria-hidden className="text-lime-accent-dark">
            ✳
          </span>
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">{title}</h2>
      {description && (
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-neutral-600">{description}</p>
      )}
    </div>
  );
}
