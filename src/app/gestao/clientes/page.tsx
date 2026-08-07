import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';

import { EmptyState, PageHeader, Panel, TableWrap, Td, Th } from '@/components/dashboard/Pieces';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { requireStaff } from '@/lib/auth';
import { CLIENT_TYPE_LABELS, OPEN_TICKET_STATUS, type ClientType } from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export const metadata: Metadata = { title: 'Clientes' };

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaff('/gestao/clientes');
  const { q } = await searchParams;

  const where: Prisma.ClientWhereInput = q
    ? {
        OR: [
          { name: { contains: q } },
          { code: { contains: q } },
          { nif: { contains: q } },
          { contactName: { contains: q } },
        ],
      }
    : {};

  const clients = await prisma.client.findMany({
    where,
    orderBy: [{ active: 'desc' }, { name: 'asc' }],
    include: {
      _count: { select: { equipment: true, users: true } },
      tickets: {
        where: { status: { in: [...OPEN_TICKET_STATUS] } },
        select: { id: true },
      },
    },
  });

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Organizações com equipamentos ou contratos junto da EJPR."
        actions={
          <ButtonLink href="/gestao/clientes/novo" variant="accent">
            <Plus className="h-4 w-4" aria-hidden />
            Novo cliente
          </ButtonLink>
        }
      />

      <form action="/gestao/clientes" className="mb-6 flex gap-2 sm:max-w-md">
        <label htmlFor="q" className="sr-only">
          Pesquisar clientes
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Nome, código, NIF ou contacto…"
          className="field"
        />
        <button
          type="submit"
          className="rounded-xl bg-brand-900 px-4 text-sm font-semibold text-white transition hover:bg-brand-800"
        >
          Procurar
        </button>
      </form>

      <Panel>
        {clients.length === 0 ? (
          <EmptyState
            icon="building"
            title={q ? 'Sem resultados' : 'Ainda não há clientes'}
            description={
              q ? `Nenhum cliente corresponde a "${q}".` : 'Registe o primeiro cliente da EJPR.'
            }
            action={<ButtonLink href="/gestao/clientes/novo">Criar cliente</ButtonLink>}
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Cliente</Th>
                <Th>Tipo</Th>
                <Th>Contacto</Th>
                <Th>Equipamentos</Th>
                <Th>Pedidos em curso</Th>
                <Th>Estado</Th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="transition hover:bg-cream">
                  <Td>
                    <Link
                      href={`/gestao/clientes/${client.id}`}
                      className="font-medium text-brand-950 hover:underline"
                    >
                      {client.name}
                    </Link>
                    <span className="mt-0.5 block font-mono text-xs text-neutral-400">
                      {client.code}
                    </span>
                  </Td>
                  <Td className="text-sm text-neutral-600">
                    {CLIENT_TYPE_LABELS[client.type as ClientType] ?? client.type}
                  </Td>
                  <Td className="text-sm text-neutral-600">
                    {client.contactName ?? '—'}
                    {client.phone && (
                      <span className="mt-0.5 block text-xs text-neutral-400">{client.phone}</span>
                    )}
                  </Td>
                  <Td className="text-sm tabular-nums text-neutral-700">
                    {client._count.equipment}
                  </Td>
                  <Td>
                    {client.tickets.length > 0 ? (
                      <Badge className="bg-amber-100 text-amber-900 ring-amber-600/20">
                        {client.tickets.length}
                      </Badge>
                    ) : (
                      <span className="text-sm text-neutral-400">—</span>
                    )}
                  </Td>
                  <Td>
                    <Badge
                      className={
                        client.active
                          ? 'bg-lime-100 text-lime-900 ring-lime-600/20'
                          : 'bg-neutral-100 text-neutral-600 ring-neutral-500/20'
                      }
                      dot
                    >
                      {client.active ? 'Activo' : 'Inactivo'}
                    </Badge>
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
