'use client';

import { useActionState, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

import { FormFeedback, SubmitButton, TextField } from '@/components/forms/Fields';
import { login } from '@/lib/actions/auth';
import { initialFormState } from '@/lib/forms';

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(login, initialFormState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}

      <TextField
        label="E-mail"
        name="email"
        type="email"
        required
        autoComplete="email"
        autoFocus
        placeholder="nome@empresa.ao"
      />

      <div className="relative">
        <TextField
          label="Senha"
          name="password"
          type={showPassword ? 'text' : 'password'}
          required
          autoComplete="current-password"
          placeholder="A sua senha"
          className="[&_input]:pr-12"
        />
        <button
          type="button"
          onClick={() => setShowPassword((visible) => !visible)}
          aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
          className="absolute top-[34px] right-3 rounded-lg p-1.5 text-neutral-400 transition hover:text-brand-700"
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      <FormFeedback state={state} />

      <SubmitButton className="w-full justify-center">Entrar</SubmitButton>
    </form>
  );
}
