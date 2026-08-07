import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, Phone } from 'lucide-react';

import { EmptyState, PageHeader, Panel } from '@/components/dashboard/Pieces';
import { MessageActions } from '@/components/dashboard/MessageActions';
import { Badge } from '@/components/ui/Badge';
import { requireStaff } from '@/lib/auth';
import {
  MESSAGE_STATUS_LABELS,
  MESSAGE_TYPE_LABELS,
  type MessageStatus,
  type MessageType,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { cn, formatDateTime, parseJson } from '@/lib/utils';

export const metadata: Metadata = { title: 'Mensagens' };

const FILTERS = [
  { value: '', label: 'Por tratar' },
  { value: 'EM_CURSO', label: 'Em curso' },
  { value: 'CONVERTIDO', label: 'Convertidas' },
  { value: 'FECHADO', label: 'Fechadas' },
  { value: 'todas', label: 'Todas' },
];

const STATUS_STYLES: Record<MessageStatus, string> = {
  NOVO: 'bg-sky-100 text-sky-800 ring-sky-600/20',
  EM_CURSO: 'bg-amber-100 text-amber-900 ring-amber-600/20',
  CONVERTIDO: 'bg-lime-100 text-lime-900 ring-lime-600/20',
  FECHADO: 'bg-neutral-200 text-neutral-700 ring-neutral-500/20',
};

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  await requireStaff('/gestao/mensagens');
  const { estado = '' } = await searchParams;

  const [messages, clients] = await Promise.all([
    prisma.contactMessage.findMany({
      where: estado === 'todas' ? {} : { status: estado || 'NOVO' },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { handledBy: { select: { name: true } } },
    }),
    prisma.client.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, code: true },
    }),
  ]);

  return (
    <>
      <PageHeader
        title="Mensagens do site"
        description="Pedidos de contacto, orçamento e assistência recebidos através dos formulários públicos."
      />

      <nav aria-label="Filtrar mensagens" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = estado === filter.value;
          return (
            <Link
              key={filter.label}
              href={filter.value ? `/gestao/mensagens?estado=${filter.value}` : '/gestao/mensagens'}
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

      {messages.length === 0 ? (
        <Panel>
          <EmptyState
            icon="inbox"
            title="Nenhuma mensagem nesta vista"
            description="Assim que chegarem novos pedidos pelo site, aparecem aqui."
          />
        </Panel>
      ) : (
        <div className="space-y-5">
          {messages.map((message) => {
            const payload = parseJson<Record<string, string>>(message.payload, {});
            const extras = Object.entries(payload).filter(([, value]) => value);

            return (
              <article key={message.id} className="rounded-2xl border border-neutral-200 bg-white">
                <header className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 px-6 py-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-bold text-brand-950">{message.name}</h2>
                      <Badge className="bg-brand-50 text-brand-800 ring-brand-600/15">
                        {MESSAGE_TYPE_LABELS[message.type as MessageType] ?? message.type}
                      </Badge>
                      <Badge className={STATUS_STYLES[message.status as MessageStatus]} dot>
                        {MESSAGE_STATUS_LABELS[message.status as MessageStatus] ?? message.status}
                      </Badge>
                    </div>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500">
                      <a
                        href={`mailto:${message.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-brand-700"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden />
                        {message.email}
                      </a>
                      {message.phone && (
                        <a
                          href={`tel:${message.phone.replace(/\s/g, '')}`}
                          className="inline-flex items-center gap-1.5 hover:text-brand-700"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden />
                          {message.phone}
                        </a>
                      )}
                      {message.company && <span>{message.company}</span>}
                      <span>{formatDateTime(message.createdAt)}</span>
                    </p>
                  </div>
                </header>

                <div className="px-6 py-5">
                  {message.subject && (
                    <p className="mb-2 text-sm font-semibold text-brand-950">{message.subject}</p>
                  )}
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-neutral-700">
                    {message.message}
                  </p>

                  {extras.length > 0 && (
                    <dl className="mt-5 grid gap-3 rounded-xl bg-cream p-4 sm:grid-cols-3">
                      {extras.map(([key, value]) => (
                        <div key={key}>
                          <dt className="text-xs text-neutral-500 capitalize">{key}</dt>
                          <dd className="mt-0.5 text-sm font-medium text-brand-950">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {message.handledBy && (
                    <p className="mt-4 text-xs text-neutral-500">
                      Tratada por {message.handledBy.name}
                      {message.handledAt && ` em ${formatDateTime(message.handledAt)}`}
                    </p>
                  )}
                </div>

                <MessageActions
                  messageId={message.id}
                  status={message.status}
                  clients={clients}
                  canConvert={message.status !== 'CONVERTIDO'}
                />
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
