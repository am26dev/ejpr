import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { ServiceIcon } from '@/components/site/ServiceIcon';
import { Section, SectionHeading } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';
import { parseJson } from '@/lib/utils';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Serviços',
  description:
    'Assistência técnica, contratos de manutenção, aluguer de equipamentos, outsourcing de impressão, venda de consumíveis, instalação em rede e formação de utilizadores.',
  alternates: { canonical: '/servicos' },
};

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { published: true },
    orderBy: { order: 'asc' },
  });

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Serviços' }]}
        title="Serviços para todo o ciclo de vida do seu equipamento"
        description="Da escolha e instalação à manutenção preventiva, da reparação urgente à gestão integral do parque de impressão."
      />

      <Section>
        <SectionHeading
          align="split"
          eyebrow="O que fazemos"
          title="Oito serviços, um único interlocutor"
          description="Trabalhamos com equipamentos de todas as marcas, tenham sido ou não adquiridos na EJPR. Cada serviço pode ser contratado isoladamente ou integrado num contrato global."
        />

        <div className="mt-12 space-y-6">
          {services.map((service, index) => {
            const features = parseJson<string[]>(service.features, []);
            return (
              <article
                key={service.id}
                className="card overflow-hidden transition duration-300 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-900/5"
              >
                <div className="grid gap-8 p-7 sm:p-9 lg:grid-cols-[auto_1.4fr_1fr] lg:items-start lg:gap-10">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-50">
                    <ServiceIcon name={service.icon} className="h-7 w-7 text-brand-800" />
                  </div>

                  <div>
                    <p className="text-xs font-bold tracking-widest text-brand-500">
                      0{index + 1}
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-brand-950 sm:text-2xl">
                      <Link href={`/servicos/${service.slug}`} className="transition hover:text-brand-700">
                        {service.title}
                      </Link>
                    </h2>
                    <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">
                      {service.excerpt}
                    </p>

                    <Link
                      href={`/servicos/${service.slug}`}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-800"
                    >
                      Ver detalhe do serviço
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>

                  {features.length > 0 && (
                    <ul className="space-y-2.5 rounded-2xl bg-cream p-6">
                      {features.slice(0, 4).map((feature) => (
                        <li
                          key={feature}
                          className="flex gap-2.5 text-sm leading-relaxed text-neutral-700"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                            aria-hidden
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </Section>

      <CTABand
        title="Não sabe qual o serviço certo para o seu caso?"
        description="Descreva-nos a sua situação. Fazemos o levantamento sem custo e dizemos-lhe honestamente o que precisa — mesmo que seja menos do que esperava."
      />
    </>
  );
}
