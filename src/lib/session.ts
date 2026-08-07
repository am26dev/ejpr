import { SignJWT, jwtVerify } from 'jose';
import type { Role } from './constants';

/**
 * Codificação/descodificação do cookie de sessão.
 *
 * Este módulo não importa o Prisma de propósito: é usado pelo middleware, que
 * corre no runtime Edge, onde o cliente Prisma não está disponível.
 */

export const SESSION_COOKIE = 'ejpr_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 horas

export type SessionPayload = {
  /** id do utilizador */
  sub: string;
  sid: string;
  email: string;
  name: string;
  role: Role;
  clientId: string | null;
};

function secretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'AUTH_SECRET em falta ou demasiado curto (mínimo 32 caracteres). Defina-o no ficheiro .env — ver .env.example.',
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setIssuer('ejpr-ao.com')
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: 'ejpr-ao.com' });
    if (!payload.sub || typeof payload.sid !== 'string') return null;
    return {
      sub: payload.sub,
      sid: payload.sid,
      email: String(payload.email ?? ''),
      name: String(payload.name ?? ''),
      role: payload.role as Role,
      clientId: (payload.clientId as string | null) ?? null,
    };
  } catch {
    // Token expirado, adulterado ou assinado com outro segredo.
    return null;
  }
}
