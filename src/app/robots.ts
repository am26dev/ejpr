import type { MetadataRoute } from 'next';

import { siteConfig } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  const base = siteConfig.url.replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // As áreas reservadas e a API não devem ser indexadas.
        disallow: ['/portal/', '/gestao/', '/api/', '/entrar', '/sem-acesso'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
