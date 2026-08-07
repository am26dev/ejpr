import 'server-only';

import { createHash, randomBytes } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';

import { prisma } from './prisma';
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, signSession, verifySession } from './session';
import { MANAGER_ROLES, STAFF_ROLES, type Role } from './constants';

const BCRYPT_ROUNDS = 12;

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  clientId: string | null;
  avatarUrl: string | null;
  jobTitle: string | null;
  clientName: string | null;
};

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * O cookie transporta um JWT assinado, mas a sessão só é aceite enquanto existir
 * a linha correspondente em `Session`. É isso que torna possível revogar acessos
 * (terminar sessão, desactivar utilizador) antes de o token expirar.
 */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.active) throw new Error('Utilizador inexistente ou inactivo.');

  const rawToken = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  const headerList = await headers();
  const session = await prisma.session.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(rawToken),
      userAgent: headerList.get('user-agent')?.slice(0, 255) ?? null,
      ip: (headerList.get('x-forwarded-for') ?? '').split(',')[0]?.trim() || null,
      expiresAt,
    },
  });

  const jwt = await signSession({
    sub: user.id,
    sid: session.id,
    email: user.email,
    name: user.name,
    role: user.role as Role,
    clientId: user.clientId,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

  // Limpeza oportunista das sessões expiradas — evita uma tarefa agendada só para isto.
  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const payload = await verifySession(token);
  if (payload?.sid) {
    await prisma.session.deleteMany({ where: { id: payload.sid } });
  }
  cookieStore.delete(SESSION_COOKIE);
}

/** Devolve o utilizador autenticado, ou `null`. Nunca redirecciona. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const cookieStore = await cookies();
  const payload = await verifySession(cookieStore.get(SESSION_COOKIE)?.value);
  if (!payload) return null;

  const session = await prisma.session.findUnique({ where: { id: payload.sid } });
  if (!session || session.expiresAt < new Date() || session.userId !== payload.sub) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { client: { select: { name: true } } },
  });
  if (!user || !user.active) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as Role,
    clientId: user.clientId,
    avatarUrl: user.avatarUrl,
    jobTitle: user.jobTitle,
    clientName: user.client?.name ?? null,
  };
}

/** Exige sessão iniciada; caso contrário redirecciona para o login. */
export async function requireUser(nextPath?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    const target = nextPath ? `/entrar?next=${encodeURIComponent(nextPath)}` : '/entrar';
    redirect(target);
  }
  return user;
}

/** Exige um dos perfis indicados. */
export async function requireRole(roles: Role[], nextPath?: string): Promise<CurrentUser> {
  const user = await requireUser(nextPath);
  if (!roles.includes(user.role)) redirect('/sem-acesso');
  return user;
}

/** Exige acesso ao back-office (ADMIN, GESTOR ou TECNICO). */
export function requireStaff(nextPath?: string): Promise<CurrentUser> {
  return requireRole(STAFF_ROLES, nextPath);
}

/** Exige permissões de gestão (ADMIN ou GESTOR) — CMS e utilizadores. */
export function requireManager(nextPath?: string): Promise<CurrentUser> {
  return requireRole(MANAGER_ROLES, nextPath);
}

export function isStaff(role: Role): boolean {
  return STAFF_ROLES.includes(role);
}

export function isManager(role: Role): boolean {
  return MANAGER_ROLES.includes(role);
}
