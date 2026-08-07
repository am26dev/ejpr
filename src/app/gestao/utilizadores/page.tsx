import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';

import { PageHeader, Panel, TableWrap, Td, Th } from '@/components/dashboard/Pieces';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { requireManager } from '@/lib/auth';
import { ROLE_LABELS, type Role } from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { formatDateTime, parseList } from '@/lib/utils';

export const metadata: Metadata = { title: 'Utilizadores' };

const ROLE_STYLES: Record<Role, string> = {
  ADMIN: 'bg-rose-100 text-rose-800 ring-rose-600/20',
  GESTOR: 'bg-violet-100 text-violet-800 ring-violet-600/20',
  TECNICO: 'bg-sky-100 text-sky-800 ring-sky-600/20',
  CLIENTE: 'bg-neutral-100 text-neutral-700 ring-neutral-500/20',
};

export default async function UsersPage() {
  const manager = await requireManager('/gestao/utilizadores');

  const users = await prisma.user.findMany({
    orderBy: [{ active: 'desc' }, { role: 'asc' }, { name: 'asc' }],
    include: { client: { select: { name: true } } },
  });

  return (
    <>
      <PageHeader
        title="Utilizadores"
        description="Contas de acesso ao back-office e ao portal do cliente."
        actions={
          <ButtonLink href="/gestao/utilizadores/novo" variant="accent">
            <Plus className="h-4 w-4" aria-hidden />
            Novo utilizador
          </ButtonLink>
        }
      />

      <Panel>
        <TableWrap>
          <thead>
            <tr>
              <Th>Nome</Th>
              <Th>E-mail</Th>
              <Th>Perfil</Th>
              <Th>Organização</Th>
              <Th>Último acesso</Th>
              <Th>Estado</Th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="transition hover:bg-cream">
                <Td>
                  <Link
                    href={`/gestao/utilizadores/${user.id}`}
                    className="font-medium text-brand-950 hover:underline"
                  >
                    {user.name}
                  </Link>
                  {user.id === manager.id && (
                    <span className="ml-2 text-xs text-neutral-400">(você)</span>
                  )}
                  {user.jobTitle && (
                    <span className="mt-0.5 block text-xs text-neutral-500">{user.jobTitle}</span>
                  )}
                  {user.skills && (
                    <span className="mt-1 flex flex-wrap gap-1">
                      {parseList(user.skills).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-600"
                        >
                          {skill}
                        </span>
                      ))}
                    </span>
                  )}
                </Td>
                <Td className="text-sm text-neutral-600">{user.email}</Td>
                <Td>
                  <Badge className={ROLE_STYLES[user.role as Role]}>
                    {ROLE_LABELS[user.role as Role] ?? user.role}
                  </Badge>
                </Td>
                <Td className="text-sm text-neutral-600">{user.client?.name ?? '—'}</Td>
                <Td className="text-xs whitespace-nowrap text-neutral-500">
                  {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Nunca'}
                </Td>
                <Td>
                  <Badge
                    className={
                      user.active
                        ? 'bg-lime-100 text-lime-900 ring-lime-600/20'
                        : 'bg-neutral-200 text-neutral-600 ring-neutral-500/20'
                    }
                    dot
                  >
                    {user.active ? 'Activa' : 'Inactiva'}
                  </Badge>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      </Panel>

      <p className="mt-4 text-xs leading-relaxed text-neutral-500">
        As senhas nunca são armazenadas em texto simples. Ao definir uma nova senha, todas as
        sessões abertas desse utilizador são terminadas.
      </p>
    </>
  );
}
