import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { DashboardShell, type NavGroup } from '@/components/dashboard/Shell';
import { getCurrentUser, isManager } from '@/lib/auth';
import { OPEN_TICKET_STATUS, ROLE_LABELS } from '@/lib/constants';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = {
  title: { default: 'Gestão', template: '%s · Gestão EJPR' },
  robots: { index: false, follow: false },
};

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/entrar?next=/gestao');
  if (user.role === 'CLIENTE') redirect('/portal');

  const manager = isManager(user.role);

  const [openTickets, newMessages] = await Promise.all([
    prisma.ticket.count({ where: { status: { in: [...OPEN_TICKET_STATUS] } } }),
    prisma.contactMessage.count({ where: { status: 'NOVO' } }),
  ]);

  const groups: NavGroup[] = [
    {
      items: [
        { label: 'Painel', href: '/gestao', icon: 'dashboard' },
        { label: 'Tickets', href: '/gestao/tickets', icon: 'ticket', badge: openTickets },
        { label: 'Mensagens', href: '/gestao/mensagens', icon: 'inbox', badge: newMessages },
      ],
    },
    {
      title: 'Operação',
      items: [
        { label: 'Clientes', href: '/gestao/clientes', icon: 'building' },
        { label: 'Equipamentos', href: '/gestao/equipamentos', icon: 'printer' },
      ],
    },
  ];

  // O CMS e a gestão de utilizadores são exclusivos de ADMIN e GESTOR: os
  // técnicos usam apenas a fila de tickets e os dados operacionais.
  if (manager) {
    groups.push(
      {
        title: 'Conteúdos do site',
        items: [
          { label: 'Serviços', href: '/gestao/cms/servicos', icon: 'wrench' },
          { label: 'Produtos', href: '/gestao/cms/produtos', icon: 'package' },
          { label: 'Categorias e marcas', href: '/gestao/cms/categorias', icon: 'tags' },
          { label: 'Blog', href: '/gestao/cms/blog', icon: 'news' },
          { label: 'FAQ', href: '/gestao/cms/faq', icon: 'help' },
          { label: 'Testemunhos', href: '/gestao/cms/testemunhos', icon: 'quote' },
          { label: 'Equipa', href: '/gestao/cms/equipa', icon: 'users' },
          { label: 'Assistente virtual', href: '/gestao/cms/assistente', icon: 'bot' },
        ],
      },
      {
        title: 'Administração',
        items: [
          { label: 'Utilizadores', href: '/gestao/utilizadores', icon: 'users' },
          { label: 'Definições', href: '/gestao/definicoes', icon: 'settings' },
        ],
      },
    );
  }

  groups.push({
    title: 'Conta',
    items: [{ label: 'O meu perfil', href: '/gestao/perfil', icon: 'user' }],
  });

  return (
    <DashboardShell
      areaLabel="Área de gestão"
      groups={groups}
      user={{
        name: user.name,
        email: user.email,
        role: user.role,
        subtitle: ROLE_LABELS[user.role] ?? user.role,
      }}
    >
      {children}
    </DashboardShell>
  );
}
