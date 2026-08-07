import Link from 'next/link';
import { ArrowUpRight, Plus } from 'lucide-react';

import { EmptyState, PageHeader, Panel, StatCard, TableWrap, Td, Th } from '@/components/dashboard/Pieces';
import { SlaBadge, TicketPriorityBadge, TicketStatusBadge } from '@/components/dashboard/TicketBadges';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { requireStaff } from '@/lib/auth';
import {
  CLOSED_TICKET_STATUS,
  MESSAGE_TYPE_LABELS,
  OPEN_TICKET_STATUS,
  TICKET_STATUS_LABELS,
  type MessageType,
  type TicketStatus,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { formatDateTime, formatRelative } from '@/lib/utils';

export default async function StaffDashboard() {
  const user = await requireStaff('/gestao');

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    openTickets,
    unassigned,
    overdue,
    resolvedThisMonth,
    myTickets,
    newMessages,
    clientCount,
    faultyEquipment,
    recentTickets,
    statusBreakdown,
    latestMessages,
  ] = await Promise.all([
    prisma.ticket.count({ where: { status: { in: [...OPEN_TICKET_STATUS] } } }),
    prisma.ticket.count({
      where: { status: { in: [...OPEN_TICKET_STATUS] }, assignedToId: null },
    }),
    prisma.ticket.count({
      where: { status: { in: [...OPEN_TICKET_STATUS] }, slaDueAt: { lt: now } },
    }),
    prisma.ticket.count({
      where: { status: { in: [...CLOSED_TICKET_STATUS] }, resolvedAt: { gte: startOfMonth } },
    }),
    prisma.ticket.count({
      where: { assignedToId: user.id, status: { in: [...OPEN_TICKET_STATUS] } },
    }),
    prisma.contactMessage.count({ where: { status: 'NOVO' } }),
    prisma.client.count({ where: { active: true } }),
    prisma.equipment.count({ where: { status: { in: ['AVARIADO', 'EM_REPARACAO'] } } }),
    prisma.ticket.findMany({
      where: { status: { in: [...OPEN_TICKET_STATUS] } },
      orderBy: [{ slaDueAt: 'asc' }],
      take: 8,
      include: {
        client: { select: { name: true } },
        assignedTo: { select: { name: true } },
        equipment: { select: { brand: true, model: true } },
      },
    }),
    prisma.ticket.groupBy({
      by: ['status'],
      _count: true,
      where: { status: { in: [...OPEN_TICKET_STATUS] } },
    }),
    prisma.contactMessage.findMany({
      where: { status: 'NOVO' },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  return (
    <>
      <PageHeader
        title={`Painel de gestão`}
        description={`Bom dia, ${user.name.split(' ')[0]}. Estado actual da operação de assistência técnica.`}
        actions={
          <>
            <ButtonLink href="/gestao/tickets/novo" variant="accent">
              <Plus className="h-4 w-4" aria-hidden />
              Registar pedido
            </ButtonLink>
            <ButtonLink href="/gestao/tickets?vista=meus" variant="outline">
              Os meus tickets ({myTickets})
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Tickets em curso"
          value={openTickets}
          hint="Por resolver"
          icon="ticket"
          href="/gestao/tickets"
        />
        <StatCard
          label="Por atribuir"
          value={unassigned}
          hint={unassigned > 0 ? 'Requerem acção imediata' : 'Fila limpa'}
          icon="users"
          tone={unassigned > 0 ? 'accent' : 'default'}
          href="/gestao/tickets?vista=por-atribuir"
        />
        <StatCard
          label="Fora de prazo"
          value={overdue}
          hint={overdue > 0 ? 'SLA excedido' : 'Todos dentro do prazo'}
          icon="chart"
          tone={overdue > 0 ? 'danger' : 'default'}
          href="/gestao/tickets?vista=atrasados"
        />
        <StatCard
          label="Resolvidos este mês"
          value={resolvedThisMonth}
          hint="Desde o dia 1"
          icon="dashboard"
          tone="dark"
        />
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        <StatCard
          label="Mensagens novas"
          value={newMessages}
          hint="Do formulário do site"
          icon="inbox"
          href="/gestao/mensagens"
        />
        <StatCard
          label="Clientes activos"
          value={clientCount}
          icon="building"
          href="/gestao/clientes"
        />
        <StatCard
          label="Equipamentos com problemas"
          value={faultyEquipment}
          icon="printer"
          tone={faultyEquipment > 0 ? 'danger' : 'default'}
          href="/gestao/equipamentos"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Panel
          title="Fila de trabalho"
          description="Ordenada pelo prazo de SLA mais próximo"
          className="lg:col-span-2"
          actions={
            <Link
              href="/gestao/tickets"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 transition hover:text-brand-900"
            >
              Ver todos
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          }
        >
          {recentTickets.length === 0 ? (
            <EmptyState
              icon="ticket"
              title="Não há tickets em curso"
              description="Todos os pedidos estão resolvidos. Bom trabalho."
            />
          ) : (
            <TableWrap>
              <thead>
                <tr>
                  <Th>Referência</Th>
                  <Th>Cliente / assunto</Th>
                  <Th>Estado</Th>
                  <Th>SLA</Th>
                  <Th>Técnico</Th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.map((ticket) => (
                  <tr key={ticket.id} className="transition hover:bg-cream">
                    <Td>
                      <Link
                        href={`/gestao/tickets/${ticket.id}`}
                        className="font-mono text-xs font-semibold text-brand-700 hover:underline"
                      >
                        {ticket.code}
                      </Link>
                      <span className="mt-1 block">
                        <TicketPriorityBadge priority={ticket.priority} />
                      </span>
                    </Td>
                    <Td>
                      <span className="block text-xs font-semibold text-neutral-500">
                        {ticket.client.name}
                      </span>
                      <Link
                        href={`/gestao/tickets/${ticket.id}`}
                        className="font-medium text-brand-950 hover:underline"
                      >
                        {ticket.subject}
                      </Link>
                    </Td>
                    <Td>
                      <TicketStatusBadge status={ticket.status} />
                    </Td>
                    <Td>
                      <SlaBadge ticket={ticket} />
                      {ticket.slaDueAt && (
                        <span className="mt-1 block text-[11px] text-neutral-500">
                          {formatRelative(ticket.slaDueAt)}
                        </span>
                      )}
                    </Td>
                    <Td className="text-sm text-neutral-600">
                      {ticket.assignedTo?.name ?? (
                        <span className="font-medium text-rose-600">Por atribuir</span>
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="Tickets por estado">
            {statusBreakdown.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-neutral-500">Nada em curso.</p>
            ) : (
              <ul className="divide-y divide-neutral-100">
                {statusBreakdown
                  .sort((a, b) => b._count - a._count)
                  .map((entry) => (
                    <li key={entry.status} className="flex items-center justify-between gap-3 px-6 py-3.5">
                      <TicketStatusBadge status={entry.status} />
                      <span className="text-sm font-bold text-brand-950">{entry._count}</span>
                    </li>
                  ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Mensagens por tratar"
            actions={
              <Link
                href="/gestao/mensagens"
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                Ver todas
              </Link>
            }
          >
            {latestMessages.length === 0 ? (
              <EmptyState icon="inbox" title="Caixa vazia" description="Nada por tratar." />
            ) : (
              <ul className="divide-y divide-neutral-100">
                {latestMessages.map((message) => (
                  <li key={message.id} className="px-6 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="truncate text-sm font-medium text-brand-950">{message.name}</p>
                      <Badge className="bg-brand-50 text-brand-800 ring-brand-600/15">
                        {MESSAGE_TYPE_LABELS[message.type as MessageType] ?? message.type}
                      </Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                      {message.subject || message.message}
                    </p>
                    <p className="mt-1.5 text-xs text-neutral-400">
                      {formatDateTime(message.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
