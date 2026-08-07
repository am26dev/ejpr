import type { Metadata } from 'next';
import { CheckCircle2, X } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { ProductCard } from '@/components/site/Cards';
import { QuoteForm } from '@/components/forms/QuoteForm';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Section, SectionHeading } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Aluguer de fotocopiadoras e impressoras',
  description:
    'Renting mensal de fotocopiadoras e impressoras em Angola, sem investimento inicial. Equipamento, consumíveis, assistência técnica e substituição incluídos na mensalidade.',
  alternates: { canonical: '/aluguer' },
};

const INCLUDED = [
  'Equipamento profissional adequado ao seu volume',
  'Transporte, instalação e configuração em rede',
  'Formação dos utilizadores nas suas instalações',
  'Toners e consumíveis de substituição',
  'Peças de desgaste e mão-de-obra',
  'Assistência técnica com SLA contratado',
  'Substituição do equipamento em avaria prolongada',
  'Relatórios periódicos de utilização e custos',
];

const NOT_INCLUDED = ['Papel', 'Agrafos e consumíveis especiais de acabamento'];

const PLANS = [
  {
    name: 'Essencial',
    target: 'Escritórios pequenos, até 1.500 páginas por mês',
    sla: 'Resposta em 48 horas úteis',
    features: [
      'Equipamento A4 monocromático ou a cores',
      'Visita preventiva semestral',
      'Consumíveis incluídos',
      'Assistência em horário de expediente',
    ],
    highlight: false,
  },
  {
    name: 'Profissional',
    target: 'Empresas com 5 a 30 utilizadores, até 8.000 páginas',
    sla: 'Resposta em 24 horas úteis',
    features: [
      'Equipamento A3/A4 departamental',
      'Visita preventiva trimestral',
      'Consumíveis e peças incluídos',
      'Digitalização em rede configurada',
      'Relatórios mensais de utilização',
    ],
    highlight: true,
  },
  {
    name: 'Premium',
    target: 'Organizações com actividade crítica e múltiplos equipamentos',
    sla: 'Resposta em 4 horas',
    features: [
      'Parque completo dimensionado à medida',
      'Visita preventiva mensal',
      'Equipamento de substituição garantido',
      'Monitorização remota dos equipamentos',
      'Contabilização por departamento',
      'Gestor de conta dedicado',
    ],
    highlight: false,
  },
];

export default async function RentalPage() {
  const rentals = await prisma.product.findMany({
    where: { published: true, rentable: true },
    orderBy: [{ featured: 'desc' }, { rentalPrice: 'asc' }],
    take: 6,
    include: { brand: { select: { name: true } } },
  });

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Aluguer' }]}
        title="Alugue em vez de comprar. Pague só o que imprime."
        description="Sem investimento inicial, sem gestão de consumíveis, sem surpresas com avarias. Uma mensalidade fixa que inclui tudo o que o equipamento precisa para trabalhar."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="#simulacao" variant="accent" size="lg">
            Simular o meu aluguer
          </ButtonLink>
        </div>
      </PageHero>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="card p-8">
            <h2 className="text-xl font-bold text-brand-950">O que está incluído na mensalidade</h2>
            <ul className="mt-6 space-y-3">
              {INCLUDED.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-neutral-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>

            <h3 className="mt-8 text-sm font-bold tracking-wide text-neutral-500 uppercase">
              Não incluído
            </h3>
            <ul className="mt-3 space-y-2">
              {NOT_INCLUDED.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm text-neutral-500">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-5">
              <span aria-hidden className="text-lime-accent-dark">
                ✳
              </span>
              Quando compensa
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-brand-950">
              O aluguer compensa a partir de cerca de 1.500 páginas por mês
            </h2>

            <div className="prose-ejpr mt-6">
              <p>
                Abaixo desse volume, a compra de um equipamento modesto costuma sair mais barata ao
                fim de alguns anos. Acima dele, o custo dos consumíveis e das reparações começa a
                pesar mais do que a mensalidade — e o aluguer torna-se a opção mais racional.
              </p>
              <p>
                Há ainda situações em que o aluguer é a única opção sensata,
                independentemente do volume: obras e estaleiros, projectos temporários, delegações
                provinciais e organizações que preferem não imobilizar capital em equipamento que se
                deprecia.
              </p>
              <p>
                <strong>Não vendemos aluguer a quem não precisa.</strong> Se, feitas as contas, a
                compra for melhor para si, é isso que lhe diremos.
              </p>
            </div>

            <div className="mt-8 rounded-2xl bg-brand-950 p-7 text-white">
              <p className="text-sm leading-relaxed text-neutral-300">
                Contratos de <strong className="text-white">12, 24 ou 36 meses</strong>. Para obras,
                eventos e projectos temporários temos aluguer de curta duração a partir de um mês.
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section className="bg-cream">
        <SectionHeading
          align="center"
          eyebrow="Níveis de serviço"
          title="Três planos, ajustados à criticidade da sua operação"
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={
                plan.highlight
                  ? 'relative rounded-3xl bg-brand-950 p-8 text-white shadow-xl shadow-brand-900/20'
                  : 'card p-8'
              }
            >
              {plan.highlight && (
                <Badge className="absolute -top-3 left-8 bg-lime-accent text-brand-950 ring-lime-accent-dark/30">
                  Mais contratado
                </Badge>
              )}

              <h3
                className={`text-xl font-bold ${plan.highlight ? 'text-white' : 'text-brand-950'}`}
              >
                {plan.name}
              </h3>
              <p
                className={`mt-2 text-sm leading-relaxed ${
                  plan.highlight ? 'text-neutral-300' : 'text-neutral-600'
                }`}
              >
                {plan.target}
              </p>

              <p
                className={`mt-5 inline-flex rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  plan.highlight ? 'bg-lime-accent text-brand-950' : 'bg-brand-50 text-brand-800'
                }`}
              >
                {plan.sla}
              </p>

              <ul className="mt-6 space-y-2.5">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className={`flex gap-2.5 text-sm leading-relaxed ${
                      plan.highlight ? 'text-neutral-300' : 'text-neutral-700'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        plan.highlight ? 'text-lime-accent' : 'text-brand-600'
                      }`}
                      aria-hidden
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              <ButtonLink
                href="#simulacao"
                variant={plan.highlight ? 'accent' : 'outline'}
                size="md"
                className="mt-8 w-full justify-center"
              >
                Pedir proposta
              </ButtonLink>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-neutral-500">
          Os valores dependem do equipamento, do volume contratado e da duração. Todas as propostas
          são elaboradas caso a caso.
        </p>
      </Section>

      {rentals.length > 0 && (
        <Section>
          <SectionHeading
            eyebrow="Disponíveis para aluguer"
            title="Equipamentos que alugamos com mais frequência"
          />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rentals.map((product) => (
              <ProductCard key={product.id} {...product} />
            ))}
          </div>
        </Section>
      )}

      <Section id="simulacao" className="bg-cream">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Simulação"
              title="Peça a sua proposta de aluguer"
              description="Preencha o formulário com o perfil de utilização da sua organização. Respondemos em 24 a 48 horas úteis com uma proposta concreta."
            />
          </div>

          <div className="card p-8 sm:p-10">
            <QuoteForm defaultInterest="Aluguer de equipamento" />
          </div>
        </div>
      </Section>

      <CTABand
        title="Prefere falar directamente?"
        description="A nossa equipa comercial esclarece dúvidas sobre contratos, prazos e condições ao telefone, em horário de expediente."
        primaryLabel="Ver contactos"
        primaryHref="/contacto"
      />
    </>
  );
}
