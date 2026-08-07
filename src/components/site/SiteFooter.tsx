import Link from 'next/link';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';

import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
} from '@/components/site/SocialIcons';

import { Logo } from '@/components/Logo';
import { NewsletterForm } from '@/components/site/NewsletterForm';
import { footerNav, siteConfig } from '@/lib/site';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-brand-950 text-neutral-300">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2.6fr]">
          <div>
            <Logo variant="light" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-neutral-400">
              Especialistas em fotocopiadoras e impressoras. Venda, aluguer, manutenção e reparação
              com assistência técnica em todo o território angolano.
            </p>

            <ul className="mt-7 space-y-3.5 text-sm">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lime-accent" aria-hidden />
                <span>
                  {siteConfig.contact.address}
                  <br />
                  {siteConfig.contact.city}, {siteConfig.contact.country}
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-lime-accent" aria-hidden />
                <span className="flex flex-col gap-0.5">
                  {siteConfig.contact.phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/\s/g, '')}`}
                      className="transition hover:text-lime-accent"
                    >
                      {phone}
                    </a>
                  ))}
                </span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-lime-accent" aria-hidden />
                <span className="flex flex-col gap-0.5">
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="transition hover:text-lime-accent"
                  >
                    {siteConfig.contact.email}
                  </a>
                  <a
                    href={`mailto:${siteConfig.contact.supportEmail}`}
                    className="transition hover:text-lime-accent"
                  >
                    {siteConfig.contact.supportEmail}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-lime-accent" aria-hidden />
                <span className="flex flex-col gap-0.5">
                  {siteConfig.hours.map((entry) => (
                    <span key={entry.days}>
                      <span className="text-neutral-400">{entry.days}:</span> {entry.time}
                    </span>
                  ))}
                </span>
              </li>
            </ul>

            <div className="mt-7 flex items-center gap-3">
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
                  className="rounded-full border border-white/15 p-2.5 text-neutral-300 transition hover:border-lime-accent hover:bg-lime-accent hover:text-brand-950"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {footerNav.map((column) => (
              <div key={column.title}>
                <h2 className="mb-4 text-sm font-semibold tracking-wide text-white uppercase">
                  {column.title}
                </h2>
                <ul className="space-y-2.5 text-sm">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-neutral-400 transition hover:text-lime-accent">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 rounded-3xl border border-white/10 bg-white/5 p-8 sm:p-10">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-xl font-bold text-white">
                Receba dicas de manutenção e novidades
              </h2>
              <p className="mt-2 text-sm text-neutral-400">
                Um e-mail por mês, com conteúdo prático sobre gestão de impressão. Sem publicidade
                de terceiros e pode cancelar quando quiser.
              </p>
            </div>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row">
          <p>
            © {year} {siteConfig.legalName}. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacidade" className="transition hover:text-lime-accent">
              Privacidade
            </Link>
            <Link href="/termos" className="transition hover:text-lime-accent">
              Termos
            </Link>
            <Link href="/mapa-do-site" className="transition hover:text-lime-accent">
              Mapa do site
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
