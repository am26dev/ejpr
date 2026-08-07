import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';

import { PageHeader, Panel } from '@/components/dashboard/Pieces';
import { ResourceForm } from '@/components/cms/ResourceForm';
import { requireManager } from '@/lib/auth';
import { getResource } from '@/lib/cms/resources';
import { getRecord, relationOptions, toFormValues } from '@/lib/cms/server';

type Params = {
  params: Promise<{ recurso: string; id: string }>;
  searchParams: Promise<{ guardado?: string }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { recurso } = await params;
  const resource = getResource(recurso);
  return { title: resource ? `Editar ${resource.labelSingular}` : 'CMS' };
}

const PUBLIC_PREFIX: Record<string, string> = {
  servicos: '/servicos',
  produtos: '/loja',
  blog: '/blog',
};

export default async function CmsEditPage({ params, searchParams }: Params) {
  await requireManager();

  const { recurso, id } = await params;
  const { guardado } = await searchParams;

  const resource = getResource(recurso);
  if (!resource) notFound();

  const [record, selectOptions] = await Promise.all([
    getRecord(resource, id),
    relationOptions(resource),
  ]);
  if (!record) notFound();

  const title =
    (typeof record.title === 'string' && record.title) ||
    (typeof record.name === 'string' && record.name) ||
    (typeof record.question === 'string' && record.question) ||
    `Editar ${resource.labelSingular}`;

  const prefix = PUBLIC_PREFIX[resource.path];
  const url = prefix && typeof record.slug === 'string' ? `${prefix}/${record.slug}` : null;

  return (
    <>
      <Link
        href={`/gestao/cms/${resource.path}`}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar a {resource.label.toLowerCase()}
      </Link>

      {guardado && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl bg-lime-soft px-5 py-4 text-sm text-brand-900 ring-1 ring-lime-accent-dark/30 ring-inset">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Registo criado com sucesso. Pode continuar a editar abaixo.
        </div>
      )}

      <PageHeader
        title={title}
        description={`A editar um ${resource.labelSingular} de ${resource.label.toLowerCase()}.`}
        actions={
          url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-brand-950 transition hover:border-brand-500"
            >
              <ExternalLink className="h-4 w-4" aria-hidden />
              Ver no site
            </a>
          ) : undefined
        }
      />

      <Panel className="p-7 sm:p-9">
        <ResourceForm
          resource={resource}
          values={toFormValues(resource, record)}
          recordId={id}
          selectOptions={selectOptions}
        />
      </Panel>
    </>
  );
}
