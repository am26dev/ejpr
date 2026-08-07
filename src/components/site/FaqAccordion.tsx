'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

import { cn } from '@/lib/utils';

type Item = { id: string; question: string; answer: string };

export function FaqAccordion({ items, defaultOpen }: { items: Item[]; defaultOpen?: string }) {
  const [open, setOpen] = useState<string | null>(defaultOpen ?? items[0]?.id ?? null);

  return (
    <div className="divide-y divide-neutral-200 overflow-hidden rounded-3xl border border-neutral-200 bg-white">
      {items.map((item) => {
        const expanded = open === item.id;
        return (
          <div key={item.id}>
            <h3>
              <button
                type="button"
                onClick={() => setOpen(expanded ? null : item.id)}
                aria-expanded={expanded}
                aria-controls={`faq-${item.id}`}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition hover:bg-cream"
              >
                <span
                  className={cn(
                    'text-[15px] font-semibold transition',
                    expanded ? 'text-brand-800' : 'text-brand-950',
                  )}
                >
                  {item.question}
                </span>
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition',
                    expanded ? 'bg-brand-900 text-white' : 'bg-neutral-100 text-brand-900',
                  )}
                >
                  {expanded ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
            </h3>

            {expanded && (
              <div id={`faq-${item.id}`} className="animate-fade-in px-6 pb-6">
                <div className="space-y-3 border-l-2 border-lime-accent pl-4 text-sm leading-relaxed text-neutral-600">
                  {item.answer.split('\n').filter(Boolean).map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
