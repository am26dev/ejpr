'use client';

import { useActionState, useState } from 'react';

import {
  FormFeedback,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from '@/components/forms/Fields';
import { createTicket } from '@/lib/actions/tickets';
import { initialFormState } from '@/lib/forms';
import {
  TICKET_CATEGORY,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY,
  TICKET_PRIORITY_LABELS,
  SLA_HOURS,
} from '@/lib/constants';

type Equipment = {
  id: string;
  brand: string;
  model: string;
  serialNumber: string;
  location: string | null;
};

export function NewTicketForm({ equipment }: { equipment: Equipment[] }) {
  const [state, formAction] = useActionState(createTicket, initialFormState);
  const [priority, setPriority] = useState<string>('NORMAL');
  const [onSite, setOnSite] = useState(false);

  return (
    <form action={formAction} className="space-y-6">
      <SelectField
        label="Equipamento"
        name="equipmentId"
        placeholder={
          equipment.length > 0 ? 'Seleccione o equipamento' : 'Nenhum equipamento registado'
        }
        hint="Se o equipamento não estiver na lista, deixe em branco e indique-o na descrição."
        options={equipment.map((item) => ({
          value: item.id,
          label: `${item.brand} ${item.model} — ${item.serialNumber}${
            item.location ? ` (${item.location})` : ''
          }`,
        }))}
        error={state.errors?.equipmentId}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Tipo de pedido"
          name="category"
          required
          defaultValue="AVARIA"
          options={TICKET_CATEGORY.map((category) => ({
            value: category,
            label: TICKET_CATEGORY_LABELS[category],
          }))}
          error={state.errors?.category}
        />

        <SelectField
          label="Prioridade"
          name="priority"
          required
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          options={TICKET_PRIORITY.map((item) => ({
            value: item,
            label: `${TICKET_PRIORITY_LABELS[item]} — resposta em ${SLA_HOURS[item]}h`,
          }))}
          hint={
            priority === 'CRITICA'
              ? 'Use apenas quando a actividade estiver bloqueada. Ligue-nos também por telefone.'
              : undefined
          }
          error={state.errors?.priority}
        />
      </div>

      <TextField
        label="Assunto"
        name="subject"
        required
        maxLength={200}
        placeholder="Ex.: Riscos verticais em todas as cópias a cores"
        hint="Um resumo curto do problema."
        error={state.errors?.subject}
      />

      <TextAreaField
        label="Descrição do problema"
        name="description"
        required
        rows={7}
        placeholder={
          'Descreva o que acontece: mensagem de erro no painel, quando começou, se acontece sempre ou só em certas impressões, o que já tentou.'
        }
        hint="Códigos de erro do painel são a informação mais útil que nos pode dar."
        error={state.errors?.description}
      />

      <div className="rounded-2xl bg-cream p-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={onSite}
            onChange={(event) => setOnSite(event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-brand-700 focus:ring-brand-500"
          />
          <span className="text-sm">
            <span className="block font-medium text-brand-950">
              A intervenção é noutra morada ou com outro contacto
            </span>
            <span className="mt-0.5 block text-xs text-neutral-600">
              Marque se o técnico deve dirigir-se a uma delegação ou falar com outra pessoa.
            </span>
          </span>
        </label>

        {onSite && (
          <div className="animate-fade-in mt-5 grid gap-4 sm:grid-cols-2">
            <TextField label="Pessoa de contacto no local" name="onSiteContact" />
            <TextField
              label="Telefone no local"
              name="onSitePhone"
              type="tel"
              placeholder="+244 9xx xxx xxx"
            />
            <TextField label="Morada da intervenção" name="onSiteAddress" className="sm:col-span-2" />
          </div>
        )}
      </div>

      <FormFeedback state={state} />

      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton variant="accent">Registar pedido</SubmitButton>
        <p className="text-xs text-neutral-500">
          Receberá uma referência para acompanhamento assim que o pedido for criado.
        </p>
      </div>
    </form>
  );
}
