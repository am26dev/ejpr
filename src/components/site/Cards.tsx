import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Calendar, Clock, Star } from 'lucide-react';

import { ServiceIcon } from '@/components/site/ServiceIcon';
import { Badge } from '@/components/ui/Badge';
import { PRODUCT_KIND_LABELS, STOCK_STATUS_LABELS, type ProductKind, type StockStatus } from '@/lib/constants';
import { cn, formatCurrency, formatDate, parseList } from '@/lib/utils';

type ServiceCardProps = {
  slug: string;
  title: string;
  excerpt: string;
  icon: string;
  /** O terceiro cartão de cada linha recebe o tratamento escuro do layout. */
  tone?: 'light' | 'accent' | 'dark';
};

export function ServiceCard({ slug, title, excerpt, icon, tone = 'light' }: ServiceCardProps) {
  return (
    <Link
      href={`/servicos/${slug}`}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-3xl p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl',
        tone === 'light' && 'border border-neutral-200 bg-white hover:shadow-brand-900/5',
        tone === 'accent' && 'bg-lime-accent text-brand-950 hover:shadow-lime-accent/30',
        tone === 'dark' && 'bg-brand-900 text-white hover:shadow-brand-900/30',
      )}
    >
      {/* Círculo decorativo que reforça o tratamento do cartão em destaque. */}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute -right-10 -bottom-10 h-40 w-40 rounded-full opacity-60 transition duration-500 group-hover:scale-110',
          tone === 'accent' && 'bg-white/20',
          tone === 'dark' && 'bg-white/5',
          tone === 'light' && 'bg-brand-50',
        )}
      />

      <ServiceIcon
        name={icon}
        className={cn(
          'relative h-9 w-9',
          tone === 'light' && 'text-brand-800',
          tone === 'accent' && 'text-brand-900',
          tone === 'dark' && 'text-lime-accent',
        )}
      />

      <h3
        className={cn(
          'relative mt-8 text-lg leading-snug font-bold',
          tone === 'light' && 'text-brand-950',
        )}
      >
        {title}
      </h3>
      <p
        className={cn(
          'relative mt-3 flex-1 text-sm leading-relaxed',
          tone === 'light' && 'text-neutral-600',
          tone === 'accent' && 'text-brand-900/80',
          tone === 'dark' && 'text-neutral-300',
        )}
      >
        {excerpt}
      </p>

      <span
        className={cn(
          'relative mt-7 inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition',
          tone === 'light' && 'bg-brand-900 text-white group-hover:bg-brand-800',
          tone === 'accent' && 'bg-brand-900 text-white',
          tone === 'dark' && 'bg-lime-accent text-brand-950',
        )}
      >
        Saber mais
        <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </Link>
  );
}

type ProductCardProps = {
  slug: string;
  name: string;
  shortDesc: string;
  imageUrl: string | null;
  kind: string;
  condition: string;
  stockStatus: string;
  price: number | null;
  currency: string;
  priceOnRequest: boolean;
  rentable: boolean;
  rentalPrice: number | null;
  brand?: { name: string } | null;
};

export function ProductCard({
  slug,
  name,
  shortDesc,
  imageUrl,
  kind,
  condition,
  stockStatus,
  price,
  currency,
  priceOnRequest,
  rentable,
  rentalPrice,
  brand,
}: ProductCardProps) {
  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <Link href={`/loja/${slug}`} className="relative block aspect-[4/3] overflow-hidden bg-cream">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-neutral-400">
            Sem imagem
          </span>
        )}
        <span className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge className="bg-white/95 text-brand-900 ring-brand-900/10 backdrop-blur">
            {PRODUCT_KIND_LABELS[kind as ProductKind] ?? kind}
          </Badge>
          {condition === 'RECONDICIONADO' && (
            <Badge className="bg-amber-100 text-amber-900 ring-amber-600/20">Recondicionado</Badge>
          )}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {brand && (
          <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase">{brand.name}</p>
        )}
        <h3 className="mt-1.5 text-base leading-snug font-bold text-brand-950">
          <Link href={`/loja/${slug}`} className="transition hover:text-brand-700">
            {name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-neutral-600">
          {shortDesc}
        </p>

        <div className="mt-4 border-t border-neutral-100 pt-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-lg font-bold text-brand-950">
                {priceOnRequest ? 'Sob consulta' : formatCurrency(price, currency)}
              </p>
              {rentable && rentalPrice && (
                <p className="mt-0.5 text-xs text-neutral-500">
                  ou {formatCurrency(rentalPrice, currency)}/mês em aluguer
                </p>
              )}
            </div>
            <Badge
              className={
                stockStatus === 'DISPONIVEL'
                  ? 'bg-lime-100 text-lime-900 ring-lime-600/20'
                  : stockStatus === 'SOB_ENCOMENDA'
                    ? 'bg-amber-100 text-amber-900 ring-amber-600/20'
                    : 'bg-neutral-100 text-neutral-600 ring-neutral-500/20'
              }
            >
              {STOCK_STATUS_LABELS[stockStatus as StockStatus] ?? stockStatus}
            </Badge>
          </div>
        </div>
      </div>
    </article>
  );
}

type PostCardProps = {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  publishedAt: Date | null;
  readingMinutes: number;
  tags: string | null;
};

export function PostCard({
  slug,
  title,
  excerpt,
  coverUrl,
  publishedAt,
  readingMinutes,
  tags,
}: PostCardProps) {
  const tagList = parseList(tags).slice(0, 2);

  return (
    <article className="card card-hover group flex flex-col overflow-hidden">
      <Link href={`/blog/${slug}`} className="relative block aspect-[16/10] overflow-hidden bg-cream">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-sm text-neutral-400">
            EJPR
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden />
            {formatDate(publishedAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {readingMinutes} min de leitura
          </span>
        </div>

        <h3 className="mt-3 text-lg leading-snug font-bold text-brand-950">
          <Link href={`/blog/${slug}`} className="transition hover:text-brand-700">
            {title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-600">
          {excerpt}
        </p>

        {tagList.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {tagList.map((tag) => (
              <Badge key={tag} className="bg-brand-50 text-brand-800 ring-brand-600/15">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export function TestimonialCard({
  name,
  role,
  company,
  quote,
  rating,
}: {
  name: string;
  role: string | null;
  company: string | null;
  quote: string;
  rating: number;
}) {
  return (
    <figure className="card flex h-full flex-col p-7">
      <div className="flex gap-0.5" aria-label={`Avaliação de ${rating} em 5`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              'h-4 w-4',
              index < rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300',
            )}
            aria-hidden
          />
        ))}
      </div>

      <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-neutral-700">
        “{quote}”
      </blockquote>

      <figcaption className="mt-6 flex items-center gap-3 border-t border-neutral-100 pt-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-900 text-sm font-semibold text-white">
          {name
            .split(' ')
            .slice(0, 2)
            .map((part) => part[0])
            .join('')}
        </span>
        <span>
          <span className="block text-sm font-semibold text-brand-950">{name}</span>
          <span className="block text-xs text-neutral-500">
            {[role, company].filter(Boolean).join(' — ')}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
