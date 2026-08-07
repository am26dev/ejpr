import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';

import { EmptyState, PageHeader, Panel, TableWrap, Td, Th } from '@/components/dashboard/Pieces';
import { SlaBadge, TicketPriorityBadge, TicketStatusBadge } from '@/components/dashboard/TicketBadges';
import { ButtonLink } from '@/components/ui/Button';
import { requireStaff } from '@/lib/auth';
import {
  CLOSED_TICKET_STATUS,
  OPEN_TICKET_STATUS,
  TICKET_CHANNEL_LABELS,
  type TicketChannel,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { cn, formatDateTime, formatRelative } from '@/lib/utils';
import type { Prisma } from '@prisma/client';

export const metadata: Metadata = { title: 'Tickets' };

const VIEWS = [
  { value: '', label: 'Em curso' },
  { value: 'meus', label: 'Atribuídos a mim' },
  { value: 'por-atribuir', label: 'Por atribuir' },
  { value: 'atrasados', label: 'Fora de prazo' },
  { value: 'fechados', label: 'Concluídos' },
  { value: 'todos', label: 'Todos' },
];

export default async function StaffTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string; q?: string }>;
}) {
  const user = await requireStaff('/gestao/tickets');
  const { vista = '', q } = await searchParams;

  const where: Prisma.TicketWhereInput = {};

  switch (vista) {
    case 'meus':
      where.assignedToId = user.id;
      where.status = { in: [...OPEN_TICKET_STATUS] };
      break;
    case 'por-atribuir':
      where.assignedToId = null;
      where.status = { in: [...OPEN_TICKET_STATUS] };
      break;
    case 'atrasados':
      where.status = { in: [...OPEN_TICKET_STATUS] };
      where.slaDueAt = { lt: new Date() };
      break;
    case 'fechados':
      where.status = { in: [...CLOSED_TICKET_STATUS] };
      break;
    case 'todos':
      break;
    default:
      where.status = { in: [...OPEN_TICKET_STATUS] };
  }

  if (q) {
    where.OR = [
      { code: { contains: q } },
      { subject: { contains: q } },
      { description: { contains: q } },
      { client: { name: { contains: q } } },
    ];
  }

  const tickets = await prisma.ticket.findMany({
    where,
    orderBy: [{ slaDueAt: 'asc' }, { createdAt: 'desc' }],
    take: 100,
    include: {
      client: { select: { name: true, code: true } },
      assignedTo: { select: { name: true } },
      equipment: { select: { brand: true, model: true } },
    },
  });

  return (
    <>
      <PageHeader
        title="Tickets de assistência"
        description="Fila de trabalho da equipa técnica, ordenada pelo prazo de SLA mais próximo."
        actions={
          <ButtonLink href="/gestao/tickets/novo" variant="accent">
            <Plus className="h-4 w-4" aria-hidden />
            Registar pedido
          </ButtonLink>
        }
      />

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Vistas" className="flex flex-wrap gap-2">
          {VIEWS.map((view) => {
            const active = vista === view.value;
            return (
              <Link
                key={view.label}
                href={view.value ? `/gestao/tickets?vista=${view.value}` : '/gestao/tickets'}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-medium transition',
                  active
                    ? 'bg-brand-900 text-white'
                    : 'border border-neutral-200 bg-white text-neutral-700 hover:border-brand-400',
                )}
              >
                {view.label}
              </Link>
            );
          })}
        </nav>

        <form action="/gestao/tickets" className="flex gap-2">
          {vista && <input type="hidden" name="vista" value={vista} />}
          <label htmlFor="q" className="sr-only">
            Pesquisar tickets
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Referência, assunto ou cliente…"
            className="field sm:w-72"
          />
          <button
            type="submit"
            className="rounded-xl bg-brand-900 px-4 text-sm font-semibold text-white transition hover:bg-brand-800"
          >
            Procurar
          </button>
        </form>
      </div>

      <Panel>
        {tickets.length === 0 ? (
          <EmptyState
            icon="ticket"
            title="Nenhum ticket nesta vista"
            description={q ? `Sem resultados para "${q}".` : 'Não há pedidos que correspondam a este filtro.'}
            action={<ButtonLink href="/gestao/tickets?vista=todos">Ver todos os tickets</ButtonLink>}
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Referência</Th>
                <Th>Cliente</Th>
                <Th>Assunto</Th>
                <Th>Estado</Th>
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
                    <span className="text-sm font-medium text-brand-950">{ticket.client.name}</span>
                    <span className="mt-0.5 block font-mono text-xs text-neutral-400">
                      {ticket.client.code}
                    </span>
                  </Td>
                  <Td>
                    <Link
                      href={`/gestao/tickets/${ticket.id}`}
                      className="font-medium text-brand-950 hover:underline"
                    >
                      {ticket.subject}
                    </Link>
                    <span className="mt-0.5 block text-xs text-neutral-500">
                      {TICKET_CHANNEL_LABELS[ticket.channel as TicketChannel] ?? ticket.channel}
                      {ticket.equipment && ` · ${ticket.equipment.brand} ${ticket.equipment.model}`}
                    </span>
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
                  <Td className="text-xs whitespace-nowrap text-neutral-500">
                    {formatDateTime(ticket.createdAt)}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      {tickets.length === 100 && (
        <p className="mt-4 text-center text-xs text-neutral-500">
          A mostrar os 100 tickets mais urgentes. Use a pesquisa para encontrar registos
          específicos.
        </p>
      )}
    </>
  );
}
