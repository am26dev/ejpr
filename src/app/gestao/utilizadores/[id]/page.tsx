import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { PageHeader, Panel } from '@/components/dashboard/Pieces';
import { UserForm } from '@/components/forms/AdminForms';
import { requireManager } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { formatDateTime } from '@/lib/utils';

export const metadata: Metadata = { title: 'Editar utilizador' };

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const manager = await requireManager(`/gestao/utilizadores/${id}`);

  const [user, clients, sessions] = await Promise.all([
    prisma.user.findUnique({ where: { id } }),
    prisma.client.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, code: true },
    }),
    prisma.session.findMany({
      where: { userId: id, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  if (!user) notFound();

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
        title={user.name}
        description={`${user.email} · criado em ${formatDateTime(user.createdAt)}`}
      />

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel>
          <UserForm
            clients={clients}
            isSelf={user.id === manager.id}
            defaults={{
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
              jobTitle: user.jobTitle ?? '',
              phone: user.phone ?? '',
              skills: user.skills ?? '',
              clientId: user.clientId ?? '',
              active: user.active,
            }}
          />
        </Panel>

        <Panel title="Sessões activas" description={`${sessions.length} em curso`}>
          {sessions.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-neutral-500">
              Sem sessões abertas neste momento.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {sessions.map((session) => (
                <li key={session.id} className="px-6 py-4">
                  <p className="truncate text-sm text-neutral-700">
                    {session.userAgent ?? 'Dispositivo desconhecido'}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {formatDateTime(session.createdAt)}
                    {session.ip && ` · ${session.ip}`}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p className="border-t border-neutral-100 px-6 py-4 text-xs leading-relaxed text-neutral-500">
            Definir uma nova senha ou desactivar a conta termina imediatamente todas as sessões
            listadas.
          </p>
        </Panel>
      </div>
    </>
  );
}
