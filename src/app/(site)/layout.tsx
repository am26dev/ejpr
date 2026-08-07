import { ChatWidget } from '@/components/chat/ChatWidget';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { WhatsAppButton } from '@/components/site/WhatsAppButton';
import { getCurrentUser } from '@/lib/auth';
import { isStaff } from '@/lib/auth';
import { siteConfig } from '@/lib/site';

/**
 * Dados estruturados da organização — permitem que os motores de busca
 * apresentem morada, contactos e horário directamente nos resultados.
 */
function OrganizationJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: siteConfig.legalName,
    alternateName: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    email: siteConfig.contact.email,
    telephone: siteConfig.contact.phones,
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.contact.address,
      addressLocality: siteConfig.contact.city,
      addressCountry: 'AO',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '17:30',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday'],
        opens: '08:30',
        closes: '13:00',
      },
    ],
    sameAs: [siteConfig.social.facebook, siteConfig.social.instagram, siteConfig.social.linkedin],
    areaServed: { '@type': 'Country', name: 'Angola' },
  };

  return (
    <script
      type="application/ld+json"
      // Objecto construído em código, sem conteúdo introduzido por utilizadores.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  const viewer = user
    ? {
        name: user.name,
        role: user.role,
        home: isStaff(user.role) ? '/gestao' : '/portal',
      }
    : null;

  return (
    <>
      <OrganizationJsonLd />
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-brand-900 focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Saltar para o conteúdo principal
      </a>
      <SiteHeader viewer={viewer} />
      <main id="conteudo">{children}</main>
      <SiteFooter />
      <WhatsAppButton />
      <ChatWidget />
    </>
  );
}
