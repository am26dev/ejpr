import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, Package, Phone, RefreshCw, ShieldCheck, Truck } from 'lucide-react';

import { CTABand } from '@/components/site/CTABand';
import { PageHero } from '@/components/site/PageHero';
import { ProductCard } from '@/components/site/Cards';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import {
  PRODUCT_KIND_LABELS,
  STOCK_STATUS_LABELS,
  type ProductKind,
  type StockStatus,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { siteConfig } from '@/lib/site';
import { formatCurrency, parseJson } from '@/lib/utils';

export const revalidate = 300;

type Params = { params: Promise<{ slug: string }> };
type Spec = { label: string; value: string };

export async function generateStaticParams() {
  const products = await prisma.product.findMany({
    where: { published: true },
    select: { slug: true },
  });
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: 'Produto não encontrado' };

  return {
    title: product.name,
    description: product.shortDesc,
    alternates: { canonical: `/loja/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.shortDesc,
      images: product.imageUrl ? [product.imageUrl] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { brand: true, category: true },
  });
  if (!product || !product.published) notFound();

  const related = await prisma.product.findMany({
    where: {
      published: true,
      NOT: { id: product.id },
      OR: [{ categoryId: product.categoryId }, { brandId: product.brandId }],
    },
    orderBy: { order: 'asc' },
    take: 4,
    include: { brand: { select: { name: true } } },
  });

  const specs = parseJson<Spec[]>(product.specs, []);
  const paragraphs = product.description.split('\n').filter((line) => line.trim());

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDesc,
    sku: product.sku ?? undefined,
    brand: product.brand ? { '@type': 'Brand', name: product.brand.name } : undefined,
    image: product.imageUrl ?? undefined,
    offers: {
      '@type': 'Offer',
      priceCurrency: product.currency,
      price: product.priceOnRequest ? undefined : product.price,
      availability:
        product.stockStatus === 'DISPONIVEL'
          ? 'https://schema.org/InStock'
          : product.stockStatus === 'SOB_ENCOMENDA'
            ? 'https://schema.org/PreOrder'
            : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: siteConfig.legalName },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Conteúdo do catálogo, gerido internamente no CMS.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHero
        crumbs={[
          { label: 'Loja', href: '/loja' },
          ...(product.category
            ? [{ label: product.category.name, href: `/loja?categoria=${product.category.slug}` }]
            : []),
          { label: product.name },
        ]}
        title={product.name}
        description={product.shortDesc}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-cream">
              {product.imageUrl ? (
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <span className="flex h-full items-center justify-center text-neutral-400">
                  Sem imagem disponível
                </span>
              )}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Truck, label: 'Entrega em Luanda em 24-48h' },
                { icon: ShieldCheck, label: 'Garantia com assistência local' },
                { icon: RefreshCw, label: 'Disponível também em aluguer' },
              ].map((item) => (
                <div key={item.label} className="card flex flex-col gap-2.5 p-4">
                  <item.icon className="h-5 w-5 text-brand-700" aria-hidden />
                  <span className="text-xs leading-snug text-neutral-600">{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-brand-50 text-brand-800 ring-brand-600/15">
                {PRODUCT_KIND_LABELS[product.kind as ProductKind] ?? product.kind}
              </Badge>
              {product.brand && (
                <Badge className="bg-neutral-100 text-neutral-700 ring-neutral-500/20">
                  {product.brand.name}
                </Badge>
              )}
              <Badge
                className={
                  product.stockStatus === 'DISPONIVEL'
                    ? 'bg-lime-100 text-lime-900 ring-lime-600/20'
                    : 'bg-amber-100 text-amber-900 ring-amber-600/20'
                }
                dot
              >
                {STOCK_STATUS_LABELS[product.stockStatus as StockStatus] ?? product.stockStatus}
              </Badge>
              {product.condition === 'RECONDICIONADO' && (
                <Badge className="bg-amber-100 text-amber-900 ring-amber-600/20">
                  Recondicionado
                </Badge>
              )}
            </div>

            <div className="mt-7 rounded-3xl bg-cream p-7">
              <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                {product.priceOnRequest ? 'Preço' : 'Preço de venda'}
              </p>
              <p className="mt-1.5 text-3xl font-bold text-brand-950">
                {product.priceOnRequest
                  ? 'Sob consulta'
                  : formatCurrency(product.price, product.currency)}
              </p>
              {product.rentable && product.rentalPrice && (
                <p className="mt-2.5 flex items-center gap-2 text-sm text-neutral-600">
                  <RefreshCw className="h-4 w-4 text-brand-600" aria-hidden />
                  Em aluguer desde{' '}
                  <strong className="font-semibold text-brand-950">
                    {formatCurrency(product.rentalPrice, product.currency)}/mês
                  </strong>
                </p>
              )}
              {product.priceOnRequest && (
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
                  O preço depende da configuração, dos acessórios e do contrato de assistência
                  associado. Peça-nos uma proposta — é gratuita e sem compromisso.
                </p>
              )}

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/orcamento" variant="accent" size="lg" className="justify-center">
                  Pedir proposta
                </ButtonLink>
                <a
                  href={`tel:${siteConfig.contact.phones[0].replace(/\s/g, '')}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-neutral-300 bg-white px-6 py-3.5 text-sm font-semibold text-brand-950 transition hover:border-brand-500"
                >
                  <Phone className="h-4 w-4" aria-hidden />
                  Falar connosco
                </a>
              </div>
            </div>

            <div className="prose-ejpr mt-9">
              <h2 className="!mt-0 text-xl">Descrição</h2>
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {specs.length > 0 && (
              <div className="mt-9">
                <h2 className="text-xl font-bold text-brand-950">Ficha técnica</h2>
                <dl className="mt-4 divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200">
                  {specs.map((spec) => (
                    <div key={spec.label} className="grid grid-cols-2 gap-4 px-5 py-3.5 text-sm">
                      <dt className="text-neutral-500">{spec.label}</dt>
                      <dd className="font-medium text-brand-950">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {product.sku && (
              <p className="mt-6 flex items-center gap-2 text-xs text-neutral-500">
                <Package className="h-3.5 w-3.5" aria-hidden />
                Referência: <span className="font-mono">{product.sku}</span>
              </p>
            )}

            <div className="mt-8 rounded-2xl border border-brand-200 bg-brand-50 p-5">
              <p className="flex gap-2.5 text-sm leading-relaxed text-brand-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>
                  Todos os equipamentos incluem instalação, configuração em rede e formação dos
                  utilizadores. Já é cliente?{' '}
                  <Link href="/portal" className="font-semibold underline">
                    Encomende pelo portal
                  </Link>
                  .
                </span>
              </p>
            </div>
          </div>
        </div>
      </Section>

      {related.length > 0 && (
        <Section className="bg-cream">
          <h2 className="text-2xl font-bold text-brand-950">Produtos relacionados</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} {...item} />
            ))}
          </div>
        </Section>
      )}

      <CTABand />
    </>
  );
}
