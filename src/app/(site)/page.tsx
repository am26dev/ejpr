import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Headset,
  Phone,
  Star,
  Timer,
  Truck,
  Wrench,
} from 'lucide-react';

import { BrandMarquee } from '@/components/site/BrandMarquee';
import { CTABand } from '@/components/site/CTABand';
import { PostCard, ProductCard, ServiceCard, TestimonialCard } from '@/components/site/Cards';
import { FaqAccordion } from '@/components/site/FaqAccordion';
import { ButtonLink } from '@/components/ui/Button';
import { Container, Section, SectionHeading } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';
import { siteConfig } from '@/lib/site';

export const revalidate = 300;

const HERO_IMAGE = '/imagens/hero.svg';
const ABOUT_IMAGE = '/imagens/reuniao.svg';
const ABOUT_IMAGE_2 = '/imagens/tecnico.svg';

const PROCESS = [
  {
    icon: ClipboardList,
    title: 'Diagnóstico',
    text: 'Levantamos o parque existente, o volume real de impressão e os pontos críticos da operação.',
  },
  {
    icon: Wrench,
    title: 'Proposta',
    text: 'Apresentamos a solução dimensionada ao uso real, com custos claros e sem surpresas.',
  },
  {
    icon: Truck,
    title: 'Instalação',
    text: 'Entregamos, configuramos em rede e formamos os utilizadores nas suas instalações.',
  },
  {
    icon: Headset,
    title: 'Acompanhamento',
    text: 'Assistência com SLA, reposição de consumíveis e relatórios periódicos de utilização.',
  },
];

const DIFFERENTIATORS = [
  'Técnicos certificados nas principais marcas do mercado',
  'Peças originais e componentes de desgaste em stock permanente',
  'Portal do cliente com histórico completo de cada equipamento',
  'SLA contratado com prazos verificáveis, não promessas vagas',
  'Equipamento de substituição durante reparações prolongadas',
  'Recolha e encaminhamento de consumíveis usados',
];

export default async function HomePage() {
  const [services, products, posts, testimonials, brands, faqs, ticketCount] = await Promise.all([
    prisma.service.findMany({
      where: { published: true, featured: true },
      orderBy: { order: 'asc' },
      take: 6,
    }),
    prisma.product.findMany({
      where: { published: true, featured: true },
      orderBy: { order: 'asc' },
      take: 4,
      include: { brand: { select: { name: true } } },
    }),
    prisma.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: 'desc' },
      take: 3,
    }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { order: 'asc' }, take: 3 }),
    prisma.brand.findMany({ where: { active: true }, orderBy: { order: 'asc' } }),
    prisma.faq.findMany({ where: { published: true }, orderBy: { order: 'asc' }, take: 5 }),
    prisma.ticket.count(),
  ]);

  const averageRating =
    testimonials.length > 0
      ? testimonials.reduce((sum, item) => sum + item.rating, 0) / testimonials.length
      : 5;

  return (
    <>
      {/* ── Destaque principal ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div className="absolute inset-0">
          <Image
            src={HERO_IMAGE}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-950/95 to-brand-950/50" />
        </div>

        <Container className="relative py-20 sm:py-28 lg:py-32">
          <div className="max-w-3xl">
            <div className="animate-fade-up mb-7 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/10 py-1.5 pr-5 pl-2 backdrop-blur">
              <span className="rounded-full bg-lime-accent px-2.5 py-1 text-xs font-bold text-brand-950">
                {averageRating.toFixed(1)}
              </span>
              <span className="flex gap-0.5" aria-hidden>
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-3.5 w-3.5 fill-lime-accent text-lime-accent" />
                ))}
              </span>
              <span className="text-xs font-medium text-neutral-200">
                Avaliação média dos nossos clientes
              </span>
            </div>

            <h1 className="animate-fade-up text-4xl leading-[1.08] font-bold tracking-tight sm:text-6xl lg:text-[4.25rem]">
              A sua impressão{' '}
              <span className="text-lime-accent">sempre a funcionar</span> — em toda a Angola
            </h1>

            <p className="animate-fade-up mt-7 max-w-xl text-base leading-relaxed text-neutral-300">
              Vendemos, alugamos e mantemos fotocopiadoras e impressoras. Equipa técnica certificada,
              peças originais e prazos de resposta que ficam por escrito no contrato.
            </p>

            <div className="animate-fade-up mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <ButtonLink href="/orcamento" variant="accent" size="lg">
                Pedir orçamento gratuito
                <span aria-hidden>»</span>
              </ButtonLink>

              <a
                href={`tel:${siteConfig.contact.phones[0].replace(/\s/g, '')}`}
                className="group inline-flex items-center gap-3.5"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lime-accent text-brand-950 transition group-hover:scale-105">
                  <Phone className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-left">
                  <span className="block text-[11px] tracking-widest text-neutral-400 uppercase">
                    Ligue-nos
                  </span>
                  <span className="block text-sm font-semibold">{siteConfig.contact.phones[0]}</span>
                </span>
              </a>
            </div>

            <dl className="animate-fade-up mt-14 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-7 border-t border-white/10 pt-9 sm:grid-cols-4">
              {siteConfig.stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-2xl font-bold text-lime-accent sm:text-3xl">{stat.value}</dt>
                  <dd className="mt-1.5 text-xs leading-snug text-neutral-400">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      <BrandMarquee brands={brands} />

      {/* ── Serviços em destaque ───────────────────────────────────────── */}
      <Section className="bg-cream">
        <SectionHeading
          align="split"
          eyebrow="A nossa abordagem"
          title={
            <>
              Tudo o que a impressão da sua
              <br className="hidden sm:block" /> empresa precisa, num só parceiro
            </>
          }
          description="Da escolha do equipamento à reposição do toner, passando pela reparação urgente às sete da manhã. Trabalhamos para que a impressão deixe de ser um assunto que ocupa o seu tempo."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <ServiceCard
              key={service.id}
              slug={service.slug}
              title={service.title}
              excerpt={service.excerpt}
              icon={service.icon}
              tone={index % 3 === 1 ? 'accent' : index % 3 === 2 ? 'dark' : 'light'}
            />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <ButtonLink href="/servicos" variant="outline" size="lg">
            Ver todos os serviços
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
      </Section>

      {/* ── Quem somos ─────────────────────────────────────────────────── */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-3xl">
              <Image
                src={ABOUT_IMAGE}
                alt="Equipa da EJPR em atendimento a cliente"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            <div className="flex flex-col justify-center rounded-3xl bg-lime-accent p-7">
              <CheckCircle2 className="h-8 w-8 text-brand-900" aria-hidden />
              <p className="mt-5 text-3xl font-bold text-brand-950">1200+</p>
              <p className="mt-1.5 text-sm font-medium text-brand-900/80">
                Equipamentos assistidos no mercado angolano
              </p>
            </div>

            <div className="relative aspect-square overflow-hidden rounded-3xl">
              <Image
                src={ABOUT_IMAGE_2}
                alt="Técnico da EJPR em intervenção"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>

          <div>
            <p className="eyebrow mb-5">
              <span aria-hidden className="text-lime-accent-dark">
                ✳
              </span>
              Quem somos
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
              Assistência técnica a sério, não apenas venda de equipamento
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-neutral-600">
              A EJPR nasceu de uma constatação simples: em Angola era fácil comprar uma
              fotocopiadora e difícil mantê-la a funcionar. Construímos a empresa ao contrário do
              habitual — primeiro a oficina e a equipa técnica, só depois o catálogo.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-neutral-600">
              Hoje acompanhamos empresas, clínicas, escolas e instituições públicas com contratos de
              manutenção, aluguer e outsourcing de impressão, com um portal onde cada cliente vê o
              histórico completo do seu parque.
            </p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {DIFFERENTIATORS.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-neutral-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <ButtonLink href="/sobre-nos" size="lg">
                Conhecer a EJPR
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-900 text-sm font-bold text-white">
                  EJ
                </span>
                <span className="text-sm">
                  <span className="block font-semibold text-brand-950">Eduardo J. P. Rodrigues</span>
                  <span className="block text-xs text-neutral-500">Fundador e Director-Geral</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ── Como trabalhamos ───────────────────────────────────────────── */}
      <Section className="bg-brand-950 text-white">
        <SectionHeading
          align="center"
          eyebrow="Como trabalhamos"
          title="Um processo previsível, do primeiro contacto ao acompanhamento"
          className="[&_h2]:text-white [&_p.eyebrow]:border-white/20 [&_p.eyebrow]:bg-white/10 [&_p.eyebrow]:text-white"
        />

        <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((step, index) => (
            <li key={step.title} className="relative">
              {/* Linha que liga os passos em ecrãs largos. */}
              {index < PROCESS.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-7 left-[calc(50%+2.5rem)] hidden h-px w-[calc(100%-5rem)] bg-white/15 lg:block"
                />
              )}
              <div className="relative flex flex-col items-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lime-accent text-brand-950">
                  <step.icon className="h-6 w-6" aria-hidden />
                </span>
                <span className="mt-5 text-xs font-bold tracking-widest text-lime-accent">
                  0{index + 1}
                </span>
                <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* ── Catálogo em destaque ───────────────────────────────────────── */}
      <Section className="bg-cream">
        <SectionHeading
          align="split"
          eyebrow="Catálogo"
          title="Equipamentos e consumíveis em destaque"
          description="Fotocopiadoras, multifunções, impressoras e consumíveis das principais marcas — para compra ou aluguer, com instalação e assistência incluídas."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <ButtonLink href="/loja" size="lg">
            Ver a loja completa
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
          <ButtonLink href="/aluguer" variant="outline" size="lg">
            Condições de aluguer
          </ButtonLink>
        </div>
      </Section>

      {/* ── Suporte ────────────────────────────────────────────────────── */}
      <Section>
        <div className="grid gap-10 rounded-3xl bg-brand-900 p-8 text-white sm:p-12 lg:grid-cols-2 lg:items-center lg:p-16">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide uppercase">
              <Timer className="h-3.5 w-3.5 text-lime-accent" aria-hidden />
              Suporte com prazos
            </p>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Equipamento parado? Abra um pedido e acompanhe-o até à resolução.
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-neutral-300">
              Cada pedido gera um ticket com referência, técnico atribuído e prazo de SLA. No portal
              do cliente vê o estado em tempo real, troca mensagens com a equipa e consulta o
              histórico de todas as intervenções em cada máquina.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <ButtonLink href="/suporte" variant="accent" size="lg">
                Abrir pedido de assistência
              </ButtonLink>
              <ButtonLink
                href="/entrar"
                variant="outline"
                size="lg"
                className="border-white/25 bg-transparent text-white hover:border-lime-accent hover:bg-transparent hover:text-lime-accent"
              >
                Entrar no portal
              </ButtonLink>
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            {[
              { term: '4h', desc: 'Resposta garantida no nível Premium' },
              { term: '24h', desc: 'Intervenção no local em Luanda' },
              { term: `${ticketCount}+`, desc: 'Pedidos registados na plataforma' },
              { term: '18', desc: 'Províncias com cobertura de serviço' },
            ].map((item) => (
              <div key={item.term} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <dt className="text-3xl font-bold text-lime-accent">{item.term}</dt>
                <dd className="mt-2 text-xs leading-relaxed text-neutral-400">{item.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      {/* ── Testemunhos ────────────────────────────────────────────────── */}
      {testimonials.length > 0 && (
        <Section className="bg-cream">
          <SectionHeading
            align="center"
            eyebrow="Testemunhos"
            title="O que dizem quem trabalha connosco"
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.id} {...testimonial} />
            ))}
          </div>
        </Section>
      )}

      {/* ── Blog ───────────────────────────────────────────────────────── */}
      {posts.length > 0 && (
        <Section>
          <SectionHeading
            align="split"
            eyebrow="Do nosso blog"
            title="Conhecimento prático sobre gestão de impressão"
            description="Escrevemos sobre o que vemos na oficina e nas visitas a clientes. Sem jargão comercial."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} {...post} />
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <ButtonLink href="/blog" variant="outline" size="lg">
              Ver todos os artigos
            </ButtonLink>
          </div>
        </Section>
      )}

      {/* ── Perguntas frequentes ───────────────────────────────────────── */}
      {faqs.length > 0 && (
        <Section className="bg-cream">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="Perguntas frequentes"
                title="Respostas às dúvidas mais comuns"
                description="Não encontra o que procura? O assistente virtual responde a qualquer hora e a nossa equipa está ao telefone em horário de expediente."
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/faq" size="md">
                  Ver todas as perguntas
                </ButtonLink>
                <ButtonLink href="/contacto" variant="outline" size="md">
                  Falar connosco
                </ButtonLink>
              </div>
            </div>

            <FaqAccordion items={faqs} />
          </div>
        </Section>
      )}

      <CTABand />

      {/* Ligação discreta para a área reservada, para clientes que chegam pela página inicial. */}
      <div className="border-t border-neutral-200 bg-white py-8">
        <Container>
          <p className="text-center text-sm text-neutral-500">
            Já é cliente EJPR?{' '}
            <Link href="/portal" className="font-semibold text-brand-800 underline">
              Aceda ao portal
            </Link>{' '}
            para acompanhar os seus pedidos e equipamentos.
          </p>
        </Container>
      </div>
    </>
  );
}
