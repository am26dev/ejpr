import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { PageHeader, Panel } from '@/components/dashboard/Pieces';
import { ClientForm } from '@/components/forms/AdminForms';
import { requireStaff } from '@/lib/auth';

export const metadata: Metadata = { title: 'Novo cliente' };

export default async function NewClientPage() {
  await requireStaff('/gestao/clientes/novo');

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
        title="Novo cliente"
        description="O código de cliente é atribuído automaticamente. Depois de criado poderá registar equipamentos, contratos e contas de acesso ao portal."
      />

      <Panel>
        <ClientForm
          defaults={{
            name: '',
            type: 'EMPRESA',
            nif: '',
            contactName: '',
            email: '',
            phone: '',
            address: '',
            city: 'Luanda',
            province: 'Luanda',
            notes: '',
            active: true,
          }}
        />
      </Panel>
    </>
  );
}
