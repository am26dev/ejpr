import type { Metadata } from 'next';

import { PageHeader, Panel, StatCard } from '@/components/dashboard/Pieces';
import { PasswordForm, ProfileForm } from '@/components/forms/ProfileForms';
import { Badge } from '@/components/ui/Badge';
import { requireStaff } from '@/lib/auth';
import { CLOSED_TICKET_STATUS, OPEN_TICKET_STATUS, ROLE_LABELS } from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { formatDateTime } from '@/lib/utils';

export const metadata: Metadata = { title: 'O meu perfil' };

export default async function StaffProfilePage() {
  const user = await requireStaff('/gestao/perfil');

  const [record, openAssigned, resolvedTotal, ratings, sessions] = await Promise.all([
    prisma.user.findUnique({ where: { id: user.id } }),
    prisma.ticket.count({
      where: { assignedToId: user.id, status: { in: [...OPEN_TICKET_STATUS] } },
    }),
    prisma.ticket.count({
      where: { assignedToId: user.id, status: { in: [...CLOSED_TICKET_STATUS] } },
    }),
    prisma.ticket.aggregate({
      where: { assignedToId: user.id, satisfactionRating: { not: null } },
      _avg: { satisfactionRating: true },
      _count: { satisfactionRating: true },
    }),
    prisma.session.findMany({
      where: { userId: user.id, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  const average = ratings._avg.satisfactionRating;

  return (
    <>
      <PageHeader
        title="O meu perfil"
        description="Dados da sua conta e resumo da sua actividade na plataforma."
      />

      <div className="mb-8 grid gap-5 sm:grid-cols-3">
        <StatCard label="Tickets atribuídos em curso" value={openAssigned} icon="ticket" />
        <StatCard label="Tickets concluídos" value={resolvedTotal} icon="chart" />
        <StatCard
          label="Avaliação média"
          value={average ? `${average.toFixed(1)} / 5` : '—'}
          hint={`${ratings._count.satisfactionRating} avaliações recebidas`}
          icon="quote"
          tone={average && average >= 4.5 ? 'accent' : 'default'}
        />
      </div>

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

        <Panel
          title="Alterar senha"
          description="Por segurança, as restantes sessões serão terminadas."
        >
          <PasswordForm />
        </Panel>

        <Panel title="Sessões activas" className="lg:col-span-2">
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
          </div>
        </Panel>
      </div>
    </>
  );
}
