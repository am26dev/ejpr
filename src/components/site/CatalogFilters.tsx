'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';

import { cn } from '@/lib/utils';

type Option = { value: string; label: string; count?: number };

/**
 * Filtros do catálogo. O estado vive na barra de endereço (searchParams) para
 * que qualquer combinação de filtros seja partilhável e navegável com o botão
 * "voltar" do browser.
 */
export function CatalogFilters({
  categories,
  brands,
  kinds,
  total,
}: {
  categories: Option[];
  brands: Option[];
  kinds: Option[];
  total: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const current = {
    q: searchParams.get('q') ?? '',
    categoria: searchParams.get('categoria') ?? '',
    marca: searchParams.get('marca') ?? '',
    tipo: searchParams.get('tipo') ?? '',
  };

  const hasFilters = Boolean(current.q || current.categoria || current.marca || current.tipo);

  const buildHref = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && params.get(key) !== value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  const onSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('q');
    const params = new URLSearchParams(searchParams.toString());
    if (typeof value === 'string' && value.trim()) params.set('q', value.trim());
    else params.delete('q');
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  const group = (title: string, key: string, options: Option[]) => (
    <div>
      <h3 className="mb-3 text-xs font-bold tracking-widest text-neutral-500 uppercase">{title}</h3>
      <ul className="space-y-1">
        {options.map((option) => {
          const active = current[key as keyof typeof current] === option.value;
          return (
            <li key={option.value}>
              <Link
                href={buildHref(key, option.value)}
                scroll={false}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition',
                  active
                    ? 'bg-brand-900 font-medium text-white'
                    : 'text-neutral-700 hover:bg-cream hover:text-brand-800',
                )}
              >
                <span>{option.label}</span>
                {option.count !== undefined && (
                  <span className={cn('text-xs', active ? 'text-neutral-300' : 'text-neutral-400')}>
                    {option.count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="space-y-8">
      <form onSubmit={onSearch}>
        <label htmlFor="catalogo-q" className="sr-only">
          Pesquisar no catálogo
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-neutral-400"
            aria-hidden
          />
          <input
            id="catalogo-q"
            name="q"
            defaultValue={current.q}
            placeholder="Marca, modelo, referência…"
            className="field pr-4 pl-11"
          />
        </div>
      </form>

      <div className="flex items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <p className="text-sm text-neutral-600">
          <strong className="font-semibold text-brand-950">{total}</strong>{' '}
          {total === 1 ? 'produto' : 'produtos'}
        </p>
        {hasFilters && (
          <Link
            href={pathname}
            scroll={false}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 transition hover:text-rose-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
            Limpar filtros
          </Link>
        )}
      </div>

      {group('Tipo', 'tipo', kinds)}
      {group('Categoria', 'categoria', categories)}
      {group('Marca', 'marca', brands)}
    </div>
  );
}
