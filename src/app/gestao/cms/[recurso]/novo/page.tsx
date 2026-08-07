import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { PageHeader, Panel } from '@/components/dashboard/Pieces';
import { ResourceForm } from '@/components/cms/ResourceForm';
import { requireManager } from '@/lib/auth';
import { getResource } from '@/lib/cms/resources';
import { relationOptions, toFormValues } from '@/lib/cms/server';

type Params = { params: Promise<{ recurso: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { recurso } = await params;
  const resource = getResource(recurso);
  return { title: resource ? `Novo ${resource.labelSingular}` : 'CMS' };
}

export default async function CmsCreatePage({ params }: Params) {
  await requireManager();

  const { recurso } = await params;
  const resource = getResource(recurso);
  if (!resource) notFound();

  const selectOptions = await relationOptions(resource);

  return (
    <>
      <Link
        href={`/gestao/cms/${resource.path}`}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-brand-800"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar a {resource.label.toLowerCase()}
      </Link>

      <PageHeader
        title={`Novo ${resource.labelSingular}`}
        description={resource.description}
      />

      <Panel className="p-7 sm:p-9">
        <ResourceForm
          resource={resource}
          values={toFormValues(resource, null)}
          selectOptions={selectOptions}
        />
      </Panel>
    </>
  );
}
