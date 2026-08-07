import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, ExternalLink, Plus, X } from 'lucide-react';

import { EmptyState, PageHeader, Panel, TableWrap, Td, Th } from '@/components/dashboard/Pieces';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { requireManager } from '@/lib/auth';
import { togglePublished } from '@/lib/actions/cms';
import { getResource } from '@/lib/cms/resources';
import { columnValue, listRecords } from '@/lib/cms/server';

type Params = {
  params: Promise<{ recurso: string }>;
  searchParams: Promise<{ q?: string }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { recurso } = await params;
  const resource = getResource(recurso);
  return { title: resource?.label ?? 'CMS' };
}

/** Endereço público correspondente a um registo, quando existe. */
function publicUrl(resourcePath: string, record: Record<string, unknown>): string | null {
  const slug = typeof record.slug === 'string' ? record.slug : null;
  if (!slug) return null;

  switch (resourcePath) {
    case 'servicos':
      return `/servicos/${slug}`;
    case 'produtos':
      return `/loja/${slug}`;
    case 'blog':
      return `/blog/${slug}`;
    default:
      return null;
  }
}

export default async function CmsListPage({ params, searchParams }: Params) {
  await requireManager();

  const { recurso } = await params;
  const { q } = await searchParams;

  const resource = getResource(recurso);
  if (!resource) notFound();

  const records = await listRecords(resource, q);

  return (
    <>
      <PageHeader
        title={resource.label}
        description={resource.description}
        actions={
          <ButtonLink href={`/gestao/cms/${resource.path}/novo`} variant="accent">
            <Plus className="h-4 w-4" aria-hidden />
            Novo {resource.labelSingular}
          </ButtonLink>
        }
      />

      {resource.searchable.length > 0 && (
        <form action={`/gestao/cms/${resource.path}`} className="mb-6 flex gap-2 sm:max-w-md">
          <label htmlFor="q" className="sr-only">
            Pesquisar
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder={`Pesquisar em ${resource.label.toLowerCase()}…`}
            className="field"
          />
          <button
            type="submit"
            className="rounded-xl bg-brand-900 px-4 text-sm font-semibold text-white transition hover:bg-brand-800"
          >
            Procurar
          </button>
        </form>
      )}

      <Panel>
        {records.length === 0 ? (
          <EmptyState
            icon={resource.icon}
            title={q ? 'Sem resultados' : `Ainda não há ${resource.label.toLowerCase()}`}
            description={
              q
                ? `Nenhum registo corresponde a "${q}".`
                : `Crie o primeiro ${resource.labelSingular} para que apareça no site.`
            }
            action={
              <ButtonLink href={`/gestao/cms/${resource.path}/novo`}>
                Criar {resource.labelSingular}
              </ButtonLink>
            }
          />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                {resource.columns.map((column) => (
                  <Th key={column.name}>{column.label}</Th>
                ))}
                <Th className="text-right">Acções</Th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => {
                const id = String(record.id);
                const url = publicUrl(resource.path, record);

                return (
                  <tr key={id} className="transition hover:bg-cream">
                    {resource.columns.map((column, index) => {
                      const value = columnValue(record, column.name);

                      if (column.type === 'boolean') {
                        const active = Boolean(record[column.name]);
                        // A coluna "published" alterna directamente na listagem;
                        // as restantes booleanas são apenas indicativas.
                        if (column.name === 'published') {
                          return (
                            <Td key={column.name}>
                              <form action={togglePublished}>
                                <input type="hidden" name="__resource" value={resource.path} />
                                <input type="hidden" name="__id" value={id} />
                                <button
                                  type="submit"
                                  aria-label={active ? 'Despublicar' : 'Publicar'}
                                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset transition ${
                                    active
                                      ? 'bg-lime-100 text-lime-900 ring-lime-600/20 hover:bg-lime-200'
                                      : 'bg-neutral-100 text-neutral-600 ring-neutral-500/20 hover:bg-neutral-200'
                                  }`}
                                >
                                  {active ? (
                                    <Check className="h-3 w-3" aria-hidden />
                                  ) : (
                                    <X className="h-3 w-3" aria-hidden />
                                  )}
                                  {active ? 'Sim' : 'Não'}
                                </button>
                              </form>
                            </Td>
                          );
                        }

                        return (
                          <Td key={column.name}>
                            <Badge
                              className={
                                active
                                  ? 'bg-brand-50 text-brand-800 ring-brand-600/15'
                                  : 'bg-neutral-100 text-neutral-500 ring-neutral-500/20'
                              }
                            >
                              {active ? 'Sim' : 'Não'}
                            </Badge>
                          </Td>
                        );
                      }

                      if (column.type === 'badge') {
                        return (
                          <Td key={column.name}>
                            <Badge className="bg-neutral-100 text-neutral-700 ring-neutral-500/20">
                              {value}
                            </Badge>
                          </Td>
                        );
                      }

                      return (
                        <Td key={column.name}>
                          {index === 0 ? (
                            <Link
                              href={`/gestao/cms/${resource.path}/${id}`}
                              className="font-medium text-brand-950 hover:underline"
                            >
                              {value}
                            </Link>
                          ) : (
                            <span
                              className={
                                column.type === 'number'
                                  ? 'text-sm text-neutral-600 tabular-nums'
                                  : 'text-sm text-neutral-600'
                              }
                            >
                              {value}
                            </span>
                          )}
                        </Td>
                      );
                    })}

                    <Td className="text-right">
                      <div className="inline-flex items-center gap-3">
                        {url && (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Abrir no site"
                            className="text-neutral-400 transition hover:text-brand-700"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <Link
                          href={`/gestao/cms/${resource.path}/${id}`}
                          className="text-xs font-semibold text-brand-700 hover:underline"
                        >
                          Editar
                        </Link>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <p className="mt-4 text-xs text-neutral-500">
        {records.length} {records.length === 1 ? 'registo' : 'registos'}. As alterações são
        reflectidas no site público em poucos minutos.
      </p>
    </>
  );
}
