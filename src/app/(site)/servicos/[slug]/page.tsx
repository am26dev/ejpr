import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, CheckCircle2, Phone } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { ServiceIcon } from '@/components/site/ServiceIcon';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';
import { siteConfig } from '@/lib/site';
import { parseJson } from '@/lib/utils';

export const revalidate = 600;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const services = await prisma.service.findMany({
    where: { published: true },
    select: { slug: true },
  });
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service) return { title: 'Serviço não encontrado' };

  return {
    title: service.title,
    description: service.excerpt,
    alternates: { canonical: `/servicos/${service.slug}` },
    openGraph: { title: service.title, description: service.excerpt },
  };
}

export default async function ServiceDetailPage({ params }: Params) {
  const { slug } = await params;

  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service || !service.published) notFound();

  const others = await prisma.service.findMany({
    where: { published: true, NOT: { id: service.id } },
    orderBy: { order: 'asc' },
    take: 4,
  });

  const features = parseJson<string[]>(service.features, []);
  const paragraphs = service.description.split('\n').filter((line) => line.trim());

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Serviços', href: '/servicos' }, { label: service.title }]}
        title={service.title}
        description={service.excerpt}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
          <div>
            {service.imageUrl && (
              <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-3xl">
                <Image
                  src={service.imageUrl}
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              </div>
            )}

            <div className="prose-ejpr">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {features.length > 0 && (
              <div className="mt-10 rounded-3xl bg-cream p-8">
                <h2 className="text-lg font-bold text-brand-950">O que está incluído</h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-2.5 text-sm leading-relaxed text-neutral-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-32 lg:self-start">
            <div className="rounded-3xl bg-brand-950 p-8 text-white">
              <ServiceIcon name={service.icon} className="h-9 w-9 text-lime-accent" />
              <h2 className="mt-6 text-xl font-bold">Falar sobre este serviço</h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                Explique-nos a sua situação e preparamos uma proposta ajustada. Sem custo e sem
                compromisso.
              </p>

              <div className="mt-7 space-y-3">
                <ButtonLink href="/orcamento" variant="accent" size="md" className="w-full justify-center">
                  Pedir orçamento
                </ButtonLink>
                <a
                  href={`tel:${siteConfig.contact.phones[0].replace(/\s/g, '')}`}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold transition hover:border-lime-accent hover:text-lime-accent"
                >
                  <Phone className="h-4 w-4" aria-hidden />
                  {siteConfig.contact.phones[0]}
                </a>
              </div>
            </div>

            <div className="card p-7">
              <h2 className="text-sm font-bold tracking-wide text-brand-950 uppercase">
                Outros serviços
              </h2>
              <ul className="mt-4 space-y-1">
                {others.map((other) => (
                  <li key={other.id}>
                    <Link
                      href={`/servicos/${other.slug}`}
                      className="group flex items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-sm transition hover:bg-cream"
                    >
                      <span className="font-medium text-neutral-700 group-hover:text-brand-800">
                        {other.title}
                      </span>
                      <ArrowUpRight
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-400 group-hover:text-brand-700"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/servicos"
                className="mt-4 inline-block px-3 text-xs font-semibold text-brand-700 underline"
              >
                Ver todos os serviços
              </Link>
            </div>

            <div className="card bg-lime-soft p-7">
              <h2 className="text-base font-bold text-brand-950">Equipamento parado?</h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-900/80">
                Abra um pedido de assistência e receba uma referência para acompanhamento.
              </p>
              <ButtonLink href="/suporte" size="sm" className="mt-5">
                Abrir pedido
              </ButtonLink>
            </div>
          </aside>
        </div>
      </Section>

      <CTABand />
    </>
  );
}
