'use client';

import { useActionState } from 'react';

import { FormFeedback, SubmitButton, TextField } from '@/components/forms/Fields';
import { changePassword, updateProfile } from '@/lib/actions/auth';
import { initialFormState } from '@/lib/forms';

export function ProfileForm({
  defaults,
}: {
  defaults: { name: string; phone: string; jobTitle: string; email: string };
}) {
  const [state, formAction] = useActionState(updateProfile, initialFormState);

  return (
    <form action={formAction} className="space-y-5 p-6">
      <TextField label="Nome completo" name="name" required defaultValue={defaults.name} />

      <TextField
        label="E-mail"
        name="emailReadOnly"
        type="email"
        defaultValue={defaults.email}
        disabled
        hint="Para alterar o e-mail de acesso, contacte a EJPR."
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Telefone" name="phone" type="tel" defaultValue={defaults.phone} />
        <TextField label="Cargo / função" name="jobTitle" defaultValue={defaults.jobTitle} />
      </div>

      <FormFeedback state={state} />

      <SubmitButton size="md">Guardar alterações</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(changePassword, initialFormState);

  return (
    <form action={formAction} className="space-y-5 p-6">
      <TextField
        label="Senha actual"
        name="currentPassword"
        type="password"
        required
        autoComplete="current-password"
        error={state.errors?.currentPassword}
      />

      <TextField
        label="Nova senha"
        name="newPassword"
        type="password"
        required
        autoComplete="new-password"
        hint="Mínimo de 10 caracteres, com pelo menos uma letra e um algarismo."
        error={state.errors?.newPassword}
      />

      <TextField
        label="Confirmar nova senha"
        name="confirmPassword"
        type="password"
        required
        autoComplete="new-password"
        error={state.errors?.confirmPassword}
      />

      <FormFeedback state={state} />

      <SubmitButton size="md" variant="dark">
        Alterar senha
      </SubmitButton>
    </form>
  );
}
