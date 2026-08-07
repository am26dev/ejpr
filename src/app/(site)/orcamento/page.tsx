import type { Metadata } from 'next';
import { CheckCircle2, Clock3, FileText, Phone } from 'lucide-react';

import { PageHero } from '@/components/site/PageHero';
import { QuoteForm } from '@/components/forms/QuoteForm';
import { Section } from '@/components/ui/Section';
import { siteConfig } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Pedir orçamento',
  description:
    'Peça um orçamento gratuito e sem compromisso para venda, aluguer, manutenção ou outsourcing de impressão. Resposta em 24 a 48 horas úteis.',
  alternates: { canonical: '/orcamento' },
};

const STEPS = [
  {
    icon: FileText,
    title: 'Preenche o formulário',
    text: 'Diga-nos o que procura e como funciona hoje a impressão na sua organização.',
  },
  {
    icon: Phone,
    title: 'Falamos consigo',
    text: 'Um consultor confirma os detalhes e, se necessário, marca uma visita para levantamento.',
  },
  {
    icon: Clock3,
    title: 'Recebe a proposta',
    text: 'Em 24 a 48 horas úteis, com custos detalhados e sem letras pequenas.',
  },
];

export default function QuotePage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Pedir orçamento' }]}
        title="Peça um orçamento gratuito"
        description="Sem compromisso e sem custo. Dimensionamos a solução a partir da sua utilização real — e, se a melhor resposta for não comprar nada, é isso que lhe diremos."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div className="space-y-8 lg:sticky lg:top-32 lg:self-start">
            <div>
              <h2 className="text-xl font-bold text-brand-950">Como funciona</h2>
              <ol className="mt-6 space-y-6">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50">
                      <step.icon className="h-5 w-5 text-brand-800" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-xs font-bold tracking-widest text-brand-500">
                        PASSO {index + 1}
                      </span>
                      <span className="mt-1 block text-base font-bold text-brand-950">
                        {step.title}
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-neutral-600">
                        {step.text}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-3xl bg-lime-soft p-7">
              <h2 className="text-base font-bold text-brand-950">
                Porque perguntamos tantas coisas?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-brand-900/80">
                Porque uma proposta feita sem conhecer o volume, o formato e o número de utilizadores
                é um palpite. Preferimos fazer três perguntas a mais e acertar na primeira.
              </p>
            </div>

            <div className="rounded-3xl bg-brand-950 p-7 text-white">
              <h2 className="text-base font-bold">Prefere falar por telefone?</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-300">
                Ligue-nos em horário de expediente e tratamos do pedido consigo directamente.
              </p>
              <div className="mt-5 space-y-1.5">
                {siteConfig.contact.phones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone.replace(/\s/g, '')}`}
                    className="block text-sm font-semibold text-lime-accent transition hover:text-white"
                  >
                    {phone}
                  </a>
                ))}
              </div>
            </div>

            <ul className="space-y-2.5">
              {[
                'Orçamento gratuito e sem compromisso',
                'Levantamento no local, se necessário',
                'Proposta com custos detalhados',
                'Sem cláusulas escondidas',
              ].map((item) => (
                <li key={item} className="flex gap-2.5 text-sm text-neutral-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-8 sm:p-10">
            <QuoteForm />
          </div>
        </div>
      </Section>
    </>
  );
}
