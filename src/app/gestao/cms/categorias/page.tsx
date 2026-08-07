import type { Metadata } from 'next';
import { Trash2 } from 'lucide-react';

import { PageHeader, Panel } from '@/components/dashboard/Pieces';
import { TaxonomyForm } from '@/components/forms/AdminForms';
import { Badge } from '@/components/ui/Badge';
import { requireManager } from '@/lib/auth';
import { deleteTaxonomy } from '@/lib/actions/admin';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = { title: 'Categorias e marcas' };

const KIND_LABELS: Record<string, string> = {
  EQUIPAMENTO: 'Equipamentos',
  CONSUMIVEL: 'Consumíveis',
  ACESSORIO: 'Acessórios',
};

export default async function TaxonomyPage() {
  await requireManager('/gestao/cms/categorias');

  const [categories, brands] = await Promise.all([
    prisma.category.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { products: true } } },
    }),
    prisma.brand.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { products: true } } },
    }),
  ]);

  return (
    <>
      <PageHeader
        title="Categorias e marcas"
        description="Estrutura de organização do catálogo. As categorias agrupam produtos na loja; as marcas aparecem também na faixa da página inicial."
      />

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-5">
          <h2 className="text-lg font-bold text-brand-950">Categorias ({categories.length})</h2>

          <Panel title="Adicionar categoria">
            <TaxonomyForm kind="categoria" />
          </Panel>

          <div className="space-y-4">
            {categories.map((category) => (
              <Panel key={category.id}>
                <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-6 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-brand-950">{category.name}</p>
                    <p className="mt-0.5 font-mono text-xs text-neutral-400">/{category.slug}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge className="bg-neutral-100 text-neutral-700 ring-neutral-500/20">
                      {KIND_LABELS[category.kind] ?? category.kind}
                    </Badge>
                    <span className="text-xs text-neutral-500">
                      {category._count.products}{' '}
                      {category._count.products === 1 ? 'produto' : 'produtos'}
                    </span>
                  </div>
                </div>

                <TaxonomyForm
                  kind="categoria"
                  defaults={{
                    id: category.id,
                    name: category.name,
                    slug: category.slug,
                    description: category.description ?? '',
                    logoUrl: '',
                    categoryKind: category.kind,
                    order: String(category.order),
                    active: category.published,
                  }}
                />

                <form action={deleteTaxonomy} className="border-t border-neutral-100 px-6 py-3">
                  <input type="hidden" name="id" value={category.id} />
                  <input type="hidden" name="kind" value="categoria" />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 transition hover:text-rose-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    Eliminar categoria
                  </button>
                  <p className="mt-1 text-[11px] text-neutral-500">
                    Os produtos associados não são eliminados — ficam apenas sem categoria.
                  </p>
                </form>
              </Panel>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="text-lg font-bold text-brand-950">Marcas ({brands.length})</h2>

          <Panel title="Adicionar marca">
            <TaxonomyForm kind="marca" />
          </Panel>

          <div className="space-y-4">
            {brands.map((brand) => (
              <Panel key={brand.id}>
                <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-6 py-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-brand-950">{brand.name}</p>
                    <p className="mt-0.5 font-mono text-xs text-neutral-400">/{brand.slug}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge
                      className={
                        brand.active
                          ? 'bg-lime-100 text-lime-900 ring-lime-600/20'
                          : 'bg-neutral-100 text-neutral-600 ring-neutral-500/20'
                      }
                    >
                      {brand.active ? 'Visível' : 'Oculta'}
                    </Badge>
                    <span className="text-xs text-neutral-500">
                      {brand._count.products} {brand._count.products === 1 ? 'produto' : 'produtos'}
                    </span>
                  </div>
                </div>

                <TaxonomyForm
                  kind="marca"
                  defaults={{
                    id: brand.id,
                    name: brand.name,
                    slug: brand.slug,
                    description: '',
                    logoUrl: brand.logoUrl ?? '',
                    categoryKind: '',
                    order: String(brand.order),
                    active: brand.active,
                  }}
                />

                <form action={deleteTaxonomy} className="border-t border-neutral-100 px-6 py-3">
                  <input type="hidden" name="id" value={brand.id} />
                  <input type="hidden" name="kind" value="marca" />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 transition hover:text-rose-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    Eliminar marca
                  </button>
                </form>
              </Panel>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
