'use client';

import { useActionState } from 'react';

import { FormFeedback, SelectField, SubmitButton } from '@/components/forms/Fields';
import { assignTicket, updateTicketStatus } from '@/lib/actions/tickets';
import { initialFormState } from '@/lib/forms';
import {
  TICKET_PRIORITY,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  type TicketStatus,
} from '@/lib/constants';

export function AssignForm({
  ticketId,
  technicians,
  currentAssignee,
  currentPriority,
}: {
  ticketId: string;
  technicians: Array<{ id: string; name: string; jobTitle: string | null }>;
  currentAssignee: string | null;
  currentPriority: string;
}) {
  const [state, formAction] = useActionState(assignTicket, initialFormState);

  return (
    <form action={formAction} className="space-y-4 p-6">
      <input type="hidden" name="ticketId" value={ticketId} />

      <SelectField
        label="Técnico responsável"
        name="assignedToId"
        defaultValue={currentAssignee ?? ''}
        placeholder="Por atribuir"
        options={technicians.map((technician) => ({
          value: technician.id,
          label: technician.jobTitle
            ? `${technician.name} — ${technician.jobTitle}`
            : technician.name,
        }))}
      />

      <SelectField
        label="Prioridade"
        name="priority"
        defaultValue={currentPriority}
        hint="Alterar a prioridade recalcula o prazo de SLA a partir da data de abertura."
        options={TICKET_PRIORITY.map((priority) => ({
          value: priority,
          label: TICKET_PRIORITY_LABELS[priority],
        }))}
      />

      <FormFeedback state={state} />

      <SubmitButton size="md">Guardar atribuição</SubmitButton>
    </form>
  );
}

export function StatusForm({
  ticketId,
  currentStatus,
  allowedStatuses,
  defaults,
}: {
  ticketId: string;
  currentStatus: string;
  /** Transições válidas a partir do estado actual, calculadas no servidor. */
  allowedStatuses: TicketStatus[];
  defaults: { resolutionNotes: string; partsUsed: string; laborHours: string };
}) {
  const [state, formAction] = useActionState(updateTicketStatus, initialFormState);

  if (allowedStatuses.length === 0) {
    return (
      <p className="px-6 py-6 text-sm text-neutral-500">
        Este pedido está {TICKET_STATUS_LABELS[currentStatus as TicketStatus]?.toLowerCase()} e não
        admite mais alterações de estado.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4 p-6">
      <input type="hidden" name="ticketId" value={ticketId} />

      <SelectField
        label="Novo estado"
        name="status"
        required
        defaultValue={allowedStatuses[0]}
        options={allowedStatuses.map((status) => ({
          value: status,
          label: TICKET_STATUS_LABELS[status],
        }))}
      />

      <div>
        <label htmlFor="resolutionNotes" className="field-label">
          Notas de resolução
        </label>
        <textarea
          id="resolutionNotes"
          name="resolutionNotes"
          rows={4}
          defaultValue={defaults.resolutionNotes}
          placeholder="O que foi diagnosticado e o que foi feito. Este texto é visível para o cliente."
          className="field resize-y"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="partsUsed" className="field-label">
            Peças utilizadas
          </label>
          <input
            id="partsUsed"
            name="partsUsed"
            defaultValue={defaults.partsUsed}
            placeholder="Ex.: unidade de imagem ciano"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="laborHours" className="field-label">
            Horas de mão-de-obra
          </label>
          <input
            id="laborHours"
            name="laborHours"
            type="number"
            step="0.25"
            min="0"
            defaultValue={defaults.laborHours}
            placeholder="1.5"
            className="field"
          />
        </div>
      </div>

      <FormFeedback state={state} />

      <SubmitButton size="md" variant="accent">
        Actualizar estado
      </SubmitButton>
    </form>
  );
}
