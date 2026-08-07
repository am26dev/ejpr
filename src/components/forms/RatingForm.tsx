'use client';

import { useActionState, useState } from 'react';
import { Star } from 'lucide-react';

import { FormFeedback, SubmitButton } from '@/components/forms/Fields';
import { rateTicket } from '@/lib/actions/tickets';
import { initialFormState } from '@/lib/forms';
import { cn } from '@/lib/utils';

export function RatingForm({ ticketId }: { ticketId: string }) {
  const [state, formAction] = useActionState(rateTicket, initialFormState);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  if (state.ok) {
    return (
      <div className="p-6">
        <FormFeedback state={state} />
      </div>
    );
  }

  return (
    <form action={formAction} className="p-6">
      <input type="hidden" name="ticketId" value={ticketId} />
      <input type="hidden" name="rating" value={rating} />

      <p className="text-sm font-medium text-brand-950">
        Como classifica o atendimento neste pedido?
      </p>

      <div className="mt-4 flex gap-1.5" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            onMouseEnter={() => setHover(value)}
            aria-label={`${value} ${value === 1 ? 'estrela' : 'estrelas'}`}
            aria-pressed={rating === value}
            className="rounded-lg p-1 transition hover:scale-110"
          >
            <Star
              className={cn(
                'h-7 w-7 transition',
                (hover || rating) >= value
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-neutral-300',
              )}
            />
          </button>
        ))}
      </div>

      <label htmlFor="comment" className="field-label mt-5">
        Comentário (opcional)
      </label>
      <textarea
        id="comment"
        name="comment"
        rows={3}
        placeholder="O que correu bem? O que podíamos ter feito melhor?"
        className="field resize-y"
      />

      <div className="mt-4">
        <FormFeedback state={state} />
      </div>

      <div className="mt-4">
        <SubmitButton size="md" variant="accent">
          Enviar avaliação
        </SubmitButton>
      </div>
      {rating === 0 && (
        <p className="mt-2 text-xs text-neutral-500">Seleccione entre 1 e 5 estrelas.</p>
      )}
    </form>
  );
}
