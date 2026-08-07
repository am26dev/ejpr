'use client';

import { useActionState } from 'react';
import { Lock, MessageSquare } from 'lucide-react';

import { FormFeedback, SubmitButton } from '@/components/forms/Fields';
import { addComment } from '@/lib/actions/tickets';
import { initialFormState } from '@/lib/forms';
import { cn, formatDateTime, initials } from '@/lib/utils';

export type Comment = {
  id: string;
  body: string;
  internal: boolean;
  createdAt: Date;
  author: { id: string; name: string; role: string };
};

export function TicketConversation({
  ticketId,
  comments,
  viewerId,
  canPostInternal,
}: {
  ticketId: string;
  comments: Comment[];
  viewerId: string;
  /** Só a equipa interna pode registar notas não visíveis ao cliente. */
  canPostInternal: boolean;
}) {
  const [state, formAction] = useActionState(addComment, initialFormState);

  return (
    <div>
      {comments.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-neutral-500">
          Ainda não há mensagens neste pedido. Escreva a primeira abaixo.
        </p>
      ) : (
        <ul className="divide-y divide-neutral-100">
          {comments.map((comment) => {
            const own = comment.author.id === viewerId;
            return (
              <li
                key={comment.id}
                className={cn('px-6 py-5', comment.internal && 'bg-amber-50/60')}
              >
                <div className="flex gap-4">
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      own ? 'bg-brand-900 text-white' : 'bg-neutral-200 text-neutral-700',
                    )}
                  >
                    {initials(comment.author.name)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-sm font-semibold text-brand-950">
                        {comment.author.name}
                        {own && <span className="ml-1.5 text-xs text-neutral-400">(você)</span>}
                      </span>
                      <span className="text-xs text-neutral-400">
                        {formatDateTime(comment.createdAt)}
                      </span>
                      {comment.internal && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                          <Lock className="h-3 w-3" aria-hidden />
                          Nota interna
                        </span>
                      )}
                    </div>

                    <div className="mt-2 space-y-2 text-sm leading-relaxed whitespace-pre-wrap text-neutral-700">
                      {comment.body}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <form action={formAction} className="border-t border-neutral-200 bg-cream p-6">
        <input type="hidden" name="ticketId" value={ticketId} />

        <label htmlFor="body" className="field-label">
          Nova mensagem
        </label>
        <textarea
          id="body"
          name="body"
          rows={4}
          required
          placeholder="Escreva a sua mensagem para a equipa…"
          className="field resize-y bg-white"
        />

        {canPostInternal && (
          <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700">
            <input
              type="checkbox"
              name="internal"
              className="h-4 w-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-500"
            />
            <Lock className="h-3.5 w-3.5 text-amber-600" aria-hidden />
            Nota interna — não visível para o cliente
          </label>
        )}

        <div className="mt-4">
          <FormFeedback state={state} />
        </div>

        <div className="mt-4">
          <SubmitButton size="md">
            <MessageSquare className="h-4 w-4" aria-hidden />
            Enviar mensagem
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
