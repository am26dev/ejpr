'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import type { FormState } from '@/lib/forms';
import { cn } from '@/lib/utils';

export function Field({
  label,
  name,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">
        {label}
        {required && (
          <span className="ml-0.5 text-rose-600" aria-label="obrigatório">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && (
        <p id={`${name}-erro`} className="mt-1 flex items-center gap-1 text-xs text-rose-600">
          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  name,
  error,
  hint,
  required,
  type = 'text',
  className,
  ...props
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  type?: string;
  className?: string;
} & React.ComponentProps<'input'>) {
  return (
    <Field label={label} name={name} error={error} hint={hint} required={required} className={className}>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-erro` : undefined}
        className={cn('field', error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20')}
        {...props}
      />
    </Field>
  );
}

export function TextAreaField({
  label,
  name,
  error,
  hint,
  required,
  rows = 5,
  className,
  ...props
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  rows?: number;
  className?: string;
} & React.ComponentProps<'textarea'>) {
  return (
    <Field label={label} name={name} error={error} hint={hint} required={required} className={className}>
      <textarea
        id={name}
        name={name}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-erro` : undefined}
        className={cn(
          'field resize-y',
          error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20',
        )}
        {...props}
      />
    </Field>
  );
}

export function SelectField({
  label,
  name,
  error,
  hint,
  required,
  options,
  placeholder,
  className,
  ...props
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
  className?: string;
} & React.ComponentProps<'select'>) {
  return (
    <Field label={label} name={name} error={error} hint={hint} required={required} className={className}>
      <select
        id={name}
        name={name}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-erro` : undefined}
        className={cn('field', error && 'border-rose-400')}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

/**
 * Campo-armadilha para robôs de spam: invisível e fora da ordem de tabulação,
 * mas presente no DOM. Se vier preenchido, o pedido é descartado silenciosamente.
 */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label htmlFor="website">Não preencher</label>
      <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

export function SubmitButton({
  children,
  variant = 'primary',
  size = 'lg',
  className,
}: {
  children: ReactNode;
  variant?: 'primary' | 'accent' | 'outline' | 'dark' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} disabled={pending} className={className}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {pending ? 'A enviar…' : children}
    </Button>
  );
}

export function FormFeedback({ state }: { state: FormState }) {
  if (!state.message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm',
        state.ok
          ? 'bg-lime-soft text-brand-900 ring-1 ring-lime-accent-dark/30 ring-inset'
          : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200 ring-inset',
      )}
    >
      {state.ok ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      )}
      <span>
        {state.message}
        {state.reference && (
          <>
            {' '}
            Referência: <strong className="font-semibold">{state.reference}</strong>
          </>
        )}
      </span>
    </div>
  );
}
