import 'server-only';

import { prisma } from '@/lib/prisma';
import { parseJson, parseList } from '@/lib/utils';
import type { ResourceConfig } from '@/lib/cms/resources';

/** Delegados de leitura correspondentes aos recursos do CMS. */
const READERS = {
  service: prisma.service,
  product: prisma.product,
  post: prisma.post,
  faq: prisma.faq,
  testimonial: prisma.testimonial,
  teamMember: prisma.teamMember,
  kbEntry: prisma.kbEntry,
} as const;

type Reader = {
  findMany: (args: Record<string, unknown>) => Promise<Array<Record<string, unknown>>>;
  findUnique: (args: { where: { id: string } }) => Promise<Record<string, unknown> | null>;
  count: (args?: Record<string, unknown>) => Promise<number>;
};

function readerFor(resource: ResourceConfig): Reader {
  const reader = READERS[resource.key as keyof typeof READERS];
  if (!reader) throw new Error(`Recurso não legível: ${resource.key}`);
  return reader as unknown as Reader;
}

export async function listRecords(resource: ResourceConfig, query?: string) {
  const where =
    query && resource.searchable.length > 0
      ? { OR: resource.searchable.map((field) => ({ [field]: { contains: query } })) }
      : {};

  return readerFor(resource).findMany({
    where,
    orderBy: resource.orderBy.map((entry) => ({ [entry.field]: entry.direction })),
    take: 200,
  });
}

export async function getRecord(resource: ResourceConfig, id: string) {
  return readerFor(resource).findUnique({ where: { id } });
}

export async function countRecords(resource: ResourceConfig) {
  return readerFor(resource).count();
}

/**
 * Converte um registo da base de dados nos valores do formulário.
 *
 * Os campos guardados como JSON (limitação do SQLite — ver prisma/schema.prisma)
 * são apresentados em texto simples, uma entrada por linha, que é bastante mais
 * confortável de editar do que JSON em bruto.
 */
export function toFormValues(
  resource: ResourceConfig,
  record: Record<string, unknown> | null,
): Record<string, string | boolean> {
  const values: Record<string, string | boolean> = {};

  for (const field of resource.fields) {
    const raw = record?.[field.name];

    if (field.type === 'checkbox') {
      // Um registo novo entra publicado por omissão, excepto os artigos do blog,
      // que devem ser revistos antes de ficarem visíveis.
      values[field.name] = record
        ? Boolean(raw)
        : field.name === 'published' && resource.key !== 'post';
      continue;
    }

    if (field.type === 'json') {
      const text = typeof raw === 'string' ? raw : '[]';

      if (field.name === 'specs') {
        const specs = parseJson<Array<{ label: string; value: string }>>(text, []);
        values[field.name] = specs.map((spec) => `${spec.label}: ${spec.value}`).join('\n');
      } else if (field.name === 'quickReplies') {
        const replies = parseJson<Array<{ label: string; intent: string }>>(text, []);
        values[field.name] = replies.map((reply) => `${reply.label}: ${reply.intent}`).join('\n');
      } else {
        values[field.name] = parseJson<string[]>(text, []).join('\n');
      }
      continue;
    }

    if (field.type === 'date') {
      values[field.name] = raw instanceof Date ? raw.toISOString().slice(0, 10) : '';
      continue;
    }

    if (field.type === 'number') {
      values[field.name] = raw === null || raw === undefined ? '' : String(raw);
      continue;
    }

    values[field.name] = raw === null || raw === undefined ? '' : String(raw);
  }

  return values;
}

/** Opções para os campos relacionais do formulário de produtos. */
export async function relationOptions(
  resource: ResourceConfig,
): Promise<Record<string, Array<{ value: string; label: string }>>> {
  if (resource.key !== 'product') return {};

  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: 'asc' }, select: { id: true, name: true } }),
    prisma.brand.findMany({ orderBy: { order: 'asc' }, select: { id: true, name: true } }),
  ]);

  return {
    categoryId: categories.map((category) => ({ value: category.id, label: category.name })),
    brandId: brands.map((brand) => ({ value: brand.id, label: brand.name })),
  };
}

/** Etiquetas legíveis usadas nas colunas do tipo "badge" da listagem. */
export function columnValue(record: Record<string, unknown>, name: string): string {
  const value = record[name];
  if (value === null || value === undefined || value === '') return '—';
  if (value instanceof Date) return value.toLocaleDateString('pt-AO');
  if (typeof value === 'string' && name === 'tags') return parseList(value).join(', ');
  return String(value);
}
