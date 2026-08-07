'use client';

import { useActionState } from 'react';

import {
  FormFeedback,
  Honeypot,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from '@/components/forms/Fields';
import { submitSupportRequest } from '@/lib/actions/public';
import { initialFormState } from '@/lib/forms';

export function SupportForm() {
  const [state, formAction] = useActionState(submitSupportRequest, initialFormState);

  return (
    <form action={formAction} className="relative space-y-5">
      <Honeypot />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Nome completo"
          name="name"
          required
          autoComplete="name"
          error={state.errors?.name}
        />
        <TextField
          label="Empresa / instituição"
          name="company"
          autoComplete="organization"
          error={state.errors?.company}
        />
        <TextField
          label="E-mail"
          name="email"
          type="email"
          required
          autoComplete="email"
          error={state.errors?.email}
        />
        <TextField
          label="Telefone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="+244 9xx xxx xxx"
          hint="É por aqui que o técnico o contacta para agendar."
          error={state.errors?.phone}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <TextField label="Marca do equipamento" name="brand" placeholder="Ex.: Konica Minolta" />
        <TextField label="Modelo" name="model" placeholder="Ex.: bizhub C300i" />
        <TextField label="Número de série" name="serialNumber" placeholder="Se disponível" />
      </div>

      <SelectField
        label="Urgência"
        name="urgency"
        placeholder="Seleccione"
        options={[
          { value: 'Equipamento parado', label: 'Equipamento parado — actividade bloqueada' },
          { value: 'Funciona com limitações', label: 'Funciona, mas com limitações' },
          { value: 'Manutenção preventiva', label: 'Manutenção preventiva / não urgente' },
        ]}
        className="sm:max-w-md"
      />

      <TextAreaField
        label="Descrição do problema"
        name="message"
        required
        rows={6}
        placeholder="Descreva o sintoma: que mensagem aparece no painel, quando começou, se acontece sempre ou só nalgumas impressões."
        hint="Códigos de erro do painel aceleram bastante o diagnóstico."
        error={state.errors?.message}
      />

      <FormFeedback state={state} />

      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton>Enviar pedido de assistência</SubmitButton>
        <p className="text-xs text-neutral-500">
          Já é cliente com acesso ao portal?{' '}
          <a href="/portal/tickets/novo" className="font-medium text-brand-700 underline">
            Abra o pedido no portal
          </a>{' '}
          e beneficie do SLA do seu contrato.
        </p>
      </div>
    </form>
  );
}
