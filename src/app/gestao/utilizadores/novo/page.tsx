import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { PageHeader, Panel } from '@/components/dashboard/Pieces';
import { UserForm } from '@/components/forms/AdminForms';
import { requireManager } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = { title: 'Novo utilizador' };

export default async function NewUserPage() {
  await requireManager('/gestao/utilizadores/novo');

  const clients = await prisma.client.findMany({
    where: { active: true },
    orderBy: { name: 'asc' },
    select: { id: true, name: true, code: true },
  });

  return (
    <>
      <Link
        href="/gestao/utilizadores"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar aos utilizadores
      </Link>

      <PageHeader
        title="Novo utilizador"
        description="Crie contas para a equipa interna ou para contactos de clientes acederem ao portal. Comunique a senha inicial ao utilizador por um canal seguro e peça-lhe que a altere no primeiro acesso."
      />

      <Panel className="max-w-3xl">
        <UserForm
          clients={clients}
          defaults={{
            name: '',
            email: '',
            role: 'CLIENTE',
            jobTitle: '',
            phone: '',
            skills: '',
            clientId: '',
            active: true,
          }}
        />
      </Panel>
    </>
  );
}
