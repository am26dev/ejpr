import { Phone } from 'lucide-react';

import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Section';
import { siteConfig } from '@/lib/site';

/** Faixa de chamada à acção usada no fim das páginas do site público. */
export function CTABand({
  title = 'Precisa de uma solução de impressão à medida?',
  description = 'Fale connosco. Fazemos o levantamento das suas necessidades e propomos a solução certa — sem compromisso.',
  primaryLabel = 'Pedir orçamento gratuito',
  primaryHref = '/orcamento',
}: {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
}) {
  return (
    <section className="bg-cream py-16 sm:py-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-brand-950 px-8 py-12 sm:px-14 sm:py-16">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full bg-lime-accent/15 blur-3xl"
          />
          <div className="relative grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-center">
            <div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">{title}</h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-neutral-300">
                {description}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <ButtonLink href={primaryHref} variant="accent" size="lg" className="justify-center">
                {primaryLabel}
                <span aria-hidden>»</span>
              </ButtonLink>
              <a
                href={`tel:${siteConfig.contact.phones[0].replace(/\s/g, '')}`}
                className="inline-flex items-center justify-center gap-3 rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-lime-accent hover:text-lime-accent"
              >
                <Phone className="h-4 w-4" aria-hidden />
                {siteConfig.contact.phones[0]}
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
