import Link from 'next/link';
import { ArrowUpRight, Plus } from 'lucide-react';

import { EmptyState, PageHeader, Panel, StatCard, TableWrap, Td, Th } from '@/components/dashboard/Pieces';
import { TicketStatusBadge } from '@/components/dashboard/TicketBadges';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { requireUser } from '@/lib/auth';
import {
  CLOSED_TICKET_STATUS,
  EQUIPMENT_STATUS_LABELS,
  EQUIPMENT_STATUS_STYLES,
  OPEN_TICKET_STATUS,
  type EquipmentStatus,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { formatDate, formatRelative } from '@/lib/utils';

export default async function PortalDashboard() {
  const user = await requireUser('/portal');
  const clientId = user.clientId!;

  const [openCount, resolvedCount, equipmentCount, faultyCount, recentTickets, contracts] =
    await Promise.all([
      prisma.ticket.count({ where: { clientId, status: { in: [...OPEN_TICKET_STATUS] } } }),
      prisma.ticket.count({ where: { clientId, status: { in: [...CLOSED_TICKET_STATUS] } } }),
      prisma.equipment.count({ where: { clientId } }),
      prisma.equipment.count({
        where: { clientId, status: { in: ['AVARIADO', 'EM_REPARACAO'] } },
      }),
      prisma.ticket.findMany({
        where: { clientId },
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: {
          equipment: { select: { brand: true, model: true } },
          assignedTo: { select: { name: true } },
        },
      }),
      prisma.contract.findMany({ where: { clientId, active: true }, orderBy: { startsAt: 'desc' } }),
    ]);

  const equipment = await prisma.equipment.findMany({
    where: { clientId },
    orderBy: { status: 'asc' },
    take: 5,
  });

  return (
    <>
      <PageHeader
        title={`Bem-vindo, ${user.name.split(' ')[0]}`}
        description={
          user.clientName
            ? `Painel de ${user.clientName}. Aqui acompanha os seus pedidos de assistência, o parque de equipamentos e os contratos em vigor.`
            : 'Painel do portal do cliente.'
        }
        actions={
          <ButtonLink href="/portal/tickets/novo" variant="accent">
            <Plus className="h-4 w-4" aria-hidden />
            Novo pedido
          </ButtonLink>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pedidos em curso"
          value={openCount}
          hint="Ainda por resolver"
          icon="ticket"
          tone={openCount > 0 ? 'accent' : 'default'}
          href="/portal/tickets?estado=abertos"
        />
        <StatCard
          label="Pedidos concluídos"
          value={resolvedCount}
          hint="Histórico completo"
          icon="chart"
          href="/portal/tickets?estado=fechados"
        />
        <StatCard
          label="Equipamentos"
          value={equipmentCount}
          hint="Registados no seu parque"
          icon="printer"
          href="/portal/equipamentos"
        />
        <StatCard
          label="Com problemas"
          value={faultyCount}
          hint={faultyCount > 0 ? 'Requerem atenção' : 'Tudo operacional'}
          icon="wrench"
          tone={faultyCount > 0 ? 'danger' : 'default'}
          href="/portal/equipamentos"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Panel
          title="Pedidos recentes"
          className="lg:col-span-2"
          actions={
            <Link
              href="/portal/tickets"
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
              title="Ainda não tem pedidos"
              description="Quando abrir um pedido de assistência, ele aparecerá aqui com o estado actualizado."
              action={<ButtonLink href="/portal/tickets/novo">Abrir o primeiro pedido</ButtonLink>}
            />
          ) : (
            <TableWrap>
              <thead>
                <tr>
                  <Th>Referência</Th>
                  <Th>Assunto</Th>
                  <Th>Estado</Th>
                  <Th>Aberto</Th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.map((ticket) => (
                  <tr key={ticket.id} className="transition hover:bg-cream">
                    <Td>
                      <Link
                        href={`/portal/tickets/${ticket.id}`}
                        className="font-mono text-xs font-semibold text-brand-700 hover:underline"
                      >
                        {ticket.code}
                      </Link>
                    </Td>
                    <Td>
                      <Link
                        href={`/portal/tickets/${ticket.id}`}
                        className="font-medium text-brand-950 hover:underline"
                      >
                        {ticket.subject}
                      </Link>
                      {ticket.equipment && (
                        <span className="mt-0.5 block text-xs text-neutral-500">
                          {ticket.equipment.brand} {ticket.equipment.model}
                        </span>
                      )}
                    </Td>
                    <Td>
                      <TicketStatusBadge status={ticket.status} />
                    </Td>
                    <Td className="text-xs whitespace-nowrap text-neutral-500">
                      {formatRelative(ticket.createdAt)}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel
            title="Equipamentos"
            actions={
              <Link
                href="/portal/equipamentos"
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                Ver todos
              </Link>
            }
          >
            {equipment.length === 0 ? (
              <EmptyState
                icon="printer"
                title="Sem equipamentos registados"
                description="Contacte-nos para associarmos o seu parque à sua conta."
              />
            ) : (
              <ul className="divide-y divide-neutral-100">
                {equipment.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 px-6 py-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-brand-950">
                        {item.brand} {item.model}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-neutral-500">
                        {item.location ?? 'Sem localização'}
                      </p>
                    </div>
                    <Badge
                      className={EQUIPMENT_STATUS_STYLES[item.status as EquipmentStatus]}
                      dot
                    >
                      {EQUIPMENT_STATUS_LABELS[item.status as EquipmentStatus] ?? item.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Contratos em vigor">
            {contracts.length === 0 ? (
              <EmptyState
                icon="file"
                title="Sem contratos activos"
                description="Fale connosco para conhecer as vantagens de um contrato de manutenção."
              />
            ) : (
              <ul className="divide-y divide-neutral-100">
                {contracts.map((contract) => (
                  <li key={contract.id} className="px-6 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono text-xs font-semibold text-brand-700">
                        {contract.reference}
                      </p>
                      <Badge className="bg-brand-50 text-brand-800 ring-brand-600/15">
                        SLA {contract.slaLevel}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-sm text-neutral-700">{contract.type}</p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      Válido até {formatDate(contract.endsAt)}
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
