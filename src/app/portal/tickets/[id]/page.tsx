import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Star } from 'lucide-react';

import { Panel } from '@/components/dashboard/Pieces';
import { TicketConversation } from '@/components/dashboard/TicketConversation';
import { TicketTimeline } from '@/components/dashboard/TicketTimeline';
import { SlaBadge, TicketPriorityBadge, TicketStatusBadge } from '@/components/dashboard/TicketBadges';
import { RatingForm } from '@/components/forms/RatingForm';
import { requireUser } from '@/lib/auth';
import {
  TICKET_CATEGORY_LABELS,
  TICKET_CHANNEL_LABELS,
  type TicketCategory,
  type TicketChannel,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { cn, formatDateTime } from '@/lib/utils';

export const metadata: Metadata = { title: 'Detalhe do pedido' };

type Params = { params: Promise<{ id: string }>; searchParams: Promise<{ criado?: string }> };

export default async function PortalTicketDetail({ params, searchParams }: Params) {
  const { id } = await params;
  const { criado } = await searchParams;

  const user = await requireUser(`/portal/tickets/${id}`);

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      equipment: true,
      assignedTo: { select: { name: true, jobTitle: true, phone: true } },
      createdBy: { select: { name: true } },
      // As notas internas não saem da base de dados para o portal do cliente.
      comments: {
        where: { internal: false },
        orderBy: { createdAt: 'asc' },
        include: { author: { select: { id: true, name: true, role: true } } },
      },
      events: { orderBy: { createdAt: 'desc' }, include: { actor: { select: { name: true } } } },
    },
  });

  if (!ticket || ticket.clientId !== user.clientId) notFound();

  const canRate =
    ['RESOLVIDO', 'FECHADO'].includes(ticket.status) && !ticket.satisfactionRating;

  return (
    <>
      <Link
        href="/portal/tickets"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar aos pedidos
      </Link>

      {criado && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl bg-lime-soft px-5 py-4 text-sm text-brand-900 ring-1 ring-lime-accent-dark/30 ring-inset">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            Pedido registado com sucesso. A referência é{' '}
            <strong className="font-mono font-semibold">{ticket.code}</strong>. A nossa equipa vai
            atribuir um técnico e entrará em contacto.
          </span>
        </div>
      )}

      <header className="mb-8">
        <p className="font-mono text-sm font-semibold text-brand-700">{ticket.code}</p>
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
                Registado por {ticket.createdBy.name} em {formatDateTime(ticket.createdAt)} ·{' '}
                {TICKET_CHANNEL_LABELS[ticket.channel as TicketChannel] ?? ticket.channel}
              </p>
            </div>
          </Panel>

          {ticket.resolutionNotes && (
            <Panel title="Notas de resolução">
              <div className="px-6 py-5">
                <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-700">
                  {ticket.resolutionNotes}
                </p>
                {ticket.partsUsed && (
                  <p className="mt-3 text-sm text-neutral-600">
                    <span className="font-medium text-brand-950">Peças utilizadas:</span>{' '}
                    {ticket.partsUsed}
                  </p>
                )}
              </div>
            </Panel>
          )}

          <Panel title="Conversa com a equipa técnica">
            <TicketConversation
              ticketId={ticket.id}
              comments={ticket.comments}
              viewerId={user.id}
              canPostInternal={false}
            />
          </Panel>

          {canRate && (
            <Panel title="Avaliar o atendimento">
              <RatingForm ticketId={ticket.id} />
            </Panel>
          )}

          {ticket.satisfactionRating && (
            <Panel title="A sua avaliação">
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
          <Panel title="Informação do pedido">
            <dl className="divide-y divide-neutral-100 text-sm">
              {[
                {
                  label: 'Tipo',
                  value:
                    TICKET_CATEGORY_LABELS[ticket.category as TicketCategory] ?? ticket.category,
                },
                { label: 'Aberto em', value: formatDateTime(ticket.createdAt) },
                { label: 'Prazo de resolução', value: formatDateTime(ticket.slaDueAt) },
                {
                  label: 'Primeira resposta',
                  value: ticket.firstResponseAt ? formatDateTime(ticket.firstResponseAt) : 'Pendente',
                },
                {
                  label: 'Resolvido em',
                  value: ticket.resolvedAt ? formatDateTime(ticket.resolvedAt) : '—',
                },
              ].map((row) => (
                <div key={row.label} className="flex justify-between gap-4 px-6 py-3">
                  <dt className="text-neutral-500">{row.label}</dt>
                  <dd className="text-right font-medium text-brand-950">{row.value}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title="Técnico atribuído">
            <div className="px-6 py-5">
              {ticket.assignedTo ? (
                <>
                  <p className="text-sm font-semibold text-brand-950">{ticket.assignedTo.name}</p>
                  {ticket.assignedTo.jobTitle && (
                    <p className="mt-0.5 text-xs text-neutral-500">{ticket.assignedTo.jobTitle}</p>
                  )}
                  {ticket.assignedTo.phone && (
                    <a
                      href={`tel:${ticket.assignedTo.phone.replace(/\s/g, '')}`}
                      className="mt-3 inline-block text-sm font-medium text-brand-700 underline"
                    >
                      {ticket.assignedTo.phone}
                    </a>
                  )}
                </>
              ) : (
                <p className="text-sm text-neutral-500">
                  Ainda por atribuir. A equipa vai designar um técnico em breve.
                </p>
              )}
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
                  {ticket.equipment.location && (
                    <div className="flex justify-between gap-3">
                      <dt>Localização</dt>
                      <dd>{ticket.equipment.location}</dd>
                    </div>
                  )}
                </dl>
                <Link
                  href="/portal/equipamentos"
                  className="mt-4 inline-block text-xs font-semibold text-brand-700 underline"
                >
                  Ver todos os equipamentos
                </Link>
              </div>
            </Panel>
          )}

          <Panel title="Cronologia">
            <TicketTimeline events={ticket.events} />
          </Panel>
        </aside>
      </div>
    </>
  );
}
