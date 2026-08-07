'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import {
  createSession,
  destroySession,
  hashPassword,
  isStaff,
  requireUser,
  verifyPassword,
} from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import type { FormState } from '@/lib/forms';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Indique o seu e-mail.').email('E-mail inválido.'),
  password: z.string().min(1, 'Indique a sua senha.'),
  next: z.string().optional(),
});

/**
 * Autenticação por e-mail e senha.
 *
 * As mensagens de erro são deliberadamente genéricas: distinguir "utilizador
 * inexistente" de "senha errada" permitiria enumerar contas válidas.
 */
export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: 'Preencha o e-mail e a senha.' };
  }

  const { email, password, next } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });

  const valid = user ? await verifyPassword(password, user.passwordHash) : false;

  if (!user || !valid) {
    return { ok: false, message: 'Credenciais inválidas. Verifique o e-mail e a senha.' };
  }
  if (!user.active) {
    return {
      ok: false,
      message: 'Esta conta está desactivada. Contacte a EJPR para reactivar o acesso.',
    };
  }

  await createSession(user.id);

  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'LOGIN', entity: 'User', entityId: user.id },
  });

  // Só aceitamos destinos internos: um `next` com URL absoluto permitiria
  // redireccionar o utilizador autenticado para um site externo.
  const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null;
  redirect(safeNext ?? (isStaff(user.role as never) ? '/gestao' : '/portal'));
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect('/entrar');
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Indique a senha actual.'),
    newPassword: z
      .string()
      .min(10, 'A nova senha deve ter pelo menos 10 caracteres.')
      .max(200)
      .regex(/[a-zA-Z]/, 'A senha deve conter pelo menos uma letra.')
      .regex(/[0-9]/, 'A senha deve conter pelo menos um algarismo.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'As senhas não coincidem.',
    path: ['confirmPassword'],
  });

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();

  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || 'form';
      if (!errors[key]) errors[key] = issue.message;
    }
    return { ok: false, message: 'Verifique os campos assinalados.', errors };
  }

  const record = await prisma.user.findUnique({ where: { id: user.id } });
  if (!record) return { ok: false, message: 'Utilizador não encontrado.' };

  const valid = await verifyPassword(parsed.data.currentPassword, record.passwordHash);
  if (!valid) {
    return {
      ok: false,
      message: 'A senha actual está incorrecta.',
      errors: { currentPassword: 'Senha incorrecta.' },
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });

  // Termina as outras sessões: uma senha alterada deve invalidar acessos antigos.
  await prisma.session.deleteMany({ where: { userId: user.id } });

  await prisma.auditLog.create({
    data: { actorId: user.id, action: 'ALTERAR_SENHA', entity: 'User', entityId: user.id },
  });

  return {
    ok: true,
    message:
      'Senha alterada com sucesso. Por segurança, as restantes sessões foram terminadas — inicie sessão novamente.',
  };
}

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Indique o seu nome.').max(120),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  jobTitle: z.string().trim().max(120).optional().or(z.literal('')),
});

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();

  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: 'Verifique os campos assinalados.' };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      jobTitle: parsed.data.jobTitle || null,
    },
  });

  return { ok: true, message: 'Perfil actualizado.' };
}
