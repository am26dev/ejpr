import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Plus } from 'lucide-react';

import { EmptyState, PageHeader, Panel, StatCard, TableWrap, Td, Th } from '@/components/dashboard/Pieces';
import { ClientForm, EquipmentForm } from '@/components/forms/AdminForms';
import { SlaBadge, TicketStatusBadge } from '@/components/dashboard/TicketBadges';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { requireStaff } from '@/lib/auth';
import {
  EQUIPMENT_STATUS_LABELS,
  EQUIPMENT_STATUS_STYLES,
  OPEN_TICKET_STATUS,
  ROLE_LABELS,
  type EquipmentStatus,
  type Role,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';

export const metadata: Metadata = { title: 'Ficha de cliente' };

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireStaff(`/gestao/clientes/${id}`);

  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      equipment: { orderBy: { brand: 'asc' } },
      contracts: { orderBy: { startsAt: 'desc' } },
      users: { orderBy: { name: 'asc' } },
      tickets: {
        orderBy: { createdAt: 'desc' },
        take: 15,
        include: { assignedTo: { select: { name: true } } },
      },
    },
  });

  if (!client) notFound();

  const openTickets = client.tickets.filter((ticket) =>
    (OPEN_TICKET_STATUS as readonly string[]).includes(ticket.status),
  ).length;

  return (
    <>
      <Link
        href="/gestao/clientes"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar aos clientes
      </Link>

      <PageHeader
        title={client.name}
        description={`Código ${client.code} · ${client.address ?? 'Sem morada registada'}`}
        actions={
          <ButtonLink href="/gestao/tickets/novo" variant="accent">
            <Plus className="h-4 w-4" aria-hidden />
            Registar pedido
          </ButtonLink>
        }
      />

      <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Equipamentos" value={client.equipment.length} icon="printer" />
        <StatCard
          label="Pedidos em curso"
          value={openTickets}
          icon="ticket"
          tone={openTickets > 0 ? 'accent' : 'default'}
        />
        <StatCard label="Contratos" value={client.contracts.length} icon="file" />
        <StatCard label="Contas de portal" value={client.users.length} icon="users" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Panel title="Dados do cliente">
            <ClientForm
              defaults={{
                id: client.id,
                name: client.name,
                type: client.type,
                nif: client.nif ?? '',
                contactName: client.contactName ?? '',
                email: client.email ?? '',
                phone: client.phone ?? '',
                address: client.address ?? '',
                city: client.city ?? '',
                province: client.province ?? '',
                notes: client.notes ?? '',
                active: client.active,
              }}
            />
          </Panel>

          <Panel title="Equipamentos" description="Parque registado para este cliente.">
            {client.equipment.length === 0 ? (
              <EmptyState
                icon="printer"
                title="Sem equipamentos"
                description="Registe o primeiro equipamento no formulário ao lado."
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Equipamento</Th>
                    <Th>Nº de série</Th>
                    <Th>Localização</Th>
                    <Th>Contadores</Th>
                    <Th>Estado</Th>
                  </tr>
                </thead>
                <tbody>
                  {client.equipment.map((item) => (
                    <tr key={item.id} className="transition hover:bg-cream">
                      <Td>
                        <Link
                          href={`/gestao/equipamentos?q=${item.serialNumber}`}
                          className="font-medium text-brand-950 hover:underline"
                        >
                          {item.brand} {item.model}
                        </Link>
                      </Td>
                      <Td className="font-mono text-xs text-neutral-600">{item.serialNumber}</Td>
                      <Td className="text-sm text-neutral-600">{item.location ?? '—'}</Td>
                      <Td className="text-xs tabular-nums text-neutral-600">
                        {formatNumber(item.counterMono)} mono
                        {item.counterColor > 0 && (
                          <span className="block">{formatNumber(item.counterColor)} cor</span>
                        )}
                      </Td>
                      <Td>
                        <Badge
                          className={EQUIPMENT_STATUS_STYLES[item.status as EquipmentStatus]}
                          dot
                        >
                          {EQUIPMENT_STATUS_LABELS[item.status as EquipmentStatus] ?? item.status}
                        </Badge>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </Panel>

          <Panel title="Pedidos recentes">
            {client.tickets.length === 0 ? (
              <EmptyState icon="ticket" title="Sem pedidos registados" />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Referência</Th>
                    <Th>Assunto</Th>
                    <Th>Estado</Th>
                    <Th>SLA</Th>
                    <Th>Técnico</Th>
                  </tr>
                </thead>
                <tbody>
                  {client.tickets.map((ticket) => (
                    <tr key={ticket.id} className="transition hover:bg-cream">
                      <Td>
                        <Link
                          href={`/gestao/tickets/${ticket.id}`}
                          className="font-mono text-xs font-semibold text-brand-700 hover:underline"
                        >
                          {ticket.code}
                        </Link>
                      </Td>
                      <Td>
                        <Link
                          href={`/gestao/tickets/${ticket.id}`}
                          className="text-sm font-medium text-brand-950 hover:underline"
                        >
                          {ticket.subject}
                        </Link>
                      </Td>
                      <Td>
                        <TicketStatusBadge status={ticket.status} />
                      </Td>
                      <Td>
                        <SlaBadge ticket={ticket} />
                      </Td>
                      <Td className="text-sm text-neutral-600">
                        {ticket.assignedTo?.name ?? '—'}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            )}
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="Registar equipamento">
            <EquipmentForm
              lockClient
              clients={[]}
              defaults={{
                clientId: client.id,
                type: 'MULTIFUNCOES',
                brand: '',
                model: '',
                serialNumber: '',
                location: '',
                contractType: 'MANUTENCAO',
                status: 'OPERACIONAL',
                counterMono: '0',
                counterColor: '0',
                notes: '',
              }}
            />
          </Panel>

          <Panel title="Contratos">
            {client.contracts.length === 0 ? (
              <EmptyState icon="file" title="Sem contratos" />
            ) : (
              <ul className="divide-y divide-neutral-100">
                {client.contracts.map((contract) => (
                  <li key={contract.id} className="px-6 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono text-xs font-semibold text-brand-700">
                        {contract.reference}
                      </p>
                      <Badge
                        className={
                          contract.active
                            ? 'bg-lime-100 text-lime-900 ring-lime-600/20'
                            : 'bg-neutral-100 text-neutral-600 ring-neutral-500/20'
                        }
                      >
                        {contract.active ? 'Activo' : 'Terminado'}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-sm text-neutral-700">
                      {contract.type} · SLA {contract.slaLevel}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {formatDate(contract.startsAt)} — {formatDate(contract.endsAt)}
                      {contract.monthlyFee !== null &&
                        ` · ${formatCurrency(contract.monthlyFee)}/mês`}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Contas de acesso ao portal">
            {client.users.length === 0 ? (
              <EmptyState
                icon="users"
                title="Sem contas"
                description="Crie uma conta para este cliente aceder ao portal."
                action={<ButtonLink href="/gestao/utilizadores/novo">Criar conta</ButtonLink>}
              />
            ) : (
              <ul className="divide-y divide-neutral-100">
                {client.users.map((account) => (
                  <li key={account.id} className="flex items-start justify-between gap-3 px-6 py-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-brand-950">{account.name}</p>
                      <p className="truncate text-xs text-neutral-500">{account.email}</p>
                    </div>
                    <Badge
                      className={
                        account.active
                          ? 'bg-lime-100 text-lime-900 ring-lime-600/20'
                          : 'bg-neutral-100 text-neutral-600 ring-neutral-500/20'
                      }
                    >
                      {ROLE_LABELS[account.role as Role] ?? account.role}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </aside>
      </div>
    </>
  );
}
