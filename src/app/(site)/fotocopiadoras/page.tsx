import type { Metadata } from 'next';
import { CheckCircle2, Gauge, Layers, Users } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { ProductCard } from '@/components/site/Cards';
import { ButtonLink } from '@/components/ui/Button';
import { Section, SectionHeading } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Fotocopiadoras e multifunções',
  description:
    'Fotocopiadoras e equipamentos multifunções A3 e A4, monocromáticos e a cores, das principais marcas. Venda e aluguer em Angola com instalação e assistência incluídas.',
  alternates: { canonical: '/fotocopiadoras' },
};

const SIZING = [
  {
    icon: Gauge,
    title: 'Volume mensal',
    text: 'Até 2.000 páginas, um A4 chega. Entre 2.000 e 10.000, um departamental A3 sai mais barato por página. Acima disso, vale a pena distribuir por mais do que um equipamento.',
  },
  {
    icon: Layers,
    title: 'Formato',
    text: 'A3 só se imprimir plantas, mapas, cartazes ou documentos de grande formato. Se não for o caso, um A4 profissional é mais rápido, mais barato e ocupa menos espaço.',
  },
  {
    icon: Users,
    title: 'Número de utilizadores',
    text: 'Acima de dez pessoas por equipamento começam a formar-se filas. É frequentemente melhor ter dois equipamentos médios do que um grande.',
  },
];

export default async function CopiersPage() {
  const products = await prisma.product.findMany({
    where: {
      published: true,
      kind: 'EQUIPAMENTO',
      category: { slug: { in: ['multifuncoes-a3', 'multifuncoes-a4', 'impressoras'] } },
    },
    orderBy: [{ featured: 'desc' }, { order: 'asc' }],
    include: { brand: { select: { name: true } } },
  });

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Fotocopiadoras' }]}
        title="Fotocopiadoras e multifunções para todos os volumes"
        description="Equipamentos A3 e A4, monocromáticos e a cores, novos e recondicionados. Vendemos, alugamos e mantemos — e ajudamos a escolher o modelo certo antes de qualquer decisão."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/orcamento" variant="accent" size="lg">
            Pedir proposta
          </ButtonLink>
          <ButtonLink
            href="/aluguer"
            variant="outline"
            size="lg"
            className="border-white/25 bg-transparent text-white hover:border-lime-accent hover:bg-transparent hover:text-lime-accent"
          >
            Ver condições de aluguer
          </ButtonLink>
        </div>
      </PageHero>

      <Section>
        <SectionHeading
          align="split"
          eyebrow="Antes de escolher"
          title="Três variáveis determinam o equipamento certo"
          description="A maioria dos equipamentos mal escolhidos que encontramos resulta de decisões tomadas sem estes números. São simples de apurar e poupam muito dinheiro."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {SIZING.map((item) => (
            <div key={item.title} className="card p-7">
              <item.icon className="h-8 w-8 text-brand-700" aria-hidden />
              <h3 className="mt-5 text-lg font-bold text-brand-950">{item.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-3xl bg-lime-soft p-8">
          <p className="flex gap-3 text-sm leading-relaxed text-brand-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden />
            <span>
              <strong className="font-semibold">Não sabe o seu volume mensal?</strong> Os
              equipamentos registam contadores internos. Podemos ler os contadores das suas máquinas
              actuais numa visita gratuita e dimensionar a partir de dados reais, não de estimativas.
            </span>
          </p>
        </div>
      </Section>

      <Section className="bg-cream">
        <SectionHeading
          eyebrow="Catálogo"
          title="Equipamentos disponíveis"
          description="Uma selecção dos modelos que instalamos com mais frequência. Trabalhamos com toda a gama das marcas representadas — se procura um modelo específico, fale connosco."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <ButtonLink href="/loja" variant="outline" size="lg">
            Ver catálogo completo
          </ButtonLink>
        </div>
      </Section>

      <CTABand
        title="Quer que dimensionemos o seu parque?"
        description="Fazemos a leitura dos contadores actuais, analisamos o perfil de utilização e propomos a configuração com menor custo total. Sem custo e sem compromisso."
      />
    </>
  );
}
