import type { Metadata } from 'next';
import Link from 'next/link';

import { EmptyState, PageHeader, Panel, StatCard, TableWrap, Td, Th } from '@/components/dashboard/Pieces';
import { EquipmentForm } from '@/components/forms/AdminForms';
import { Badge } from '@/components/ui/Badge';
import { requireStaff } from '@/lib/auth';
import {
  CONTRACT_TYPE_LABELS,
  EQUIPMENT_STATUS_LABELS,
  EQUIPMENT_STATUS_STYLES,
  EQUIPMENT_TYPE_LABELS,
  type ContractType,
  type EquipmentStatus,
  type EquipmentType,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { formatDate, formatNumber } from '@/lib/utils';
import type { Prisma } from '@prisma/client';

export const metadata: Metadata = { title: 'Equipamentos' };

export default async function EquipmentPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; estado?: string }>;
}) {
  await requireStaff('/gestao/equipamentos');
  const { q, estado } = await searchParams;

  const where: Prisma.EquipmentWhereInput = {};
  if (q) {
    where.OR = [
      { brand: { contains: q } },
      { model: { contains: q } },
      { serialNumber: { contains: q } },
      { location: { contains: q } },
      { client: { name: { contains: q } } },
    ];
  }
  if (estado) where.status = estado;

  const [equipment, clients, byStatus] = await Promise.all([
    prisma.equipment.findMany({
      where,
      orderBy: [{ status: 'asc' }, { brand: 'asc' }],
      take: 200,
      include: {
        client: { select: { id: true, name: true, code: true } },
        _count: { select: { tickets: true } },
      },
    }),
    prisma.client.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, code: true },
    }),
    prisma.equipment.groupBy({ by: ['status'], _count: true }),
  ]);

  const count = (status: string) =>
    byStatus.find((entry) => entry.status === status)?._count ?? 0;

  return (
    <>
      <PageHeader
        title="Parque de equipamentos"
        description="Todos os equipamentos assistidos pela EJPR, com estado, contadores e histórico de pedidos."
      />

      <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Operacionais"
          value={count('OPERACIONAL')}
          icon="printer"
          href="/gestao/equipamentos?estado=OPERACIONAL"
        />
        <StatCard
          label="Avariados"
          value={count('AVARIADO')}
          icon="wrench"
          tone={count('AVARIADO') > 0 ? 'danger' : 'default'}
          href="/gestao/equipamentos?estado=AVARIADO"
        />
        <StatCard
          label="Em reparação"
          value={count('EM_REPARACAO')}
          icon="settings"
          tone={count('EM_REPARACAO') > 0 ? 'accent' : 'default'}
          href="/gestao/equipamentos?estado=EM_REPARACAO"
        />
        <StatCard
          label="Inactivos"
          value={count('INACTIVO')}
          icon="package"
          href="/gestao/equipamentos?estado=INACTIVO"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <form action="/gestao/equipamentos" className="mb-5 flex gap-2">
            <label htmlFor="q" className="sr-only">
              Pesquisar equipamentos
            </label>
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder="Marca, modelo, nº de série, cliente…"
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
            {equipment.length === 0 ? (
              <EmptyState
                icon="printer"
                title={q || estado ? 'Sem resultados' : 'Ainda não há equipamentos'}
                description="Registe equipamentos no formulário ao lado ou a partir da ficha de cada cliente."
              />
            ) : (
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Equipamento</Th>
                    <Th>Cliente</Th>
                    <Th>Localização</Th>
                    <Th>Contadores</Th>
                    <Th>Regime</Th>
                    <Th>Estado</Th>
                  </tr>
                </thead>
                <tbody>
                  {equipment.map((item) => (
                    <tr key={item.id} className="transition hover:bg-cream">
                      <Td>
                        <span className="block text-sm font-medium text-brand-950">
                          {item.brand} {item.model}
                        </span>
                        <span className="mt-0.5 block font-mono text-xs text-neutral-400">
                          {item.serialNumber}
                        </span>
                        <span className="mt-0.5 block text-xs text-neutral-500">
                          {EQUIPMENT_TYPE_LABELS[item.type as EquipmentType] ?? item.type} ·{' '}
                          {item._count.tickets} pedidos
                        </span>
                      </Td>
                      <Td>
                        <Link
                          href={`/gestao/clientes/${item.client.id}`}
                          className="text-sm text-brand-700 hover:underline"
                        >
                          {item.client.name}
                        </Link>
                      </Td>
                      <Td className="text-sm text-neutral-600">{item.location ?? '—'}</Td>
                      <Td className="text-xs tabular-nums text-neutral-600">
                        {formatNumber(item.counterMono)} mono
                        {item.counterColor > 0 && (
                          <span className="block">{formatNumber(item.counterColor)} cor</span>
                        )}
                        {item.lastServiceAt && (
                          <span className="mt-0.5 block text-neutral-400">
                            Últ. {formatDate(item.lastServiceAt)}
                          </span>
                        )}
                      </Td>
                      <Td className="text-xs text-neutral-600">
                        {CONTRACT_TYPE_LABELS[item.contractType as ContractType] ??
                          item.contractType}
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
        </div>

        <Panel title="Registar equipamento" className="lg:sticky lg:top-8 lg:self-start">
          <EquipmentForm
            clients={clients}
            defaults={{
              clientId: '',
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
      </div>
    </>
  );
}
