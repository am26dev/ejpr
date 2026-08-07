'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { hashPassword, requireManager, requireStaff } from '@/lib/auth';
import {
  CLIENT_TYPE,
  CONTRACT_TYPE,
  EQUIPMENT_STATUS,
  EQUIPMENT_TYPE,
  MESSAGE_STATUS,
  ROLES,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { slugify } from '@/lib/utils';
import type { FormState } from '@/lib/forms';

function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

const optional = (max: number) => z.string().trim().max(max).optional().or(z.literal(''));

// ---------------------------------------------------------------------------
// Clientes
// ---------------------------------------------------------------------------

const clientSchema = z.object({
  id: z.string().optional().or(z.literal('')),
  name: z.string().trim().min(2, 'Indique a designação do cliente.').max(200),
  type: z.enum(CLIENT_TYPE),
  nif: optional(40),
  contactName: optional(120),
  email: z.string().trim().max(160).email('E-mail inválido.').optional().or(z.literal('')),
  phone: optional(60),
  address: optional(240),
  city: optional(80),
  province: optional(80),
  notes: optional(2000),
  active: z.string().optional(),
});

/** Gera o próximo código sequencial de cliente (CLI-0001, CLI-0002, …). */
async function nextClientCode(): Promise<string> {
  const last = await prisma.client.findFirst({
    where: { code: { startsWith: 'CLI-' } },
    orderBy: { code: 'desc' },
    select: { code: true },
  });
  const lastNumber = last ? Number.parseInt(last.code.slice(4), 10) : 0;
  const next = Number.isNaN(lastNumber) ? 1 : lastNumber + 1;
  return `CLI-${String(next).padStart(4, '0')}`;
}

export async function saveClient(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireStaff();

  const parsed = clientSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: 'Verifique os campos assinalados.', errors: fieldErrors(parsed.error) };
  }

  const { id, active, ...rest } = parsed.data;
  const data = {
    ...rest,
    email: rest.email || null,
    nif: rest.nif || null,
    contactName: rest.contactName || null,
    phone: rest.phone || null,
    address: rest.address || null,
    city: rest.city || null,
    province: rest.province || null,
    notes: rest.notes || null,
    active: active === 'on',
  };

  let clientId = id;
  if (id) {
    await prisma.client.update({ where: { id }, data });
  } else {
    const created = await prisma.client.create({
      data: { ...data, code: await nextClientCode() },
    });
    clientId = created.id;
  }

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: id ? 'CLIENTE_ACTUALIZAR' : 'CLIENTE_CRIAR',
      entity: 'Client',
      entityId: clientId!,
    },
  });

  revalidatePath('/gestao/clientes');
  if (!id) redirect(`/gestao/clientes/${clientId}`);
  return { ok: true, message: 'Cliente guardado.' };
}

// ---------------------------------------------------------------------------
// Equipamentos
// ---------------------------------------------------------------------------

const equipmentSchema = z.object({
  id: z.string().optional().or(z.literal('')),
  clientId: z.string().min(1, 'Seleccione o cliente.'),
  type: z.enum(EQUIPMENT_TYPE),
  brand: z.string().trim().min(1, 'Indique a marca.').max(80),
  model: z.string().trim().min(1, 'Indique o modelo.').max(120),
  serialNumber: z.string().trim().min(1, 'Indique o número de série.').max(120),
  location: optional(160),
  contractType: z.enum(CONTRACT_TYPE),
  status: z.enum(EQUIPMENT_STATUS),
  counterMono: z.coerce.number().int().min(0).default(0),
  counterColor: z.coerce.number().int().min(0).default(0),
  notes: optional(2000),
});

export async function saveEquipment(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireStaff();

  const parsed = equipmentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: 'Verifique os campos assinalados.', errors: fieldErrors(parsed.error) };
  }

  const { id, ...rest } = parsed.data;
  const data = {
    ...rest,
    location: rest.location || null,
    notes: rest.notes || null,
  };

  try {
    if (id) {
      await prisma.equipment.update({ where: { id }, data });
    } else {
      await prisma.equipment.create({ data });
    }
  } catch (error) {
    const duplicate = error instanceof Error && error.message.includes('Unique constraint');
    return {
      ok: false,
      message: duplicate
        ? 'Já existe um equipamento com este número de série.'
        : 'Não foi possível guardar o equipamento.',
      errors: duplicate ? { serialNumber: 'Número de série já registado.' } : undefined,
    };
  }

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: id ? 'EQUIPAMENTO_ACTUALIZAR' : 'EQUIPAMENTO_CRIAR',
      entity: 'Equipment',
      entityId: id || null,
    },
  });

  revalidatePath('/gestao/equipamentos');
  revalidatePath(`/gestao/clientes/${parsed.data.clientId}`);
  return { ok: true, message: 'Equipamento guardado.' };
}

// ---------------------------------------------------------------------------
// Utilizadores
// ---------------------------------------------------------------------------

const userSchema = z.object({
  id: z.string().optional().or(z.literal('')),
  name: z.string().trim().min(2, 'Indique o nome.').max(120),
  email: z.string().trim().email('E-mail inválido.').max(160),
  role: z.enum(ROLES),
  jobTitle: optional(120),
  phone: optional(60),
  skills: optional(240),
  clientId: z.string().optional().or(z.literal('')),
  password: z.string().max(200).optional().or(z.literal('')),
  active: z.string().optional(),
});

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const manager = await requireManager();

  const parsed = userSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: 'Verifique os campos assinalados.', errors: fieldErrors(parsed.error) };
  }

  const { id, password, active, clientId, ...rest } = parsed.data;

  // Contas de cliente têm de estar associadas a uma organização, caso contrário
  // o portal não teria dados para mostrar.
  if (rest.role === 'CLIENTE' && !clientId) {
    return {
      ok: false,
      message: 'Uma conta de cliente tem de estar associada a um cliente.',
      errors: { clientId: 'Seleccione o cliente.' },
    };
  }

  if (!id && (!password || password.length < 10)) {
    return {
      ok: false,
      message: 'Defina uma senha inicial com pelo menos 10 caracteres.',
      errors: { password: 'Mínimo de 10 caracteres.' },
    };
  }
  if (password && password.length > 0 && password.length < 10) {
    return {
      ok: false,
      message: 'A nova senha deve ter pelo menos 10 caracteres.',
      errors: { password: 'Mínimo de 10 caracteres.' },
    };
  }

  const data: Record<string, unknown> = {
    ...rest,
    email: rest.email.toLowerCase(),
    jobTitle: rest.jobTitle || null,
    phone: rest.phone || null,
    skills: rest.skills || null,
    clientId: rest.role === 'CLIENTE' ? clientId : null,
    active: active === 'on',
  };

  try {
    if (id) {
      // Uma conta só perde a senha se for explicitamente indicada uma nova.
      if (password) data.passwordHash = await hashPassword(password);

      // Impede que o próprio administrador se desactive ou se despromova e
      // fique sem forma de voltar a entrar.
      if (id === manager.id) {
        data.active = true;
        data.role = manager.role;
      }

      await prisma.user.update({ where: { id }, data });

      // Alterar a senha ou desactivar a conta deve terminar as sessões abertas.
      if (password || data.active === false) {
        await prisma.session.deleteMany({ where: { userId: id } });
      }
    } else {
      data.passwordHash = await hashPassword(password!);
      await prisma.user.create({ data: data as never });
    }
  } catch (error) {
    const duplicate = error instanceof Error && error.message.includes('Unique constraint');
    return {
      ok: false,
      message: duplicate
        ? 'Já existe um utilizador com este e-mail.'
        : 'Não foi possível guardar o utilizador.',
      errors: duplicate ? { email: 'E-mail já registado.' } : undefined,
    };
  }

  await prisma.auditLog.create({
    data: {
      actorId: manager.id,
      action: id ? 'UTILIZADOR_ACTUALIZAR' : 'UTILIZADOR_CRIAR',
      entity: 'User',
      entityId: id || null,
    },
  });

  revalidatePath('/gestao/utilizadores');
  return { ok: true, message: 'Utilizador guardado.' };
}

// ---------------------------------------------------------------------------
// Mensagens do site
// ---------------------------------------------------------------------------

export async function updateMessageStatus(formData: FormData): Promise<void> {
  const user = await requireStaff();

  const id = String(formData.get('id') ?? '');
  const status = String(formData.get('status') ?? '');
  if (!id || !(MESSAGE_STATUS as readonly string[]).includes(status)) return;

  await prisma.contactMessage.update({
    where: { id },
    data: {
      status,
      handledById: user.id,
      handledAt: new Date(),
      internalNotes: String(formData.get('internalNotes') ?? '') || undefined,
    },
  });

  revalidatePath('/gestao/mensagens');
}

// ---------------------------------------------------------------------------
// Definições do site
// ---------------------------------------------------------------------------

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireManager();

  const entries = Array.from(formData.entries()).filter(([key]) => key.startsWith('setting.'));
  if (entries.length === 0) return { ok: false, message: 'Nada para guardar.' };

  for (const [key, value] of entries) {
    const settingKey = key.slice('setting.'.length);
    await prisma.siteSetting.update({
      where: { key: settingKey },
      data: { value: String(value) },
    });
  }

  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'DEFINICOES_ACTUALIZAR', entity: 'SiteSetting' },
  });

  revalidatePath('/gestao/definicoes');
  revalidatePath('/');
  return { ok: true, message: `${entries.length} definições guardadas.` };
}

// ---------------------------------------------------------------------------
// Categorias e marcas
// ---------------------------------------------------------------------------

const taxonomySchema = z.object({
  id: z.string().optional().or(z.literal('')),
  kind: z.enum(['categoria', 'marca']),
  name: z.string().trim().min(2, 'Indique o nome.').max(120),
  slug: optional(120),
  description: optional(500),
  logoUrl: optional(400),
  categoryKind: optional(40),
  order: z.coerce.number().int().min(0).default(0),
  active: z.string().optional(),
});

export async function saveTaxonomy(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireManager();

  const parsed = taxonomySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: 'Verifique os campos assinalados.', errors: fieldErrors(parsed.error) };
  }

  const { id, kind, name, slug, description, logoUrl, categoryKind, order, active } = parsed.data;
  const finalSlug = slugify(slug || name);
  const isActive = active === 'on';

  try {
    if (kind === 'categoria') {
      const data = {
        name,
        slug: finalSlug,
        description: description || null,
        kind: categoryKind || 'EQUIPAMENTO',
        order,
        published: isActive,
      };
      if (id) await prisma.category.update({ where: { id }, data });
      else await prisma.category.create({ data });
    } else {
      const data = { name, slug: finalSlug, logoUrl: logoUrl || null, order, active: isActive };
      if (id) await prisma.brand.update({ where: { id }, data });
      else await prisma.brand.create({ data });
    }
  } catch (error) {
    const duplicate = error instanceof Error && error.message.includes('Unique constraint');
    return {
      ok: false,
      message: duplicate
        ? 'Já existe um registo com este endereço (slug).'
        : 'Não foi possível guardar.',
    };
  }

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: id ? 'TAXONOMIA_ACTUALIZAR' : 'TAXONOMIA_CRIAR',
      entity: kind === 'categoria' ? 'Category' : 'Brand',
      entityId: id || null,
    },
  });

  revalidatePath('/gestao/cms/categorias');
  revalidatePath('/loja');
  return { ok: true, message: kind === 'categoria' ? 'Categoria guardada.' : 'Marca guardada.' };
}

export async function deleteTaxonomy(formData: FormData): Promise<void> {
  await requireManager();

  const id = String(formData.get('id') ?? '');
  const kind = String(formData.get('kind') ?? '');
  if (!id) return;

  // Os produtos associados não são eliminados: as relações são opcionais e o
  // Prisma coloca-as a NULL (onDelete: SetNull no esquema).
  if (kind === 'categoria') await prisma.category.delete({ where: { id } });
  else await prisma.brand.delete({ where: { id } });

  revalidatePath('/gestao/cms/categorias');
  revalidatePath('/loja');
}
