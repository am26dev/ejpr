import {
  CheckCircle2,
  CircleDot,
  MessageSquare,
  Paperclip,
  Star,
  Timer,
  UserCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { formatDateTime } from '@/lib/utils';

const EVENT_ICONS: Record<string, LucideIcon> = {
  CRIADO: CircleDot,
  ESTADO: CheckCircle2,
  ATRIBUICAO: UserCheck,
  PRIORIDADE: Timer,
  COMENTARIO: MessageSquare,
  ANEXO: Paperclip,
  SLA: Timer,
  AVALIACAO: Star,
};

export function TicketTimeline({
  events,
}: {
  events: Array<{
    id: string;
    type: string;
    message: string;
    createdAt: Date;
    actor: { name: string } | null;
  }>;
}) {
  if (events.length === 0) {
    return <p className="px-6 py-8 text-center text-sm text-neutral-500">Sem registos.</p>;
  }

  return (
    <ol className="relative space-y-6 px-6 py-6 before:absolute before:top-8 before:bottom-8 before:left-[27px] before:w-px before:bg-neutral-200">
      {events.map((event) => {
        const Icon = EVENT_ICONS[event.type] ?? CircleDot;
        return (
          <li key={event.id} className="relative flex gap-4">
            <span className="z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 ring-4 ring-white">
              <Icon className="h-3.5 w-3.5 text-brand-700" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm leading-relaxed text-neutral-700">{event.message}</p>
              <p className="mt-1 text-xs text-neutral-400">
                {formatDateTime(event.createdAt)}
                {event.actor && ` · ${event.actor.name}`}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
