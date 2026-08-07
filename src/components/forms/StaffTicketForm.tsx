'use client';

import { useActionState, useMemo, useState } from 'react';

import {
  FormFeedback,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from '@/components/forms/Fields';
import { createTicketAsStaff } from '@/lib/actions/tickets';
import { initialFormState } from '@/lib/forms';
import {
  SLA_HOURS,
  TICKET_CATEGORY,
  TICKET_CATEGORY_LABELS,
  TICKET_CHANNEL,
  TICKET_CHANNEL_LABELS,
  TICKET_PRIORITY,
  TICKET_PRIORITY_LABELS,
} from '@/lib/constants';

type Client = { id: string; name: string; code: string };
type Equipment = {
  id: string;
  clientId: string;
  brand: string;
  model: string;
  serialNumber: string;
};
type Technician = { id: string; name: string; jobTitle: string | null };

export function StaffTicketForm({
  clients,
  equipment,
  technicians,
}: {
  clients: Client[];
  equipment: Equipment[];
  technicians: Technician[];
}) {
  const [state, formAction] = useActionState(createTicketAsStaff, initialFormState);
  const [clientId, setClientId] = useState('');

  // A lista de equipamentos acompanha o cliente escolhido — evita associar um
  // pedido a uma máquina de outra organização.
  const clientEquipment = useMemo(
    () => equipment.filter((item) => item.clientId === clientId),
    [equipment, clientId],
  );

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Cliente"
          name="clientId"
          required
          value={clientId}
          onChange={(event) => setClientId(event.target.value)}
          placeholder="Seleccione o cliente"
          options={clients.map((client) => ({
            value: client.id,
            label: `${client.name} (${client.code})`,
          }))}
          error={state.errors?.clientId}
        />

        <SelectField
          label="Canal de entrada"
          name="channel"
          required
          defaultValue="TELEFONE"
          options={TICKET_CHANNEL.map((channel) => ({
            value: channel,
            label: TICKET_CHANNEL_LABELS[channel],
          }))}
        />
      </div>

      <SelectField
        label="Equipamento"
        name="equipmentId"
        placeholder={
          !clientId
            ? 'Seleccione primeiro o cliente'
            : clientEquipment.length === 0
              ? 'Este cliente não tem equipamentos registados'
              : 'Seleccione o equipamento'
        }
        disabled={!clientId || clientEquipment.length === 0}
        options={clientEquipment.map((item) => ({
          value: item.id,
          label: `${item.brand} ${item.model} — ${item.serialNumber}`,
        }))}
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <SelectField
          label="Tipo de pedido"
          name="category"
          required
          defaultValue="AVARIA"
          options={TICKET_CATEGORY.map((category) => ({
            value: category,
            label: TICKET_CATEGORY_LABELS[category],
          }))}
        />
        <SelectField
          label="Prioridade"
          name="priority"
          required
          defaultValue="NORMAL"
          options={TICKET_PRIORITY.map((priority) => ({
            value: priority,
            label: `${TICKET_PRIORITY_LABELS[priority]} (${SLA_HOURS[priority]}h)`,
          }))}
        />
        <SelectField
          label="Atribuir a"
          name="assignedToId"
          placeholder="Deixar por atribuir"
          options={technicians.map((technician) => ({
            value: technician.id,
            label: technician.name,
          }))}
        />
      </div>

      <TextField
        label="Assunto"
        name="subject"
        required
        placeholder="Resumo do problema relatado pelo cliente"
        error={state.errors?.subject}
      />

      <TextAreaField
        label="Descrição"
        name="description"
        required
        rows={6}
        placeholder="Registe o relato do cliente com o máximo de detalhe: sintomas, códigos de erro, quando começou."
        error={state.errors?.description}
      />

      <fieldset className="rounded-2xl bg-cream p-5">
        <legend className="px-1 text-sm font-semibold text-brand-950">
          Contacto no local (opcional)
        </legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <TextField label="Pessoa de contacto" name="onSiteContact" />
          <TextField label="Telefone" name="onSitePhone" type="tel" />
          <TextField label="Morada da intervenção" name="onSiteAddress" />
        </div>
      </fieldset>

      <FormFeedback state={state} />

      <SubmitButton variant="accent">Registar pedido</SubmitButton>
    </form>
  );
}
