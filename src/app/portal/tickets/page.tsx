import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';

import { EmptyState, PageHeader, Panel, TableWrap, Td, Th } from '@/components/dashboard/Pieces';
import { SlaBadge, TicketPriorityBadge, TicketStatusBadge } from '@/components/dashboard/TicketBadges';
import { ButtonLink } from '@/components/ui/Button';
import { requireUser } from '@/lib/auth';
import {
  CLOSED_TICKET_STATUS,
  OPEN_TICKET_STATUS,
  TICKET_CATEGORY_LABELS,
  type TicketCategory,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { cn, formatDateTime, formatRelative } from '@/lib/utils';

export const metadata: Metadata = { title: 'Os meus pedidos' };

const FILTERS = [
  { value: '', label: 'Todos' },
  { value: 'abertos', label: 'Em curso' },
  { value: 'fechados', label: 'Concluídos' },
];

export default async function PortalTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  const user = await requireUser('/portal/tickets');
  const { estado } = await searchParams;

  const statusFilter =
    estado === 'abertos'
      ? { in: [...OPEN_TICKET_STATUS] }
      : estado === 'fechados'
        ? { in: [...CLOSED_TICKET_STATUS] }
        : undefined;

  const tickets = await prisma.ticket.findMany({
    where: { clientId: user.clientId!, ...(statusFilter ? { status: statusFilter } : {}) },
    orderBy: { createdAt: 'desc' },
    include: {
      equipment: { select: { brand: true, model: true, serialNumber: true } },
      assignedTo: { select: { name: true } },
      _count: { select: { comments: true } },
    },
  });

  return (
    <>
      <PageHeader
        title="Os meus pedidos"
        description="Todos os pedidos de assistência da sua organização, com estado, técnico atribuído e prazo de resolução."
        actions={
          <ButtonLink href="/portal/tickets/novo" variant="accent">
            <Plus className="h-4 w-4" aria-hidden />
            Novo pedido
          </ButtonLink>
        }
      />

      <nav aria-label="Filtrar pedidos" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = (estado ?? '') === filter.value;
          return (
            <Link
              key={filter.label}
              href={filter.value ? `/portal/tickets?estado=${filter.value}` : '/portal/tickets'}
              aria-current={active ? 'true' : undefined}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-medium transition',
                active
                  ? 'bg-brand-900 text-white'
                  : 'border border-neutral-200 bg-white text-neutral-700 hover:border-brand-400',
              )}
            >
              {filter.label}
            </Link>
          );
        })}
      </nav>

      <Panel>
        {tickets.length === 0 ? (
          <EmptyState
            icon="ticket"
            title="Nenhum pedido nesta vista"
            description="Quando abrir um pedido de assistência, ele aparecerá aqui com a referência e o estado actualizado."
            action={<ButtonLink href="/portal/tickets/novo">Abrir pedido</ButtonLink>}
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Referência</Th>
                <Th>Assunto</Th>
                <Th>Estado</Th>
                <Th>Prioridade</Th>
                <Th>SLA</Th>
                <Th>Técnico</Th>
                <Th>Abertura</Th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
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
                    <span className="mt-0.5 block text-xs text-neutral-500">
                      {TICKET_CATEGORY_LABELS[ticket.category as TicketCategory] ?? ticket.category}
                      {ticket.equipment &&
                        ` · ${ticket.equipment.brand} ${ticket.equipment.model}`}
                    </span>
                  </Td>
                  <Td>
                    <TicketStatusBadge status={ticket.status} />
                  </Td>
                  <Td>
                    <TicketPriorityBadge priority={ticket.priority} />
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
                      <span className="text-neutral-400">Por atribuir</span>
                    )}
                  </Td>
                  <Td className="text-xs whitespace-nowrap text-neutral-500">
                    {formatDateTime(ticket.createdAt)}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>
    </>
  );
}
