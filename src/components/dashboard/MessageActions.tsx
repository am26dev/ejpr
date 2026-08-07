'use client';

import { useActionState, useState } from 'react';
import { ArrowRight } from 'lucide-react';

import { FormFeedback, SubmitButton } from '@/components/forms/Fields';
import { updateMessageStatus } from '@/lib/actions/admin';
import { convertMessageToTicket } from '@/lib/actions/tickets';
import { initialFormState } from '@/lib/forms';
import { MESSAGE_STATUS, MESSAGE_STATUS_LABELS, type MessageStatus } from '@/lib/constants';

export function MessageActions({
  messageId,
  status,
  clients,
  canConvert,
}: {
  messageId: string;
  status: string;
  clients: Array<{ id: string; name: string; code: string }>;
  canConvert: boolean;
}) {
  const [convertState, convertAction] = useActionState(convertMessageToTicket, initialFormState);
  const [showConvert, setShowConvert] = useState(false);

  return (
    <div className="space-y-4 border-t border-neutral-200 bg-cream px-6 py-4">
      <div className="flex flex-wrap items-center gap-3">
        <form action={updateMessageStatus} className="flex items-center gap-2">
          <input type="hidden" name="id" value={messageId} />
          <label htmlFor={`estado-${messageId}`} className="text-xs font-medium text-neutral-600">
            Estado
          </label>
          <select
            id={`estado-${messageId}`}
            name="status"
            defaultValue={status}
            className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
          >
            {MESSAGE_STATUS.map((option) => (
              <option key={option} value={option}>
                {MESSAGE_STATUS_LABELS[option as MessageStatus]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-full bg-brand-900 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-800"
          >
            Actualizar
          </button>
        </form>

        {canConvert && clients.length > 0 && (
          <button
            type="button"
            onClick={() => setShowConvert((value) => !value)}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 bg-white px-4 py-1.5 text-xs font-semibold text-brand-900 transition hover:border-brand-500"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            Converter em ticket
          </button>
        )}
      </div>

      {showConvert && (
        <form action={convertAction} className="animate-fade-in space-y-3 rounded-xl bg-white p-4">
          <input type="hidden" name="messageId" value={messageId} />

          <p className="text-xs leading-relaxed text-neutral-600">
            Escolha o cliente a que este pedido pertence. Será criado um ticket com o conteúdo da
            mensagem e a mensagem fica marcada como convertida.
          </p>

          <div className="flex flex-wrap gap-2">
            <label htmlFor={`cliente-${messageId}`} className="sr-only">
              Cliente
            </label>
            <select
              id={`cliente-${messageId}`}
              name="clientId"
              required
              className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
            >
              <option value="">Seleccione o cliente</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name} ({client.code})
                </option>
              ))}
            </select>
            <SubmitButton size="sm" variant="accent">
              Criar ticket
            </SubmitButton>
          </div>

          <FormFeedback state={convertState} />
        </form>
      )}
    </div>
  );
}
