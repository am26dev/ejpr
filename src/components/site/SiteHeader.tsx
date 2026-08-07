'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDown, LayoutDashboard, Mail, Menu, Phone, ShieldCheck, X } from 'lucide-react';

import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
} from '@/components/site/SocialIcons';

import { Logo } from '@/components/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { mainNav, siteConfig } from '@/lib/site';
import { cn } from '@/lib/utils';

type Viewer = { name: string; role: string; home: string } | null;

export function SiteHeader({ viewer }: { viewer: Viewer }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Fecha o menu móvel ao navegar — caso contrário permaneceria aberto sobre a
  // nova página, já que o layout não é remontado entre rotas.
  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Impede o deslocamento da página por trás do menu móvel aberto.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href.split('?')[0]);

  return (
    <header className="sticky top-0 z-50">
      {/* Barra utilitária: assinatura, contacto e redes sociais. */}
      <div className="hidden bg-brand-900 text-white lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-8 py-2 text-xs">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-lime-accent" aria-hidden />
            Assistência técnica especializada em fotocopiadoras e impressoras
          </span>
          <div className="flex items-center gap-6">
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="inline-flex items-center gap-2 transition hover:text-lime-accent"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden />
              {siteConfig.contact.email}
            </a>
            <a
              href={`tel:${siteConfig.contact.phones[0].replace(/\s/g, '')}`}
              className="inline-flex items-center gap-2 transition hover:text-lime-accent"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden />
              {siteConfig.contact.phones[0]}
            </a>
            <span className="flex items-center gap-3 border-l border-white/20 pl-6">
              <a
                href={siteConfig.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook da EJPR"
                className="transition hover:text-lime-accent"
              >
                <FacebookIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram da EJPR"
                className="transition hover:text-lime-accent"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href={siteConfig.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn da EJPR"
                className="transition hover:text-lime-accent"
              >
                <LinkedinIcon className="h-3.5 w-3.5" />
              </a>
            </span>
          </div>
        </div>
      </div>

      <div
        className={cn(
          'border-b transition duration-300',
          scrolled
            ? 'border-neutral-200 bg-white/95 shadow-sm backdrop-blur-md'
            : 'border-transparent bg-white',
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Logo />

          <nav aria-label="Navegação principal" className="hidden items-center gap-1 lg:flex">
            {mainNav.map((item) =>
              item.children ? (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(item.href)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <Link
                    href={item.href}
                    aria-expanded={openMenu === item.href}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition',
                      isActive(item.href)
                        ? 'bg-brand-50 text-brand-900'
                        : 'text-neutral-700 hover:bg-neutral-100 hover:text-brand-900',
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 transition',
                        openMenu === item.href && 'rotate-180',
                      )}
                      aria-hidden
                    />
                  </Link>

                  {openMenu === item.href && (
                    <div className="animate-fade-in absolute top-full left-0 w-80 pt-2">
                      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl shadow-brand-950/10">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="block rounded-xl px-3.5 py-3 transition hover:bg-brand-50"
                          >
                            <span className="block text-sm font-semibold text-brand-950">
                              {child.label}
                            </span>
                            {child.description && (
                              <span className="mt-0.5 block text-xs leading-relaxed text-neutral-500">
                                {child.description}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-full px-3.5 py-2 text-sm font-medium transition',
                    isActive(item.href)
                      ? 'bg-brand-50 text-brand-900'
                      : 'text-neutral-700 hover:bg-neutral-100 hover:text-brand-900',
                  )}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            {viewer ? (
              <ButtonLink href={viewer.home} size="sm" variant="primary" className="hidden sm:inline-flex">
                <LayoutDashboard className="h-4 w-4" aria-hidden />
                {viewer.name.split(' ')[0]}
              </ButtonLink>
            ) : (
              <ButtonLink href="/entrar" size="sm" variant="outline" className="hidden sm:inline-flex">
                Área reservada
              </ButtonLink>
            )}
            <ButtonLink href="/orcamento" size="sm" variant="accent" className="hidden md:inline-flex">
              Pedir orçamento
              <span aria-hidden>»</span>
            </ButtonLink>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="menu-movel"
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              className="rounded-full p-2.5 text-brand-950 transition hover:bg-neutral-100 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="menu-movel"
          className="animate-fade-in fixed inset-x-0 top-[65px] bottom-0 z-40 overflow-y-auto border-t border-neutral-200 bg-white lg:hidden"
        >
          <nav aria-label="Navegação móvel" className="space-y-1 px-5 py-6">
            {mainNav.map((item) => (
              <div key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'block rounded-xl px-4 py-3 text-base font-semibold transition',
                    isActive(item.href) ? 'bg-brand-50 text-brand-900' : 'text-brand-950 hover:bg-neutral-50',
                  )}
                >
                  {item.label}
                </Link>
                {item.children && (
                  <div className="mt-1 mb-2 ml-4 space-y-0.5 border-l border-neutral-200 pl-4">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded-lg px-3 py-2 text-sm text-neutral-600 transition hover:bg-neutral-50 hover:text-brand-900"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div className="!mt-6 space-y-3 border-t border-neutral-200 pt-6">
              <ButtonLink href="/orcamento" variant="accent" size="lg" className="w-full">
                Pedir orçamento
              </ButtonLink>
              <ButtonLink
                href={viewer ? viewer.home : '/entrar'}
                variant="outline"
                size="lg"
                className="w-full"
              >
                {viewer ? 'A minha área' : 'Área reservada'}
              </ButtonLink>
              <a
                href={`tel:${siteConfig.contact.phones[0].replace(/\s/g, '')}`}
                className="flex items-center justify-center gap-2 py-2 text-sm font-medium text-brand-900"
              >
                <Phone className="h-4 w-4" aria-hidden />
                {siteConfig.contact.phones[0]}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
