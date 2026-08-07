import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { PageHeader, Panel } from '@/components/dashboard/Pieces';
import { StaffTicketForm } from '@/components/forms/StaffTicketForm';
import { requireStaff } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = { title: 'Registar pedido' };

export default async function StaffNewTicketPage() {
  await requireStaff('/gestao/tickets/novo');

  const [clients, equipment, technicians] = await Promise.all([
    prisma.client.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, code: true },
    }),
    prisma.equipment.findMany({
      orderBy: { brand: 'asc' },
      select: { id: true, clientId: true, brand: true, model: true, serialNumber: true },
    }),
    prisma.user.findMany({
      where: { active: true, role: { in: ['TECNICO', 'GESTOR', 'ADMIN'] } },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, jobTitle: true },
    }),
  ]);

  return (
    <>
      <Link
        href="/gestao/tickets"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar à fila de tickets
      </Link>

      <PageHeader
        title="Registar pedido de assistência"
        description="Para pedidos recebidos por telefone, e-mail, WhatsApp ou no balcão da loja. O cliente passará a ver o pedido no portal."
      />

      <Panel className="p-7 sm:p-9">
        <StaffTicketForm clients={clients} equipment={equipment} technicians={technicians} />
      </Panel>
    </>
  );
}
