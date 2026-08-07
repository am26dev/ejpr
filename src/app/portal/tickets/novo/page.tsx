import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';

import { NewTicketForm } from '@/components/forms/NewTicketForm';
import { PageHeader, Panel } from '@/components/dashboard/Pieces';
import { requireUser } from '@/lib/auth';
import { SLA_HOURS } from '@/lib/constants';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = { title: 'Novo pedido de assistência' };

export default async function NewTicketPage() {
  const user = await requireUser('/portal/tickets/novo');

  const [equipment, contract] = await Promise.all([
    prisma.equipment.findMany({
      where: { clientId: user.clientId! },
      orderBy: { brand: 'asc' },
      select: { id: true, brand: true, model: true, serialNumber: true, location: true },
    }),
    prisma.contract.findFirst({
      where: { clientId: user.clientId!, active: true },
      select: { slaLevel: true, reference: true },
    }),
  ]);

  return (
    <>
      <Link
        href="/portal/tickets"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar aos pedidos
      </Link>

      <PageHeader
        title="Abrir pedido de assistência"
        description="Descreva o problema com o máximo de detalhe possível. Quanto mais informação, mais provável é que o técnico chegue com a peça certa logo na primeira visita."
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel className="p-7 sm:p-9">
          <NewTicketForm equipment={equipment} />
        </Panel>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-brand-200 bg-brand-50 p-6">
            <Info className="h-5 w-5 text-brand-700" aria-hidden />
            <h2 className="mt-4 text-sm font-bold text-brand-950">O que acontece a seguir</h2>
            <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-brand-900/85">
              <li>1. O pedido recebe uma referência no formato EJPR-ANO-NÚMERO.</li>
              <li>2. A equipa atribui um técnico e confirma o prazo de intervenção.</li>
              <li>3. Acompanha o estado aqui e recebe as mensagens do técnico no próprio pedido.</li>
              <li>4. Depois de resolvido, pode avaliar o atendimento.</li>
            </ol>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6">
            <h2 className="text-sm font-bold text-brand-950">Prazos por prioridade</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              {Object.entries(SLA_HOURS).map(([priority, hours]) => (
                <div key={priority} className="flex items-center justify-between gap-3">
                  <dt className="text-neutral-600 capitalize">{priority.toLowerCase()}</dt>
                  <dd className="font-semibold text-brand-950">{hours}h</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-neutral-500">
              {contract
                ? `Prazos garantidos ao abrigo do contrato ${contract.reference} (nível ${contract.slaLevel}).`
                : 'Sem contrato activo, os prazos são indicativos e dependem da disponibilidade da equipa.'}
            </p>
          </div>

          <div className="rounded-2xl bg-brand-950 p-6 text-white">
            <h2 className="text-sm font-bold">Equipamento completamente parado?</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-300">
              Escolha a prioridade <strong className="text-white">Crítica</strong> e ligue-nos em
              seguida para {`+244 933 638 799`}. Situações que bloqueiam a actividade são tratadas
              fora da fila normal.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
