'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireManager } from '@/lib/auth';
import { getResource, type FieldConfig, type ResourceConfig } from '@/lib/cms/resources';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import type { FormState } from '@/lib/forms';

/**
 * Delegados Prisma acessíveis pelo CMS.
 *
 * A lista é fechada de propósito: o `path` vem da URL e nunca deve poder
 * seleccionar uma tabela arbitrária (utilizadores, sessões, tickets).
 */
const DELEGATES = {
  service: prisma.service,
  product: prisma.product,
  post: prisma.post,
  faq: prisma.faq,
  testimonial: prisma.testimonial,
  teamMember: prisma.teamMember,
  kbEntry: prisma.kbEntry,
} as const;

type DelegateKey = keyof typeof DELEGATES;

function delegateFor(resource: ResourceConfig) {
  const delegate = DELEGATES[resource.key as DelegateKey];
  if (!delegate) throw new Error(`Recurso não editável: ${resource.key}`);
  // O tipo exacto varia por modelo; o acesso é uniforme (findUnique/create/update/delete).
  return delegate as unknown as {
    findUnique: (args: { where: { id: string } }) => Promise<Record<string, unknown> | null>;
    create: (args: { data: Record<string, unknown> }) => Promise<{ id: string }>;
    update: (args: {
      where: { id: string };
      data: Record<string, unknown>;
    }) => Promise<{ id: string }>;
    delete: (args: { where: { id: string } }) => Promise<unknown>;
  };
}

/** Converte "Etiqueta: valor" por linha em JSON, conforme o campo. */
function parseJsonField(field: FieldConfig, raw: string): string {
  const lines = raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (field.name === 'specs') {
    return JSON.stringify(
      lines.map((line) => {
        const separator = line.indexOf(':');
        return separator === -1
          ? { label: line, value: '' }
          : { label: line.slice(0, separator).trim(), value: line.slice(separator + 1).trim() };
      }),
    );
  }

  if (field.name === 'quickReplies') {
    return JSON.stringify(
      lines
        .map((line) => {
          const separator = line.lastIndexOf(':');
          if (separator === -1) return null;
          return {
            label: line.slice(0, separator).trim(),
            intent: line.slice(separator + 1).trim(),
          };
        })
        .filter(Boolean),
    );
  }

  // features e outros: lista simples de textos.
  return JSON.stringify(lines);
}

function buildData(
  resource: ResourceConfig,
  formData: FormData,
  isCreate: boolean,
): { data: Record<string, unknown>; errors: Record<string, string> } {
  const data: Record<string, unknown> = {};
  const errors: Record<string, string> = {};

  for (const field of resource.fields) {
    const raw = formData.get(field.name);

    switch (field.type) {
      case 'checkbox':
        data[field.name] = raw === 'on';
        break;

      case 'number': {
        const text = String(raw ?? '').trim();
        if (!text) {
          data[field.name] = field.required ? 0 : null;
        } else {
          const value = Number(text);
          if (Number.isNaN(value)) errors[field.name] = 'Indique um número válido.';
          else data[field.name] = value;
        }
        break;
      }

      case 'date': {
        const text = String(raw ?? '').trim();
        data[field.name] = text ? new Date(text) : null;
        break;
      }

      case 'json':
        data[field.name] = parseJsonField(field, String(raw ?? ''));
        break;

      case 'slug': {
        let text = String(raw ?? '').trim();
        if (!text && field.slugFrom) text = String(formData.get(field.slugFrom) ?? '');
        const value = slugify(text);
        if (!value) errors[field.name] = 'Indique um endereço válido.';
        else data[field.name] = value;
        break;
      }

      default: {
        const text = String(raw ?? '').trim();
        if (field.required && !text) {
          errors[field.name] = 'Este campo é obrigatório.';
        }
        // Campos opcionais vazios ficam a NULL em vez de string vazia — mantém a
        // base de dados consistente e faz os `??` do site funcionarem.
        data[field.name] = text || (field.required ? text : null);
      }
    }
  }

  // Um artigo publicado sem data recebe a data actual.
  if (resource.key === 'post' && data.published === true && !data.publishedAt) {
    data.publishedAt = new Date();
  }

  // Campos obrigatórios no esquema que não devem aceitar NULL.
  if (resource.key === 'product') {
    if (data.categoryId === '') data.categoryId = null;
    if (data.brandId === '') data.brandId = null;
  }

  if (isCreate && resource.key === 'faq' && (data.category === null || data.category === undefined)) {
    data.category = 'Geral';
  }

  return { data, errors };
}

export async function saveResource(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireManager();

  const path = String(formData.get('__resource') ?? '');
  const id = String(formData.get('__id') ?? '');
  const resource = getResource(path);
  if (!resource) return { ok: false, message: 'Recurso desconhecido.' };

  const { data, errors } = buildData(resource, formData, !id);
  if (Object.keys(errors).length > 0) {
    return { ok: false, message: 'Verifique os campos assinalados.', errors };
  }

  const delegate = delegateFor(resource);

  let recordId = id;
  try {
    if (id) {
      const updated = await delegate.update({ where: { id }, data });
      recordId = updated.id;
    } else {
      // O autor do artigo é quem o cria, quando o modelo o suporta.
      if (resource.key === 'post') data.authorId = user.id;
      const created = await delegate.create({ data });
      recordId = created.id;
    }
  } catch (error) {
    // O caso quase sempre presente é a violação de unicidade do slug/intent.
    const message =
      error instanceof Error && error.message.includes('Unique constraint')
        ? 'Já existe um registo com este endereço ou identificador. Escolha outro.'
        : 'Não foi possível guardar. Verifique os dados e tente novamente.';
    return { ok: false, message };
  }

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: id ? 'CMS_ACTUALIZAR' : 'CMS_CRIAR',
      entity: resource.key,
      entityId: recordId,
      meta: JSON.stringify({ resource: resource.path }),
    },
  });

  revalidatePath(`/gestao/cms/${resource.path}`);
  for (const route of resource.revalidate) revalidatePath(route);

  if (!id) redirect(`/gestao/cms/${resource.path}/${recordId}?guardado=1`);
  return { ok: true, message: 'Alterações guardadas.' };
}

export async function deleteResource(formData: FormData): Promise<void> {
  const user = await requireManager();

  const path = String(formData.get('__resource') ?? '');
  const id = String(formData.get('__id') ?? '');
  const resource = getResource(path);
  if (!resource || !id) return;

  await delegateFor(resource).delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: 'CMS_ELIMINAR',
      entity: resource.key,
      entityId: id,
      meta: JSON.stringify({ resource: resource.path }),
    },
  });

  revalidatePath(`/gestao/cms/${resource.path}`);
  for (const route of resource.revalidate) revalidatePath(route);

  redirect(`/gestao/cms/${resource.path}`);
}

/** Alterna rapidamente o estado de publicação a partir da listagem. */
export async function togglePublished(formData: FormData): Promise<void> {
  await requireManager();

  const path = String(formData.get('__resource') ?? '');
  const id = String(formData.get('__id') ?? '');
  const resource = getResource(path);
  if (!resource || !id) return;

  const delegate = delegateFor(resource);
  const record = await delegate.findUnique({ where: { id } });
  if (!record) return;

  await delegate.update({ where: { id }, data: { published: !record.published } });

  revalidatePath(`/gestao/cms/${resource.path}`);
  for (const route of resource.revalidate) revalidatePath(route);
}
