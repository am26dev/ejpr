import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * Etiqueta de estado. Aceita `className` completo para reutilizar os mapas de
 * cor definidos em `src/lib/constants.ts` (estados de ticket, prioridades, etc.).
 */
export function Badge({
  children,
  className,
  dot = false,
}: {
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset whitespace-nowrap',
        className ?? 'bg-neutral-100 text-neutral-700 ring-neutral-500/20',
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}
