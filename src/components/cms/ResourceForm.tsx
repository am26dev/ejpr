'use client';

import { useActionState, useState } from 'react';
import { Trash2 } from 'lucide-react';

import { FormFeedback, SubmitButton } from '@/components/forms/Fields';
import { deleteResource, saveResource } from '@/lib/actions/cms';
import { initialFormState } from '@/lib/forms';
import type { FieldConfig, ResourceConfig } from '@/lib/cms/resources';
import { cn, slugify } from '@/lib/utils';

/** Valores já formatados para o formulário (strings, booleanos). */
export type FormValues = Record<string, string | boolean>;

function FieldControl({
  field,
  value,
  error,
  onChange,
  extraOptions,
}: {
  field: FieldConfig;
  value: string | boolean;
  error?: string;
  onChange: (name: string, value: string | boolean) => void;
  extraOptions?: Array<{ value: string; label: string }>;
}) {
  const id = `campo-${field.name}`;
  const errorClass = error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : '';

  if (field.type === 'checkbox') {
    return (
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3.5">
        <input
          id={id}
          name={field.name}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(field.name, event.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-brand-700 focus:ring-brand-500"
        />
        <span>
          <span className="block text-sm font-medium text-brand-950">{field.label}</span>
          {field.hint && <span className="mt-0.5 block text-xs text-neutral-500">{field.hint}</span>}
        </span>
      </label>
    );
  }

  const control = (() => {
    switch (field.type) {
      case 'textarea':
      case 'richtext':
      case 'json':
        return (
          <textarea
            id={id}
            name={field.name}
            rows={field.rows ?? 4}
            required={field.required}
            value={String(value ?? '')}
            onChange={(event) => onChange(field.name, event.target.value)}
            placeholder={field.placeholder}
            className={cn('field resize-y', field.type !== 'textarea' && 'font-mono text-[13px]', errorClass)}
          />
        );

      case 'select':
        return (
          <select
            id={id}
            name={field.name}
            required={field.required}
            value={String(value ?? '')}
            onChange={(event) => onChange(field.name, event.target.value)}
            className={cn('field', errorClass)}
          >
            <option value="">— Não definido —</option>
            {(extraOptions ?? field.options ?? []).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'number':
        return (
          <input
            id={id}
            name={field.name}
            type="number"
            step="any"
            required={field.required}
            value={String(value ?? '')}
            onChange={(event) => onChange(field.name, event.target.value)}
            className={cn('field', errorClass)}
          />
        );

      case 'date':
        return (
          <input
            id={id}
            name={field.name}
            type="date"
            value={String(value ?? '')}
            onChange={(event) => onChange(field.name, event.target.value)}
            className={cn('field', errorClass)}
          />
        );

      default:
        return (
          <input
            id={id}
            name={field.name}
            type={field.type === 'url' ? 'url' : 'text'}
            required={field.required}
            value={String(value ?? '')}
            onChange={(event) => onChange(field.name, event.target.value)}
            placeholder={field.placeholder}
            className={cn('field', field.type === 'slug' && 'font-mono text-[13px]', errorClass)}
          />
        );
    }
  })();

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {field.label}
        {field.required && <span className="ml-0.5 text-rose-600">*</span>}
      </label>
      {control}
      {field.hint && !error && <p className="field-hint">{field.hint}</p>}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function ResourceForm({
  resource,
  values,
  recordId,
  selectOptions,
}: {
  resource: ResourceConfig;
  values: FormValues;
  recordId?: string;
  /** Opções carregadas do servidor para campos relacionais (categoria, marca). */
  selectOptions?: Record<string, Array<{ value: string; label: string }>>;
}) {
  const [state, formAction] = useActionState(saveResource, initialFormState);
  const [form, setForm] = useState<FormValues>(values);
  // O slug só é gerado automaticamente em registos novos: alterá-lo depois de
  // publicado partiria as ligações existentes.
  const [slugTouched, setSlugTouched] = useState(Boolean(recordId));

  const update = (name: string, value: string | boolean) => {
    setForm((current) => {
      const next = { ...current, [name]: value };

      const slugField = resource.fields.find((field) => field.type === 'slug');
      if (slugField) {
        if (name === slugField.name) setSlugTouched(true);
        else if (!slugTouched && slugField.slugFrom === name && typeof value === 'string') {
          next[slugField.name] = slugify(value);
        }
      }

      return next;
    });
  };

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-6">
        <input type="hidden" name="__resource" value={resource.path} />
        {recordId && <input type="hidden" name="__id" value={recordId} />}

        <div className="grid gap-5 sm:grid-cols-2">
          {resource.fields.map((field) => (
            <div
              key={field.name}
              className={field.width === 'half' ? 'sm:col-span-1' : 'sm:col-span-2'}
            >
              <FieldControl
                field={field}
                value={form[field.name] ?? (field.type === 'checkbox' ? false : '')}
                error={state.errors?.[field.name]}
                onChange={update}
                extraOptions={selectOptions?.[field.name]}
              />
            </div>
          ))}
        </div>

        <FormFeedback state={state} />

        <div className="flex flex-wrap items-center gap-4 border-t border-neutral-200 pt-6">
          <SubmitButton variant="accent">
            {recordId ? 'Guardar alterações' : `Criar ${resource.labelSingular}`}
          </SubmitButton>
          <a
            href={`/gestao/cms/${resource.path}`}
            className="text-sm font-medium text-neutral-600 hover:text-brand-800"
          >
            Cancelar
          </a>
        </div>
      </form>

      {recordId && (
        <form
          action={deleteResource}
          className="rounded-2xl border border-rose-200 bg-rose-50 p-6"
          onSubmit={(event) => {
            if (
              !window.confirm(
                `Eliminar definitivamente este ${resource.labelSingular}? Esta acção não pode ser anulada.`,
              )
            ) {
              event.preventDefault();
            }
          }}
        >
          <input type="hidden" name="__resource" value={resource.path} />
          <input type="hidden" name="__id" value={recordId} />

          <h2 className="text-sm font-bold text-rose-900">Eliminar {resource.labelSingular}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-rose-800">
            O registo é removido definitivamente. Se pretende apenas retirá-lo do site, desmarque a
            opção «Publicado» em vez de eliminar.
          </p>
          <button
            type="submit"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            Eliminar definitivamente
          </button>
        </form>
      )}
    </div>
  );
}
