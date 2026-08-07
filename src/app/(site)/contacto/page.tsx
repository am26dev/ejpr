import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';

import { ContactForm } from '@/components/forms/ContactForm';
import { PageHero } from '@/components/site/PageHero';
import { FacebookIcon, InstagramIcon, LinkedinIcon } from '@/components/site/SocialIcons';
import { Section } from '@/components/ui/Section';
import { WHATSAPP_LINK, siteConfig } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contacto',
  description:
    'Contacte a EJPR: Av. Fidel de Castro, Via Expressa, Paragem da Mutamba, Luanda. Telefones, e-mail, horário de funcionamento e formulário de contacto.',
  alternates: { canonical: '/contacto' },
};

export default function ContactPage() {
  const mapQuery = encodeURIComponent(
    `${siteConfig.contact.address}, ${siteConfig.contact.city}, ${siteConfig.contact.country}`,
  );

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Contacto' }]}
        title="Falemos sobre o que precisa"
        description="Estamos na Paragem da Mutamba, em Luanda, com atendimento presencial, balcão de consumíveis e recepção de equipamentos para reparação."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div className="space-y-6">
            <div className="card p-7">
              <MapPin className="h-7 w-7 text-brand-700" aria-hidden />
              <h2 className="mt-5 text-base font-bold text-brand-950">Onde estamos</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                {siteConfig.contact.address}
                <br />
                {siteConfig.contact.city}, {siteConfig.contact.country}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm font-semibold text-brand-700 underline underline-offset-4"
              >
                Abrir no Google Maps
              </a>
            </div>

            <div className="card p-7">
              <Phone className="h-7 w-7 text-brand-700" aria-hidden />
              <h2 className="mt-5 text-base font-bold text-brand-950">Telefones</h2>
              <ul className="mt-2.5 space-y-1.5">
                {siteConfig.contact.phones.map((phone) => (
                  <li key={phone}>
                    <a
                      href={`tel:${phone.replace(/\s/g, '')}`}
                      className="text-sm text-neutral-700 transition hover:text-brand-700"
                    >
                      {phone}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white transition hover:brightness-95"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden />
                Falar por WhatsApp
              </a>
            </div>

            <div className="card p-7">
              <Mail className="h-7 w-7 text-brand-700" aria-hidden />
              <h2 className="mt-5 text-base font-bold text-brand-950">E-mail</h2>
              <ul className="mt-2.5 space-y-2 text-sm">
                <li>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="text-neutral-700 transition hover:text-brand-700"
                  >
                    {siteConfig.contact.email}
                  </a>
                  <span className="block text-xs text-neutral-500">Assuntos gerais e comerciais</span>
                </li>
                <li>
                  <a
                    href={`mailto:${siteConfig.contact.supportEmail}`}
                    className="text-neutral-700 transition hover:text-brand-700"
                  >
                    {siteConfig.contact.supportEmail}
                  </a>
                  <span className="block text-xs text-neutral-500">Assistência técnica</span>
                </li>
              </ul>
            </div>

            <div className="card p-7">
              <Clock className="h-7 w-7 text-brand-700" aria-hidden />
              <h2 className="mt-5 text-base font-bold text-brand-950">Horário</h2>
              <dl className="mt-2.5 space-y-2 text-sm">
                {siteConfig.hours.map((entry) => (
                  <div key={entry.days} className="flex justify-between gap-4">
                    <dt className="text-neutral-500">{entry.days}</dt>
                    <dd className="text-right font-medium text-neutral-800">{entry.time}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="card p-7">
              <h2 className="text-base font-bold text-brand-950">Siga-nos</h2>
              <div className="mt-4 flex gap-3">
                {[
                  { href: siteConfig.social.facebook, Icon: FacebookIcon, label: 'Facebook' },
                  { href: siteConfig.social.instagram, Icon: InstagramIcon, label: 'Instagram' },
                  { href: siteConfig.social.linkedin, Icon: LinkedinIcon, label: 'LinkedIn' },
                ].map(({ href, Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} da EJPR`}
                    className="rounded-full border border-neutral-200 p-3 text-neutral-600 transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-800"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="card p-8 sm:p-10">
              <h2 className="text-2xl font-bold text-brand-950">Envie-nos uma mensagem</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                Respondemos normalmente no mesmo dia útil. Para assuntos urgentes, prefira o
                telefone ou o WhatsApp.
              </p>
              <div className="mt-8">
                <ContactForm />
              </div>
            </div>

            <div className="mt-8 overflow-hidden rounded-3xl border border-neutral-200">
              <iframe
                title="Localização da EJPR no mapa"
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                width="100%"
                height="380"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                style={{ border: 0 }}
              />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
