'use client';

import { useActionState, useState } from 'react';

import {
  FormFeedback,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from '@/components/forms/Fields';
import { saveClient, saveEquipment, saveSettings, saveTaxonomy, saveUser } from '@/lib/actions/admin';
import { initialFormState } from '@/lib/forms';
import {
  CLIENT_TYPE,
  CLIENT_TYPE_LABELS,
  CONTRACT_TYPE,
  CONTRACT_TYPE_LABELS,
  EQUIPMENT_STATUS,
  EQUIPMENT_STATUS_LABELS,
  EQUIPMENT_TYPE,
  EQUIPMENT_TYPE_LABELS,
  ROLES,
  ROLE_LABELS,
} from '@/lib/constants';

function Checkbox({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3.5">
      <input
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-brand-700 focus:ring-brand-500"
      />
      <span>
        <span className="block text-sm font-medium text-brand-950">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-neutral-500">{hint}</span>}
      </span>
    </label>
  );
}

export type ClientDefaults = {
  id?: string;
  name: string;
  type: string;
  nif: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  notes: string;
  active: boolean;
};

export function ClientForm({ defaults }: { defaults: ClientDefaults }) {
  const [state, formAction] = useActionState(saveClient, initialFormState);

  return (
    <form action={formAction} className="space-y-5 p-6 sm:p-8">
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Designação"
          name="name"
          required
          defaultValue={defaults.name}
          error={state.errors?.name}
          className="sm:col-span-2"
        />
        <SelectField
          label="Tipo"
          name="type"
          required
          defaultValue={defaults.type}
          options={CLIENT_TYPE.map((type) => ({ value: type, label: CLIENT_TYPE_LABELS[type] }))}
        />
        <TextField label="NIF" name="nif" defaultValue={defaults.nif} />
        <TextField label="Pessoa de contacto" name="contactName" defaultValue={defaults.contactName} />
        <TextField
          label="E-mail"
          name="email"
          type="email"
          defaultValue={defaults.email}
          error={state.errors?.email}
        />
        <TextField label="Telefone" name="phone" type="tel" defaultValue={defaults.phone} />
        <TextField label="Morada" name="address" defaultValue={defaults.address} />
        <TextField label="Município / cidade" name="city" defaultValue={defaults.city} />
        <TextField label="Província" name="province" defaultValue={defaults.province} />
      </div>

      <TextAreaField label="Notas internas" name="notes" rows={4} defaultValue={defaults.notes} />

      <Checkbox
        name="active"
        label="Cliente activo"
        hint="Clientes inactivos deixam de aparecer nas listas de selecção."
        defaultChecked={defaults.active}
      />

      <FormFeedback state={state} />

      <SubmitButton variant="accent">
        {defaults.id ? 'Guardar alterações' : 'Criar cliente'}
      </SubmitButton>
    </form>
  );
}

export type EquipmentDefaults = {
  id?: string;
  clientId: string;
  type: string;
  brand: string;
  model: string;
  serialNumber: string;
  location: string;
  contractType: string;
  status: string;
  counterMono: string;
  counterColor: string;
  notes: string;
};

export function EquipmentForm({
  defaults,
  clients,
  lockClient,
}: {
  defaults: EquipmentDefaults;
  clients: Array<{ id: string; name: string; code: string }>;
  lockClient?: boolean;
}) {
  const [state, formAction] = useActionState(saveEquipment, initialFormState);

  return (
    <form action={formAction} className="space-y-5 p-6 sm:p-8">
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}
      {lockClient && <input type="hidden" name="clientId" value={defaults.clientId} />}

      <div className="grid gap-5 sm:grid-cols-2">
        {!lockClient && (
          <SelectField
            label="Cliente"
            name="clientId"
            required
            defaultValue={defaults.clientId}
            placeholder="Seleccione o cliente"
            options={clients.map((client) => ({
              value: client.id,
              label: `${client.name} (${client.code})`,
            }))}
            error={state.errors?.clientId}
            className="sm:col-span-2"
          />
        )}

        <SelectField
          label="Tipo de equipamento"
          name="type"
          required
          defaultValue={defaults.type}
          options={EQUIPMENT_TYPE.map((type) => ({
            value: type,
            label: EQUIPMENT_TYPE_LABELS[type],
          }))}
        />
        <SelectField
          label="Estado"
          name="status"
          required
          defaultValue={defaults.status}
          options={EQUIPMENT_STATUS.map((status) => ({
            value: status,
            label: EQUIPMENT_STATUS_LABELS[status],
          }))}
        />
        <TextField
          label="Marca"
          name="brand"
          required
          defaultValue={defaults.brand}
          error={state.errors?.brand}
        />
        <TextField
          label="Modelo"
          name="model"
          required
          defaultValue={defaults.model}
          error={state.errors?.model}
        />
        <TextField
          label="Número de série"
          name="serialNumber"
          required
          defaultValue={defaults.serialNumber}
          error={state.errors?.serialNumber}
        />
        <TextField label="Localização" name="location" defaultValue={defaults.location} />
        <SelectField
          label="Regime"
          name="contractType"
          required
          defaultValue={defaults.contractType}
          options={CONTRACT_TYPE.map((type) => ({
            value: type,
            label: CONTRACT_TYPE_LABELS[type],
          }))}
        />
        <div />
        <TextField
          label="Contador monocromático"
          name="counterMono"
          type="number"
          min={0}
          defaultValue={defaults.counterMono}
        />
        <TextField
          label="Contador a cores"
          name="counterColor"
          type="number"
          min={0}
          defaultValue={defaults.counterColor}
        />
      </div>

      <TextAreaField label="Notas técnicas" name="notes" rows={3} defaultValue={defaults.notes} />

      <FormFeedback state={state} />

      <SubmitButton variant="accent">
        {defaults.id ? 'Guardar alterações' : 'Registar equipamento'}
      </SubmitButton>
    </form>
  );
}

export type UserDefaults = {
  id?: string;
  name: string;
  email: string;
  role: string;
  jobTitle: string;
  phone: string;
  skills: string;
  clientId: string;
  active: boolean;
};

export function UserForm({
  defaults,
  clients,
  isSelf,
}: {
  defaults: UserDefaults;
  clients: Array<{ id: string; name: string; code: string }>;
  isSelf?: boolean;
}) {
  const [state, formAction] = useActionState(saveUser, initialFormState);
  const [role, setRole] = useState(defaults.role);

  return (
    <form action={formAction} className="space-y-5 p-6 sm:p-8">
      {defaults.id && <input type="hidden" name="id" value={defaults.id} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Nome"
          name="name"
          required
          defaultValue={defaults.name}
          error={state.errors?.name}
        />
        <TextField
          label="E-mail"
          name="email"
          type="email"
          required
          defaultValue={defaults.email}
          error={state.errors?.email}
        />
        <SelectField
          label="Perfil"
          name="role"
          required
          value={role}
          onChange={(event) => setRole(event.target.value)}
          disabled={isSelf}
          options={ROLES.map((item) => ({ value: item, label: ROLE_LABELS[item] }))}
          hint={isSelf ? 'Não pode alterar o seu próprio perfil.' : undefined}
        />
        <TextField label="Cargo / função" name="jobTitle" defaultValue={defaults.jobTitle} />
        <TextField label="Telefone" name="phone" type="tel" defaultValue={defaults.phone} />

        {role === 'TECNICO' && (
          <TextField
            label="Especialidades"
            name="skills"
            defaultValue={defaults.skills}
            placeholder="Konica Minolta, HP, Redes"
            hint="Separadas por vírgulas."
          />
        )}

        {role === 'CLIENTE' && (
          <SelectField
            label="Cliente associado"
            name="clientId"
            required
            defaultValue={defaults.clientId}
            placeholder="Seleccione o cliente"
            options={clients.map((client) => ({
              value: client.id,
              label: `${client.name} (${client.code})`,
            }))}
            error={state.errors?.clientId}
            className="sm:col-span-2"
          />
        )}
      </div>

      <TextField
        label={defaults.id ? 'Nova senha (deixar em branco para manter)' : 'Senha inicial'}
        name="password"
        type="password"
        required={!defaults.id}
        autoComplete="new-password"
        hint="Mínimo de 10 caracteres. Alterar a senha termina as sessões abertas do utilizador."
        error={state.errors?.password}
      />

      <Checkbox
        name="active"
        label="Conta activa"
        hint={
          isSelf
            ? 'Não pode desactivar a sua própria conta.'
            : 'Contas inactivas não conseguem iniciar sessão.'
        }
        defaultChecked={defaults.active}
      />

      <FormFeedback state={state} />

      <SubmitButton variant="accent">
        {defaults.id ? 'Guardar alterações' : 'Criar utilizador'}
      </SubmitButton>
    </form>
  );
}

export function SettingsForm({
  settings,
}: {
  settings: Array<{ key: string; value: string; label: string | null; group: string }>;
}) {
  const [state, formAction] = useActionState(saveSettings, initialFormState);

  const groups = settings.reduce<Record<string, typeof settings>>((accumulator, setting) => {
    (accumulator[setting.group] ??= []).push(setting);
    return accumulator;
  }, {});

  const GROUP_LABELS: Record<string, string> = {
    geral: 'Identidade do site',
    contactos: 'Contactos',
    horario: 'Horário de funcionamento',
    redes: 'Redes sociais',
    inicio: 'Página inicial',
    chatbot: 'Assistente virtual',
  };

  return (
    <form action={formAction} className="space-y-8">
      {Object.entries(groups).map(([group, items]) => (
        <section key={group} className="rounded-2xl border border-neutral-200 bg-white">
          <h2 className="border-b border-neutral-200 px-6 py-4 text-base font-bold text-brand-950">
            {GROUP_LABELS[group] ?? group}
          </h2>
          <div className="grid gap-5 p-6 sm:grid-cols-2">
            {items.map((setting) => {
              const long = setting.value.length > 80;
              return (
                <div key={setting.key} className={long ? 'sm:col-span-2' : ''}>
                  <label htmlFor={setting.key} className="field-label">
                    {setting.label ?? setting.key}
                  </label>
                  {long ? (
                    <textarea
                      id={setting.key}
                      name={`setting.${setting.key}`}
                      rows={3}
                      defaultValue={setting.value}
                      className="field resize-y"
                    />
                  ) : (
                    <input
                      id={setting.key}
                      name={`setting.${setting.key}`}
                      defaultValue={setting.value}
                      className="field"
                    />
                  )}
                  <p className="field-hint font-mono">{setting.key}</p>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <FormFeedback state={state} />

      <SubmitButton variant="accent">Guardar definições</SubmitButton>
    </form>
  );
}

export function TaxonomyForm({
  kind,
  defaults,
}: {
  kind: 'categoria' | 'marca';
  defaults?: {
    id: string;
    name: string;
    slug: string;
    description: string;
    logoUrl: string;
    categoryKind: string;
    order: string;
    active: boolean;
  };
}) {
  const [state, formAction] = useActionState(saveTaxonomy, initialFormState);

  return (
    <form action={formAction} className="space-y-4 p-6">
      <input type="hidden" name="kind" value={kind} />
      {defaults?.id && <input type="hidden" name="id" value={defaults.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Nome"
          name="name"
          required
          defaultValue={defaults?.name}
          error={state.errors?.name}
        />
        <TextField
          label="Endereço (slug)"
          name="slug"
          defaultValue={defaults?.slug}
          hint="Deixe em branco para gerar a partir do nome."
        />
        {kind === 'categoria' ? (
          <>
            <SelectField
              label="Aplica-se a"
              name="categoryKind"
              defaultValue={defaults?.categoryKind ?? 'EQUIPAMENTO'}
              options={[
                { value: 'EQUIPAMENTO', label: 'Equipamentos' },
                { value: 'CONSUMIVEL', label: 'Consumíveis' },
                { value: 'ACESSORIO', label: 'Acessórios' },
              ]}
            />
            <TextField label="Ordem" name="order" type="number" defaultValue={defaults?.order ?? '0'} />
            <TextField
              label="Descrição"
              name="description"
              defaultValue={defaults?.description}
              className="sm:col-span-2"
            />
          </>
        ) : (
          <>
            <TextField label="Logótipo (URL)" name="logoUrl" defaultValue={defaults?.logoUrl} />
            <TextField label="Ordem" name="order" type="number" defaultValue={defaults?.order ?? '0'} />
          </>
        )}
      </div>

      <Checkbox
        name="active"
        label={kind === 'categoria' ? 'Categoria visível no site' : 'Marca visível no site'}
        defaultChecked={defaults ? defaults.active : true}
      />

      <FormFeedback state={state} />

      <SubmitButton size="md" variant={defaults ? 'primary' : 'accent'}>
        {defaults ? 'Guardar' : `Adicionar ${kind}`}
      </SubmitButton>
    </form>
  );
}
