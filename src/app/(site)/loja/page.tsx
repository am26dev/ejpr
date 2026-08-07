import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PackageSearch } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { CatalogFilters } from '@/components/site/CatalogFilters';
import { PageHero } from '@/components/site/PageHero';
import { ProductCard } from '@/components/site/Cards';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { PRODUCT_KIND_LABELS, PRODUCT_KIND } from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Loja',
  description:
    'Catálogo EJPR: fotocopiadoras, multifunções, impressoras, toners, tinteiros, peças e papel das principais marcas, para compra ou aluguer em Angola.',
  alternates: { canonical: '/loja' },
};

type SearchParams = Promise<{
  q?: string;
  categoria?: string;
  marca?: string;
  tipo?: string;
}>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const filters = await searchParams;

  const where: Prisma.ProductWhereInput = { published: true };
  if (filters.categoria) where.category = { slug: filters.categoria };
  if (filters.marca) where.brand = { slug: filters.marca };
  if (filters.tipo && (PRODUCT_KIND as readonly string[]).includes(filters.tipo)) {
    where.kind = filters.tipo;
  }
  if (filters.q) {
    // O SQLite não suporta `mode: 'insensitive'` no Prisma; as colunas de texto
    // usam a colação NOCASE por omissão, pelo que a pesquisa já é insensível.
    where.OR = [
      { name: { contains: filters.q } },
      { shortDesc: { contains: filters.q } },
      { description: { contains: filters.q } },
      { sku: { contains: filters.q } },
    ];
  }

  const [products, categories, brands, counts] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [{ featured: 'desc' }, { order: 'asc' }],
      include: { brand: { select: { name: true } } },
    }),
    prisma.category.findMany({
      where: { published: true },
      orderBy: { order: 'asc' },
      include: { _count: { select: { products: { where: { published: true } } } } },
    }),
    prisma.brand.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
      include: { _count: { select: { products: { where: { published: true } } } } },
    }),
    prisma.product.groupBy({ by: ['kind'], where: { published: true }, _count: true }),
  ]);

  const kindOptions = PRODUCT_KIND.map((kind) => ({
    value: kind,
    label: PRODUCT_KIND_LABELS[kind],
    count: counts.find((entry) => entry.kind === kind)?._count ?? 0,
  })).filter((option) => option.count > 0);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Loja' }]}
        title="Catálogo de equipamentos e consumíveis"
        description="Fotocopiadoras, multifunções, impressoras, toners, peças e papel. Para compra ou aluguer, com instalação, formação e assistência incluídas."
      />

      <Section>
        <div className="grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-12">
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-neutral-100" />}>
              <CatalogFilters
                total={products.length}
                kinds={kindOptions}
                categories={categories
                  .filter((category) => category._count.products > 0)
                  .map((category) => ({
                    value: category.slug,
                    label: category.name,
                    count: category._count.products,
                  }))}
                brands={brands
                  .filter((brand) => brand._count.products > 0)
                  .map((brand) => ({
                    value: brand.slug,
                    label: brand.name,
                    count: brand._count.products,
                  }))}
              />
            </Suspense>
          </aside>

          <div>
            {products.length === 0 ? (
              <div className="card flex flex-col items-center px-8 py-20 text-center">
                <PackageSearch className="h-12 w-12 text-neutral-300" aria-hidden />
                <h2 className="mt-6 text-lg font-bold text-brand-950">
                  Nenhum produto corresponde à sua pesquisa
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-600">
                  Experimente outros filtros ou fale connosco: temos acesso a muito mais referências
                  do que as publicadas no catálogo e conseguimos encomendar equipamentos específicos.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <ButtonLink href="/loja" variant="outline">
                    Limpar filtros
                  </ButtonLink>
                  <ButtonLink href="/orcamento">Pedir uma referência específica</ButtonLink>
                </div>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} {...product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </Section>

      <CTABand
        title="Não encontrou o que procurava?"
        description="Trabalhamos com todas as marcas e conseguimos encomendar referências específicas. Diga-nos o modelo do seu equipamento e confirmamos disponibilidade e prazo."
      />
    </>
  );
}
