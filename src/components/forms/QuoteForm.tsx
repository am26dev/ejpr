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
import { submitQuote } from '@/lib/actions/public';
import { initialFormState } from '@/lib/forms';

const INTERESTS = [
  { value: 'Aluguer de equipamento', label: 'Aluguer de equipamento' },
  { value: 'Compra de equipamento', label: 'Compra de equipamento' },
  { value: 'Contrato de manutenção', label: 'Contrato de manutenção' },
  { value: 'Outsourcing de impressão', label: 'Outsourcing de impressão' },
  { value: 'Consumíveis', label: 'Consumíveis (toners, tinteiros, peças)' },
  { value: 'Outro', label: 'Outro' },
];

const VOLUMES = [
  { value: 'Até 500 páginas', label: 'Até 500 páginas por mês' },
  { value: '500 a 2.000 páginas', label: '500 a 2.000 páginas por mês' },
  { value: '2.000 a 10.000 páginas', label: '2.000 a 10.000 páginas por mês' },
  { value: 'Mais de 10.000 páginas', label: 'Mais de 10.000 páginas por mês' },
  { value: 'Não sei', label: 'Ainda não sei' },
];

export function QuoteForm({ defaultInterest }: { defaultInterest?: string }) {
  const [state, formAction] = useActionState(submitQuote, initialFormState);

  return (
    <form action={formAction} className="relative space-y-5">
      <Honeypot />

      <fieldset className="space-y-5">
        <legend className="mb-4 text-sm font-semibold tracking-wide text-brand-900 uppercase">
          1. O que procura
        </legend>

        <SelectField
          label="Tipo de solução"
          name="interest"
          required
          defaultValue={defaultInterest}
          placeholder="Seleccione uma opção"
          options={INTERESTS}
          error={state.errors?.interest}
        />

        <div className="grid gap-5 sm:grid-cols-3">
          <SelectField
            label="Volume mensal"
            name="volume"
            placeholder="Seleccione"
            options={VOLUMES}
            error={state.errors?.volume}
          />
          <SelectField
            label="Necessita de cor?"
            name="colour"
            placeholder="Seleccione"
            options={[
              { value: 'Só preto e branco', label: 'Só preto e branco' },
              { value: 'Cor ocasional', label: 'Cor ocasional' },
              { value: 'Cor frequente', label: 'Cor frequente' },
            ]}
            error={state.errors?.colour}
          />
          <SelectField
            label="Formato"
            name="format"
            placeholder="Seleccione"
            options={[
              { value: 'Apenas A4', label: 'Apenas A4' },
              { value: 'A4 e A3', label: 'A4 e A3' },
              { value: 'Grande formato', label: 'Grande formato / plotter' },
            ]}
            error={state.errors?.format}
          />
        </div>

        <TextField
          label="Número de equipamentos pretendidos"
          name="equipmentCount"
          type="number"
          min={1}
          placeholder="Ex.: 3"
          hint="Se ainda não sabe, deixe em branco — ajudamos a dimensionar."
          error={state.errors?.equipmentCount}
          className="sm:max-w-xs"
        />
      </fieldset>

      <fieldset className="space-y-5 border-t border-neutral-200 pt-6">
        <legend className="mb-4 text-sm font-semibold tracking-wide text-brand-900 uppercase">
          2. Os seus dados
        </legend>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Nome completo"
            name="name"
            required
            autoComplete="name"
            error={state.errors?.name}
          />
          <TextField
            label="Empresa"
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
            autoComplete="tel"
            placeholder="+244 9xx xxx xxx"
            error={state.errors?.phone}
          />
        </div>

        <TextAreaField
          label="Contexto adicional"
          name="message"
          required
          rows={5}
          placeholder="Conte-nos como funciona a impressão na sua organização: quantas pessoas, que documentos, que dificuldades tem hoje."
          error={state.errors?.message}
        />
      </fieldset>

      <FormFeedback state={state} />

      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton variant="accent">Pedir orçamento gratuito</SubmitButton>
        <p className="text-xs text-neutral-500">Resposta em 24 a 48 horas úteis. Sem compromisso.</p>
      </div>
    </form>
  );
}
