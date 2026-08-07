import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';

import { EmptyState, PageHeader, Panel, StatCard } from '@/components/dashboard/Pieces';
import { TicketStatusBadge } from '@/components/dashboard/TicketBadges';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { requireUser } from '@/lib/auth';
import {
  CONTRACT_TYPE_LABELS,
  EQUIPMENT_STATUS_LABELS,
  EQUIPMENT_STATUS_STYLES,
  EQUIPMENT_TYPE_LABELS,
  OPEN_TICKET_STATUS,
  type ContractType,
  type EquipmentStatus,
  type EquipmentType,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { formatDate, formatNumber } from '@/lib/utils';

export const metadata: Metadata = { title: 'Os meus equipamentos' };

export default async function PortalEquipmentPage() {
  const user = await requireUser('/portal/equipamentos');
  const clientId = user.clientId!;

  const equipment = await prisma.equipment.findMany({
    where: { clientId },
    orderBy: [{ status: 'asc' }, { brand: 'asc' }],
    include: {
      tickets: {
        where: { status: { in: [...OPEN_TICKET_STATUS] } },
        orderBy: { createdAt: 'desc' },
        select: { id: true, code: true, status: true, subject: true },
      },
      _count: { select: { tickets: true } },
    },
  });

  const operational = equipment.filter((item) => item.status === 'OPERACIONAL').length;
  const totalPages = equipment.reduce(
    (sum, item) => sum + item.counterMono + item.counterColor,
    0,
  );

  return (
    <>
      <PageHeader
        title="Os meus equipamentos"
        description="Parque registado junto da EJPR, com estado actual, contadores e histórico de intervenções."
        actions={
          <ButtonLink href="/portal/tickets/novo" variant="accent">
            <Plus className="h-4 w-4" aria-hidden />
            Abrir pedido
          </ButtonLink>
        }
      />

      <div className="mb-8 grid gap-5 sm:grid-cols-3">
        <StatCard label="Equipamentos" value={equipment.length} icon="printer" />
        <StatCard
          label="Operacionais"
          value={`${operational}/${equipment.length}`}
          icon="chart"
          tone={operational === equipment.length ? 'accent' : 'default'}
        />
        <StatCard
          label="Páginas contabilizadas"
          value={formatNumber(totalPages)}
          hint="Soma dos contadores registados"
          icon="file"
        />
      </div>

      {equipment.length === 0 ? (
        <Panel>
          <EmptyState
            icon="printer"
            title="Ainda não há equipamentos registados"
            description="Assim que a nossa equipa registar o seu parque, ele aparecerá aqui com o histórico completo de intervenções."
            action={<ButtonLink href="/contacto">Falar com a EJPR</ButtonLink>}
          />
        </Panel>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {equipment.map((item) => (
            <article key={item.id} className="rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase">
                    {EQUIPMENT_TYPE_LABELS[item.type as EquipmentType] ?? item.type}
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-brand-950">
                    {item.brand} {item.model}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-neutral-500">{item.serialNumber}</p>
                </div>
                <Badge className={EQUIPMENT_STATUS_STYLES[item.status as EquipmentStatus]} dot>
                  {EQUIPMENT_STATUS_LABELS[item.status as EquipmentStatus] ?? item.status}
                </Badge>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-neutral-100 pt-5 text-sm">
                <div>
                  <dt className="text-xs text-neutral-500">Localização</dt>
                  <dd className="mt-0.5 font-medium text-brand-950">{item.location ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Regime</dt>
                  <dd className="mt-0.5 font-medium text-brand-950">
                    {CONTRACT_TYPE_LABELS[item.contractType as ContractType] ?? item.contractType}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Contador mono</dt>
                  <dd className="mt-0.5 font-medium text-brand-950">
                    {formatNumber(item.counterMono)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Contador cor</dt>
                  <dd className="mt-0.5 font-medium text-brand-950">
                    {item.counterColor > 0 ? formatNumber(item.counterColor) : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Última intervenção</dt>
                  <dd className="mt-0.5 font-medium text-brand-950">
                    {formatDate(item.lastServiceAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Total de pedidos</dt>
                  <dd className="mt-0.5 font-medium text-brand-950">{item._count.tickets}</dd>
                </div>
              </dl>

              {item.tickets.length > 0 && (
                <div className="mt-5 rounded-xl bg-amber-50 p-4">
                  <p className="text-xs font-semibold text-amber-900">
                    {item.tickets.length === 1
                      ? 'Pedido em curso'
                      : `${item.tickets.length} pedidos em curso`}
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {item.tickets.map((ticket) => (
                      <li key={ticket.id} className="flex items-center justify-between gap-3">
                        <Link
                          href={`/portal/tickets/${ticket.id}`}
                          className="min-w-0 flex-1 truncate text-sm text-amber-900 hover:underline"
                        >
                          <span className="font-mono text-xs">{ticket.code}</span> ·{' '}
                          {ticket.subject}
                        </Link>
                        <TicketStatusBadge status={ticket.status} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <ButtonLink
                href="/portal/tickets/novo"
                variant="outline"
                size="sm"
                className="mt-5"
              >
                Abrir pedido para este equipamento
              </ButtonLink>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
