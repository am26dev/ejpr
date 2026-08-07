import type { MetadataRoute } from 'next';

import { prisma } from '@/lib/prisma';
import { siteConfig } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url.replace(/\/$/, '');

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/sobre-nos`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/servicos`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/loja`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/fotocopiadoras`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/consumiveis`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/aluguer`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/suporte`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/blog`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/faq`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/contacto`, changeFrequency: 'yearly', priority: 0.8 },
    { url: `${base}/orcamento`, changeFrequency: 'yearly', priority: 0.9 },
    { url: `${base}/privacidade`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/termos`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/mapa-do-site`, changeFrequency: 'weekly', priority: 0.3 },
  ];

  try {
    const [services, products, posts] = await Promise.all([
      prisma.service.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.product.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.post.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    return [
      ...staticRoutes,
      ...services.map((service) => ({
        url: `${base}/servicos/${service.slug}`,
        lastModified: service.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      })),
      ...products.map((product) => ({
        url: `${base}/loja/${product.slug}`,
        lastModified: product.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })),
      ...posts.map((post) => ({
        url: `${base}/blog/${post.slug}`,
        lastModified: post.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      })),
    ];
  } catch {
    // Durante a construção sem base de dados acessível, publica-se apenas o
    // conjunto estático em vez de falhar a compilação por inteiro.
    return staticRoutes;
  }
}
