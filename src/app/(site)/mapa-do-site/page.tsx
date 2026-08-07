import type { Metadata } from 'next';
import Link from 'next/link';

import { PageHero } from '@/components/site/PageHero';
import { Section } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Mapa do site',
  description: 'Índice completo de todas as páginas do site da EJPR.',
  alternates: { canonical: '/mapa-do-site' },
};

export default async function SitemapPage() {
  const [services, products, posts] = await Promise.all([
    prisma.service.findMany({ where: { published: true }, orderBy: { order: 'asc' } }),
    prisma.product.findMany({ where: { published: true }, orderBy: { name: 'asc' } }),
    prisma.post.findMany({ where: { published: true }, orderBy: { publishedAt: 'desc' } }),
  ]);

  const groups = [
    {
      title: 'Institucional',
      links: [
        { label: 'Início', href: '/' },
        { label: 'Sobre nós', href: '/sobre-nos' },
        { label: 'Contacto', href: '/contacto' },
        { label: 'Pedir orçamento', href: '/orcamento' },
        { label: 'Perguntas frequentes', href: '/faq' },
        { label: 'Política de privacidade', href: '/privacidade' },
        { label: 'Termos e condições', href: '/termos' },
      ],
    },
    {
      title: 'Serviços',
      links: [
        { label: 'Todos os serviços', href: '/servicos' },
        ...services.map((service) => ({
          label: service.title,
          href: `/servicos/${service.slug}`,
        })),
      ],
    },
    {
      title: 'Produtos',
      links: [
        { label: 'Loja', href: '/loja' },
        { label: 'Fotocopiadoras', href: '/fotocopiadoras' },
        { label: 'Consumíveis', href: '/consumiveis' },
        { label: 'Aluguer', href: '/aluguer' },
      ],
    },
    {
      title: 'Suporte e área reservada',
      links: [
        { label: 'Centro de suporte', href: '/suporte' },
        { label: 'Entrar', href: '/entrar' },
        { label: 'Portal do cliente', href: '/portal' },
        { label: 'Os meus pedidos', href: '/portal/tickets' },
        { label: 'Abrir pedido', href: '/portal/tickets/novo' },
      ],
    },
    {
      title: 'Blog',
      links: [
        { label: 'Todos os artigos', href: '/blog' },
        ...posts.map((post) => ({ label: post.title, href: `/blog/${post.slug}` })),
      ],
    },
  ];

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Mapa do site' }]}
        title="Mapa do site"
        description="Todas as páginas do site, organizadas por área."
      />

      <Section>
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.title}>
              <h2 className="mb-4 text-sm font-bold tracking-widest text-brand-700 uppercase">
                {group.title}
              </h2>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-neutral-700 transition hover:text-brand-800 hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="sm:col-span-2 lg:col-span-3">
            <h2 className="mb-4 text-sm font-bold tracking-widest text-brand-700 uppercase">
              Catálogo ({products.length} produtos)
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/loja/${product.slug}`}
                    className="text-sm text-neutral-700 transition hover:text-brand-800 hover:underline"
                  >
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
}
