'use client';

import { useActionState } from 'react';

import {
  FormFeedback,
  Honeypot,
  SubmitButton,
  TextAreaField,
  TextField,
} from '@/components/forms/Fields';
import { submitContact } from '@/lib/actions/public';
import { initialFormState } from '@/lib/forms';

export function ContactForm() {
  const [state, formAction] = useActionState(submitContact, initialFormState);

  return (
    <form action={formAction} className="relative space-y-5">
      <Honeypot />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Nome completo"
          name="name"
          required
          autoComplete="name"
          placeholder="O seu nome"
          error={state.errors?.name}
        />
        <TextField
          label="E-mail"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="nome@empresa.ao"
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
        <TextField
          label="Empresa"
          name="company"
          autoComplete="organization"
          placeholder="Nome da organização"
          error={state.errors?.company}
        />
      </div>

      <TextField
        label="Assunto"
        name="subject"
        placeholder="Sobre o que nos quer falar?"
        error={state.errors?.subject}
      />

      <TextAreaField
        label="Mensagem"
        name="message"
        required
        rows={6}
        placeholder="Descreva o que precisa. Quanto mais detalhe, mais rápida a nossa resposta."
        error={state.errors?.message}
      />

      <FormFeedback state={state} />

      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton>Enviar mensagem</SubmitButton>
        <p className="text-xs text-neutral-500">
          Ao enviar, aceita a nossa{' '}
          <a href="/privacidade" className="underline hover:text-brand-700">
            política de privacidade
          </a>
          .
        </p>
      </div>
    </form>
  );
}
