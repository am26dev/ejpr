import type { Metadata } from 'next';
import { AlertTriangle, PackageCheck, Recycle, Timer } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { ProductCard } from '@/components/site/Cards';
import { ButtonLink } from '@/components/ui/Button';
import { Section, SectionHeading } from '@/components/ui/Section';
import { prisma } from '@/lib/prisma';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Consumíveis',
  description:
    'Toners, tinteiros, tambores, fusores, rolos e papel para fotocopiadoras e impressoras de todas as marcas. Entrega em Luanda em 24 a 48 horas.',
  alternates: { canonical: '/consumiveis' },
};

const BENEFITS = [
  {
    icon: PackageCheck,
    title: 'Originais e compatíveis testados',
    text: 'Fornecemos consumíveis originais e compatíveis certificados que testamos previamente nos modelos a que se destinam.',
  },
  {
    icon: Timer,
    title: 'Reposição automática',
    text: 'Para clientes com contrato monitorizamos os contadores e entregamos o consumível antes de acabar — sem pedidos de última hora.',
  },
  {
    icon: Recycle,
    title: 'Recolha do usado',
    text: 'Recolhemos gratuitamente toners e tinteiros vazios nas visitas técnicas e nas entregas, para encaminhamento adequado.',
  },
];

export default async function ConsumablesPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { published: true, kind: { in: ['CONSUMIVEL', 'ACESSORIO'] } },
      orderBy: [{ featured: 'desc' }, { order: 'asc' }],
      include: { brand: { select: { name: true } } },
    }),
    prisma.category.findMany({
      where: { published: true, kind: { in: ['CONSUMIVEL', 'ACESSORIO'] } },
      orderBy: { order: 'asc' },
    }),
  ]);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Consumíveis' }]}
        title="Toners, tinteiros, peças e papel"
        description="Stock permanente para os modelos mais utilizados no mercado angolano, com entrega em Luanda em 24 a 48 horas e envio para todas as províncias."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/orcamento" variant="accent" size="lg">
            Encomendar consumíveis
          </ButtonLink>
        </div>
      </PageHero>

      <Section>
        <div className="grid gap-6 md:grid-cols-3">
          {BENEFITS.map((benefit) => (
            <div key={benefit.title} className="card p-7">
              <benefit.icon className="h-8 w-8 text-brand-700" aria-hidden />
              <h2 className="mt-5 text-lg font-bold text-brand-950">{benefit.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">{benefit.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-3.5 rounded-3xl border border-amber-200 bg-amber-50 p-7">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
          <div className="text-sm leading-relaxed text-amber-900">
            <strong className="font-semibold">Cuidado com consumíveis sem origem.</strong> A
            reparação de um equipamento contaminado por uma fuga de toner de má qualidade custa
            habitualmente mais do que a poupança acumulada de vários cartuchos. Se o preço parece
            bom demais, normalmente é.
          </div>
        </div>
      </Section>

      <Section className="bg-cream">
        <SectionHeading
          align="split"
          eyebrow="Catálogo"
          title="Consumíveis e peças em stock"
          description="Não vê a sua referência? Indique-nos a marca e o modelo do equipamento — a etiqueta está normalmente na frente ou na lateral — e confirmamos disponibilidade."
        />

        {categories.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2.5">
            {categories.map((category) => (
              <ButtonLink
                key={category.id}
                href={`/loja?categoria=${category.slug}`}
                variant="outline"
                size="sm"
              >
                {category.name}
              </ButtonLink>
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </Section>

      <CTABand
        title="Quer deixar de se preocupar com o toner?"
        description="Com um contrato de manutenção, monitorizamos os contadores e repomos os consumíveis antes de acabarem. O custo por página inclui tudo."
        primaryLabel="Conhecer os contratos"
        primaryHref="/servicos/contratos-de-manutencao"
      />
    </>
  );
}
