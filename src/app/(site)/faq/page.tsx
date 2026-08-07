import type { Metadata } from 'next';
import Link from 'next/link';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { FaqAccordion } from '@/components/site/FaqAccordion';
import { Section } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Perguntas frequentes',
  description:
    'Respostas às dúvidas mais comuns sobre assistência técnica, contratos de manutenção, aluguer de equipamentos, consumíveis e o portal do cliente da EJPR.',
  alternates: { canonical: '/faq' },
};

export default async function FaqPage() {
  const faqs = await prisma.faq.findMany({
    where: { published: true },
    orderBy: [{ category: 'asc' }, { order: 'asc' }],
  });

  // Agrupa mantendo a ordem de primeira ocorrência de cada categoria.
  const groups = faqs.reduce<Record<string, typeof faqs>>((accumulator, faq) => {
    (accumulator[faq.category] ??= []).push(faq);
    return accumulator;
  }, {});

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Perguntas e respostas geridas no CMS, serializadas como dados estruturados.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHero
        crumbs={[{ label: 'Perguntas frequentes' }]}
        title="Perguntas frequentes"
        description="Reunimos aqui as dúvidas que mais nos colocam. Se não encontrar a sua, o assistente virtual responde a qualquer hora e a equipa está ao telefone em horário de expediente."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[240px_1fr] lg:gap-16">
          <nav aria-label="Categorias" className="lg:sticky lg:top-32 lg:self-start">
            <h2 className="mb-4 text-xs font-bold tracking-widest text-neutral-500 uppercase">
              Categorias
            </h2>
            <ul className="space-y-1">
              {Object.keys(groups).map((category) => (
                <li key={category}>
                  <a
                    href={`#${encodeURIComponent(category)}`}
                    className="block rounded-xl px-3 py-2 text-sm text-neutral-700 transition hover:bg-cream hover:text-brand-800"
                  >
                    {category}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-14">
            {Object.entries(groups).map(([category, items]) => (
              <section key={category} id={encodeURIComponent(category)} className="scroll-mt-32">
                <h2 className="mb-6 text-2xl font-bold text-brand-950">{category}</h2>
                <FaqAccordion items={items} defaultOpen="" />
              </section>
            ))}
          </div>
        </div>

        <div className="mt-16 rounded-3xl bg-cream p-9 text-center">
          <h2 className="text-xl font-bold text-brand-950">Não encontrou a sua resposta?</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-600">
            Envie-nos a sua questão pelo formulário de contacto ou fale com o assistente virtual no
            canto inferior direito do ecrã. Se a pergunta for recorrente, acrescentamo-la a esta
            página.
          </p>
          <Link
            href="/contacto"
            className="mt-6 inline-flex rounded-full bg-brand-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
          >
            Fazer uma pergunta
          </Link>
        </div>
      </Section>

      <CTABand />
    </>
  );
}
