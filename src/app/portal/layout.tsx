import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { DashboardShell, type NavGroup } from '@/components/dashboard/Shell';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { OPEN_TICKET_STATUS } from '@/lib/constants';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = {
  title: { default: 'Portal do cliente', template: '%s · Portal EJPR' },
  robots: { index: false, follow: false },
};

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/entrar?next=/portal');
  // Um utilizador interno que chegue aqui deve ir para o back-office, que tem
  // visão completa; o portal mostra apenas os dados de um cliente.
  if (isStaff(user.role)) redirect('/gestao');
  if (!user.clientId) redirect('/sem-acesso');

  const openTickets = await prisma.ticket.count({
    where: { clientId: user.clientId, status: { in: [...OPEN_TICKET_STATUS] } },
  });

  const groups: NavGroup[] = [
    {
      items: [
        { label: 'Painel', href: '/portal', icon: 'dashboard' },
        { label: 'Os meus pedidos', href: '/portal/tickets', icon: 'ticket', badge: openTickets },
        { label: 'Novo pedido', href: '/portal/tickets/novo', icon: 'wrench' },
      ],
    },
    {
      title: 'A minha organização',
      items: [
        { label: 'Equipamentos', href: '/portal/equipamentos', icon: 'printer' },
        { label: 'Contratos', href: '/portal/contratos', icon: 'file' },
      ],
    },
    {
      title: 'Conta',
      items: [{ label: 'O meu perfil', href: '/portal/perfil', icon: 'user' }],
    },
  ];

  return (
    <DashboardShell
      areaLabel="Portal do cliente"
      groups={groups}
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
        subtitle: user.clientName,
      }}
    >
      {children}
    </DashboardShell>
  );
}
