import type { Metadata } from 'next';

import { PageHeader, Panel } from '@/components/dashboard/Pieces';
import { PasswordForm, ProfileForm } from '@/components/forms/ProfileForms';
import { Badge } from '@/components/ui/Badge';
import { requireUser } from '@/lib/auth';
import { ROLE_LABELS } from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { formatDateTime } from '@/lib/utils';

export const metadata: Metadata = { title: 'O meu perfil' };

export default async function PortalProfilePage() {
  const user = await requireUser('/portal/perfil');

  const [record, client, sessions] = await Promise.all([
    prisma.user.findUnique({ where: { id: user.id } }),
    user.clientId ? prisma.client.findUnique({ where: { id: user.clientId } }) : null,
    prisma.session.findMany({
      where: { userId: user.id, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  return (
    <>
      <PageHeader
        title="O meu perfil"
        description="Dados da sua conta de acesso ao portal e informação da sua organização."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Dados pessoais">
          <ProfileForm
            defaults={{
              name: record?.name ?? user.name,
              email: user.email,
              phone: record?.phone ?? '',
              jobTitle: record?.jobTitle ?? '',
            }}
          />
        </Panel>

        <Panel title="Alterar senha" description="Por segurança, as outras sessões serão terminadas.">
          <PasswordForm />
        </Panel>

        {client && (
          <Panel title="A minha organização">
            <dl className="divide-y divide-neutral-100 text-sm">
              {[
                { label: 'Designação', value: client.name },
                { label: 'Código de cliente', value: client.code },
                { label: 'NIF', value: client.nif ?? '—' },
                { label: 'Morada', value: client.address ?? '—' },
                { label: 'Localidade', value: [client.city, client.province].filter(Boolean).join(', ') || '—' },
                { label: 'Telefone', value: client.phone ?? '—' },
                { label: 'E-mail', value: client.email ?? '—' },
              ].map((row) => (
                <div key={row.label} className="flex justify-between gap-4 px-6 py-3.5">
                  <dt className="text-neutral-500">{row.label}</dt>
                  <dd className="text-right font-medium text-brand-950">{row.value}</dd>
                </div>
              ))}
            </dl>
            <p className="border-t border-neutral-100 px-6 py-4 text-xs text-neutral-500">
              Para corrigir dados da organização, contacte a EJPR.
            </p>
          </Panel>
        )}

        <Panel title="Sessões activas" description="Acessos iniciados com as suas credenciais.">
          <ul className="divide-y divide-neutral-100">
            {sessions.map((session) => (
              <li key={session.id} className="px-6 py-4">
                <p className="truncate text-sm text-neutral-700">
                  {session.userAgent ?? 'Dispositivo desconhecido'}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Iniciada em {formatDateTime(session.createdAt)}
                  {session.ip && ` · ${session.ip}`}
                </p>
              </li>
            ))}
          </ul>
          <div className="border-t border-neutral-100 px-6 py-4">
            <Badge className="bg-brand-50 text-brand-800 ring-brand-600/15">
              Perfil: {ROLE_LABELS[user.role] ?? user.role}
            </Badge>
            <p className="mt-3 text-xs leading-relaxed text-neutral-500">
              Se não reconhece alguma destas sessões, altere a senha imediatamente — isso termina
              todas as sessões abertas.
            </p>
          </div>
        </Panel>
      </div>
    </>
  );
}
