import type { Metadata } from 'next';
import Image from 'next/image';
import { Compass, HandHeart, ShieldCheck, Target } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { TestimonialCard } from '@/components/site/Cards';
import { Section, SectionHeading } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';
import { siteConfig } from '@/lib/site';
import { initials } from '@/lib/utils';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'Sobre nós',
  description:
    'Conheça a EJPR — Especialistas em Fotocopiadoras e Impressoras. História, missão, valores e a equipa que mantém a impressão de centenas de organizações angolanas a funcionar.',
  alternates: { canonical: '/sobre-nos' },
};

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Compromisso verificável',
    text: 'Prazos de resposta ficam por escrito no contrato e são medidos ticket a ticket. Um SLA que não se pode auditar não é um SLA.',
  },
  {
    icon: Target,
    title: 'Dimensionar antes de vender',
    text: 'Recomendamos equipamento a partir do volume real de impressão, não do que é mais fácil de vender. Máquina a mais é dinheiro parado.',
  },
  {
    icon: HandHeart,
    title: 'Transparência nos custos',
    text: 'Custo por página claro, consumíveis incluídos quando contratados e facturação sobre leituras reais dos contadores.',
  },
  {
    icon: Compass,
    title: 'Presença em todo o país',
    text: 'Base operacional em Luanda e rede de técnicos parceiros que nos permite servir clientes com delegações no interior.',
  },
];

const MILESTONES = [
  {
    year: '2010',
    title: 'Início da actividade',
    text: 'A EJPR arranca como oficina de reparação de fotocopiadoras, servindo pequenos escritórios em Luanda.',
  },
  {
    year: '2014',
    title: 'Entrada na venda de equipamento',
    text: 'Com a oficina consolidada, a empresa passa a comercializar equipamento novo e recondicionado das principais marcas.',
  },
  {
    year: '2018',
    title: 'Primeiros contratos de aluguer',
    text: 'Lançamento do modelo de renting com consumíveis e assistência incluídos, resposta à procura de custo previsível.',
  },
  {
    year: '2022',
    title: 'Outsourcing de impressão',
    text: 'A EJPR passa a gerir parques completos de impressão, com monitorização remota e relatórios de utilização.',
  },
  {
    year: '2026',
    title: 'Portal do cliente e plataforma digital',
    text: 'Lançamento do portal com sistema de tickets, registo de parque de equipamentos e assistente virtual disponível 24 horas.',
  },
];

export default async function AboutPage() {
  const [team, testimonials] = await Promise.all([
    prisma.teamMember.findMany({ where: { published: true }, orderBy: { order: 'asc' } }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { order: 'asc' }, take: 3 }),
  ]);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Sobre nós' }]}
        title="Construímos a empresa a começar pela oficina"
        description="Em Angola sempre foi fácil comprar uma fotocopiadora e difícil mantê-la a funcionar. A EJPR existe para resolver a segunda parte do problema."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
            <Image
              src="/imagens/reuniao.svg"
              alt="Equipa da EJPR em reunião com cliente"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div>
            <p className="eyebrow mb-5">
              <span aria-hidden className="text-lime-accent-dark">
                ✳
              </span>
              A nossa história
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
              Quinze anos a manter equipamento a trabalhar
            </h2>

            <div className="prose-ejpr mt-6">
              <p>
                A EJPR — Especialistas em Fotocopiadoras e Impressoras nasceu de uma frustração
                comum a muitas empresas angolanas: máquinas caras, paradas durante semanas à espera
                de uma peça ou de um técnico que nunca aparecia.
              </p>
              <p>
                Começámos pela oficina. Antes de vender qualquer equipamento, quisemos garantir que
                sabíamos repará-lo, que tínhamos peças em stock e que conseguíamos responder no
                prazo que prometíamos. Só depois construímos o catálogo, os contratos de manutenção
                e, mais tarde, os serviços de aluguer e outsourcing.
              </p>
              <p>
                Hoje acompanhamos empresas, clínicas, escolas e instituições públicas em Luanda e
                nas províncias. O parque que assistimos ultrapassa o milhar de equipamentos, e cada
                um tem um histórico completo de intervenções que o cliente pode consultar a qualquer
                momento no portal.
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section className="bg-cream">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-3xl bg-brand-950 p-9 text-white sm:p-11">
            <h2 className="text-2xl font-bold">A nossa missão</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-neutral-300">
              Garantir que nenhuma organização angolana pára por causa de um equipamento de
              impressão. Fazemo-lo com assistência técnica competente, peças disponíveis e
              compromissos de prazo que cumprimos e podemos demonstrar.
            </p>
          </div>

          <div className="rounded-3xl bg-lime-accent p-9 text-brand-950 sm:p-11">
            <h2 className="text-2xl font-bold">A nossa visão</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-brand-900/85">
              Ser a referência nacional em soluções de impressão geridas — o parceiro a quem as
              organizações entregam a impressão para deixarem de pensar nela e se concentrarem na
              sua actividade.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => (
            <div key={value.title} className="card p-7">
              <value.icon className="h-8 w-8 text-brand-700" aria-hidden />
              <h3 className="mt-5 text-base font-bold text-brand-950">{value.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">{value.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          align="center"
          eyebrow="Percurso"
          title="Os marcos que definiram a EJPR"
        />

        <ol className="relative mt-14 space-y-10 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-neutral-200 sm:before:left-1/2">
          {MILESTONES.map((milestone, index) => (
            <li
              key={milestone.year}
              className={`relative pl-10 sm:w-1/2 sm:pl-0 ${
                index % 2 === 0 ? 'sm:pr-12 sm:text-right' : 'sm:ml-auto sm:pl-12'
              }`}
            >
              <span
                aria-hidden
                className={`absolute top-1.5 left-0 h-4 w-4 rounded-full border-4 border-white bg-lime-accent ring-1 ring-neutral-200 sm:left-auto ${
                  index % 2 === 0 ? 'sm:-right-2' : 'sm:-left-2'
                }`}
              />
              <p className="text-sm font-bold tracking-widest text-brand-600">{milestone.year}</p>
              <h3 className="mt-1.5 text-lg font-bold text-brand-950">{milestone.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{milestone.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {team.length > 0 && (
        <Section className="bg-cream">
          <SectionHeading
            align="split"
            eyebrow="A equipa"
            title="As pessoas por trás do serviço"
            description="Uma equipa pequena, estável e certificada — o que significa que o técnico que conhece a sua máquina hoje continuará a conhecê-la no próximo ano."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <article key={member.id} className="card overflow-hidden">
                <div className="relative flex aspect-[4/5] items-center justify-center bg-brand-900">
                  {member.photoUrl ? (
                    <Image
                      src={member.photoUrl}
                      alt={member.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      className="object-cover"
                    />
                  ) : (
                    <span className="font-display text-5xl font-bold text-lime-accent">
                      {initials(member.name)}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-base font-bold text-brand-950">{member.name}</h3>
                  <p className="mt-0.5 text-sm font-medium text-brand-600">{member.role}</p>
                  {member.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-neutral-600">{member.bio}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </Section>
      )}

      <Section>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {siteConfig.stats.map((stat) => (
            <div key={stat.label} className="border-l-4 border-lime-accent pl-6">
              <p className="text-4xl font-bold text-brand-950">{stat.value}</p>
              <p className="mt-2 text-sm leading-snug text-neutral-600">{stat.label}</p>
            </div>
          ))}
        </div>
      </Section>

      {testimonials.length > 0 && (
        <Section className="bg-cream">
          <SectionHeading align="center" eyebrow="Testemunhos" title="O que dizem os nossos clientes" />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.id} {...testimonial} />
            ))}
          </div>
        </Section>
      )}

      <CTABand
        title="Quer conhecer-nos melhor?"
        description="Visite a nossa loja na Paragem da Mutamba ou marque uma visita às suas instalações para avaliarmos o seu parque de impressão."
        primaryLabel="Marcar uma visita"
        primaryHref="/contacto"
      />
    </>
  );
}
