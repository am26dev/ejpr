import type { Metadata } from 'next';
import { FileText } from 'lucide-react';

import { EmptyState, PageHeader, Panel } from '@/components/dashboard/Pieces';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';

export const metadata: Metadata = { title: 'Os meus contratos' };

export default async function PortalContractsPage() {
  const user = await requireUser('/portal/contratos');

  const contracts = await prisma.contract.findMany({
    where: { clientId: user.clientId! },
    orderBy: [{ active: 'desc' }, { startsAt: 'desc' }],
  });

  return (
    <>
      <PageHeader
        title="Os meus contratos"
        description="Contratos de manutenção, aluguer e outsourcing celebrados com a EJPR."
      />

      {contracts.length === 0 ? (
        <Panel>
          <EmptyState
            icon="file"
            title="Sem contratos registados"
            description="Um contrato de manutenção transforma um custo imprevisível numa despesa mensal fixa, com prazos de resposta garantidos."
            action={<ButtonLink href="/servicos/contratos-de-manutencao">Conhecer os contratos</ButtonLink>}
          />
        </Panel>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {contracts.map((contract) => (
            <article key={contract.id} className="rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50">
                    <FileText className="h-5 w-5 text-brand-700" aria-hidden />
                  </span>
                  <p className="mt-4 font-mono text-sm font-semibold text-brand-700">
                    {contract.reference}
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-brand-950">{contract.type}</h2>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <Badge
                    className={
                      contract.active
                        ? 'bg-lime-100 text-lime-900 ring-lime-600/20'
                        : 'bg-neutral-100 text-neutral-600 ring-neutral-500/20'
                    }
                    dot
                  >
                    {contract.active ? 'Activo' : 'Terminado'}
                  </Badge>
                  <Badge className="bg-brand-50 text-brand-800 ring-brand-600/15">
                    SLA {contract.slaLevel}
                  </Badge>
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-neutral-100 pt-5 text-sm">
                <div>
                  <dt className="text-xs text-neutral-500">Início</dt>
                  <dd className="mt-0.5 font-medium text-brand-950">
                    {formatDate(contract.startsAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-500">Termo</dt>
                  <dd className="mt-0.5 font-medium text-brand-950">{formatDate(contract.endsAt)}</dd>
                </div>
                {contract.monthlyFee !== null && (
                  <div>
                    <dt className="text-xs text-neutral-500">Mensalidade</dt>
                    <dd className="mt-0.5 font-medium text-brand-950">
                      {formatCurrency(contract.monthlyFee)}
                    </dd>
                  </div>
                )}
                {contract.includedCopies !== null && (
                  <div>
                    <dt className="text-xs text-neutral-500">Cópias incluídas</dt>
                    <dd className="mt-0.5 font-medium text-brand-950">
                      {formatNumber(contract.includedCopies)}/mês
                    </dd>
                  </div>
                )}
              </dl>

              {contract.notes && (
                <p className="mt-5 rounded-xl bg-cream p-4 text-sm leading-relaxed text-neutral-600">
                  {contract.notes}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-2xl bg-brand-950 p-7 text-white">
        <h2 className="text-lg font-bold">Precisa de rever o seu contrato?</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-300">
          Se o volume de impressão mudou, se abriu uma nova delegação ou se precisa de rever os
          prazos de resposta, fale connosco. Os contratos são ajustáveis.
        </p>
        <ButtonLink href="/contacto" variant="accent" size="md" className="mt-5">
          Falar com o gestor de conta
        </ButtonLink>
      </div>
    </>
  );
}
