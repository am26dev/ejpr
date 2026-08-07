import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Building2, MapPin, Phone, Star, User } from 'lucide-react';

import { Panel } from '@/components/dashboard/Pieces';
import { AssignForm, StatusForm } from '@/components/dashboard/TicketControls';
import { TicketConversation } from '@/components/dashboard/TicketConversation';
import { TicketTimeline } from '@/components/dashboard/TicketTimeline';
import { SlaBadge, TicketPriorityBadge, TicketStatusBadge } from '@/components/dashboard/TicketBadges';
import { requireStaff } from '@/lib/auth';
import {
  TICKET_CATEGORY_LABELS,
  TICKET_CHANNEL_LABELS,
  type TicketCategory,
  type TicketChannel,
  type TicketStatus,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { STATUS_TRANSITIONS } from '@/lib/tickets';
import { cn, formatDateTime, formatNumber } from '@/lib/utils';

export const metadata: Metadata = { title: 'Detalhe do ticket' };

export default async function StaffTicketDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireStaff(`/gestao/tickets/${id}`);

  const [ticket, technicians] = await Promise.all([
    prisma.ticket.findUnique({
      where: { id },
      include: {
        client: true,
        equipment: true,
        assignedTo: { select: { id: true, name: true, jobTitle: true, phone: true } },
        createdBy: { select: { name: true, role: true } },
        comments: {
          orderBy: { createdAt: 'asc' },
          include: { author: { select: { id: true, name: true, role: true } } },
        },
        events: { orderBy: { createdAt: 'desc' }, include: { actor: { select: { name: true } } } },
      },
    }),
    prisma.user.findMany({
      where: { active: true, role: { in: ['TECNICO', 'GESTOR', 'ADMIN'] } },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, jobTitle: true },
    }),
  ]);

  if (!ticket) notFound();

  const allowed = STATUS_TRANSITIONS[ticket.status as TicketStatus] ?? [];

  return (
    <>
      <Link
        href="/gestao/tickets"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar à fila de tickets
      </Link>

      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-sm font-semibold text-brand-700">{ticket.code}</p>
          <span className="text-xs text-neutral-400">
            {TICKET_CHANNEL_LABELS[ticket.channel as TicketChannel] ?? ticket.channel}
          </span>
        </div>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
          {ticket.subject}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <TicketStatusBadge status={ticket.status} />
          <TicketPriorityBadge priority={ticket.priority} />
          <SlaBadge ticket={ticket} />
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Panel title="Descrição do pedido">
            <div className="px-6 py-5">
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-700">
                {ticket.description}
              </p>
              <p className="mt-4 text-xs text-neutral-400">
                Registado por {ticket.createdBy.name} em {formatDateTime(ticket.createdAt)}
              </p>

              {(ticket.onSiteContact || ticket.onSiteAddress) && (
                <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                  <p className="font-semibold">Intervenção noutro local</p>
                  <ul className="mt-2 space-y-1 text-xs">
                    {ticket.onSiteContact && (
                      <li className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5" aria-hidden />
                        {ticket.onSiteContact}
                      </li>
                    )}
                    {ticket.onSitePhone && (
                      <li className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5" aria-hidden />
                        {ticket.onSitePhone}
                      </li>
                    )}
                    {ticket.onSiteAddress && (
                      <li className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5" aria-hidden />
                        {ticket.onSiteAddress}
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </Panel>

          <Panel
            title="Conversa"
            description="As notas internas ficam com fundo destacado e não são visíveis no portal do cliente."
          >
            <TicketConversation
              ticketId={ticket.id}
              comments={ticket.comments}
              viewerId={user.id}
              canPostInternal
            />
          </Panel>

          {ticket.satisfactionRating && (
            <Panel title="Avaliação do cliente">
              <div className="px-6 py-5">
                <div className="flex gap-1" aria-label={`${ticket.satisfactionRating} em 5`}>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className={cn(
                        'h-5 w-5',
                        index < ticket.satisfactionRating!
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-neutral-300',
                      )}
                      aria-hidden
                    />
                  ))}
                </div>
                {ticket.satisfactionComment && (
                  <p className="mt-3 text-sm leading-relaxed text-neutral-700 italic">
                    “{ticket.satisfactionComment}”
                  </p>
                )}
              </div>
            </Panel>
          )}
        </div>

        <aside className="space-y-6">
          <Panel title="Atribuição">
            <AssignForm
              ticketId={ticket.id}
              technicians={technicians}
              currentAssignee={ticket.assignedToId}
              currentPriority={ticket.priority}
            />
          </Panel>

          <Panel title="Actualizar estado">
            <StatusForm
              ticketId={ticket.id}
              currentStatus={ticket.status}
              allowedStatuses={allowed}
              defaults={{
                resolutionNotes: ticket.resolutionNotes ?? '',
                partsUsed: ticket.partsUsed ?? '',
                laborHours: ticket.laborHours?.toString() ?? '',
              }}
            />
          </Panel>

          <Panel title="Cliente">
            <div className="px-6 py-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-brand-950">
                <Building2 className="h-4 w-4 text-brand-600" aria-hidden />
                {ticket.client.name}
              </p>
              <dl className="mt-3 space-y-1.5 text-xs text-neutral-600">
                <div className="flex justify-between gap-3">
                  <dt>Código</dt>
                  <dd className="font-mono">{ticket.client.code}</dd>
                </div>
                {ticket.client.phone && (
                  <div className="flex justify-between gap-3">
                    <dt>Telefone</dt>
                    <dd>{ticket.client.phone}</dd>
                  </div>
                )}
                {ticket.client.email && (
                  <div className="flex justify-between gap-3">
                    <dt>E-mail</dt>
                    <dd className="truncate">{ticket.client.email}</dd>
                  </div>
                )}
                {ticket.client.address && (
                  <div className="flex justify-between gap-3">
                    <dt>Morada</dt>
                    <dd className="text-right">{ticket.client.address}</dd>
                  </div>
                )}
              </dl>
              <Link
                href={`/gestao/clientes/${ticket.clientId}`}
                className="mt-4 inline-block text-xs font-semibold text-brand-700 underline"
              >
                Ver ficha do cliente
              </Link>
            </div>
          </Panel>

          {ticket.equipment && (
            <Panel title="Equipamento">
              <div className="px-6 py-5">
                <p className="text-sm font-semibold text-brand-950">
                  {ticket.equipment.brand} {ticket.equipment.model}
                </p>
                <dl className="mt-3 space-y-1.5 text-xs text-neutral-600">
                  <div className="flex justify-between gap-3">
                    <dt>Nº de série</dt>
                    <dd className="font-mono">{ticket.equipment.serialNumber}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Localização</dt>
                    <dd className="text-right">{ticket.equipment.location ?? '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Contador mono</dt>
                    <dd>{formatNumber(ticket.equipment.counterMono)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt>Contador cor</dt>
                    <dd>{formatNumber(ticket.equipment.counterColor)}</dd>
                  </div>
                </dl>
              </div>
            </Panel>
          )}

          <Panel title="Dados do pedido">
            <dl className="divide-y divide-neutral-100 text-sm">
              {[
                {
                  label: 'Tipo',
                  value:
                    TICKET_CATEGORY_LABELS[ticket.category as TicketCategory] ?? ticket.category,
                },
                { label: 'Prazo de SLA', value: formatDateTime(ticket.slaDueAt) },
                {
                  label: 'Primeira resposta',
                  value: ticket.firstResponseAt ? formatDateTime(ticket.firstResponseAt) : 'Pendente',
                },
                {
                  label: 'Resolvido',
                  value: ticket.resolvedAt ? formatDateTime(ticket.resolvedAt) : '—',
                },
                { label: 'Fechado', value: ticket.closedAt ? formatDateTime(ticket.closedAt) : '—' },
                {
                  label: 'Mão-de-obra',
                  value: ticket.laborHours ? `${ticket.laborHours}h` : '—',
                },
              ].map((row) => (
                <div key={row.label} className="flex justify-between gap-4 px-6 py-3">
                  <dt className="text-neutral-500">{row.label}</dt>
                  <dd className="text-right font-medium text-brand-950">{row.value}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title="Cronologia">
            <TicketTimeline events={ticket.events} />
          </Panel>
        </aside>
      </div>
    </>
  );
}
