import { NextResponse, type NextRequest } from 'next/server';

import { SESSION_COOKIE, verifySession } from '@/lib/session';
import { STAFF_ROLES } from '@/lib/constants';

/**
 * Primeira linha de defesa das áreas reservadas.
 *
 * O middleware corre no Edge e por isso só valida a assinatura do cookie — não
 * consulta a base de dados. A verificação definitiva (sessão ainda válida,
 * utilizador activo, permissões finas) é feita em cada página através de
 * `requireUser` / `requireStaff` em `src/lib/auth.ts`.
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isPortal = pathname === '/portal' || pathname.startsWith('/portal/');
  const isStaffArea = pathname === '/gestao' || pathname.startsWith('/gestao/');
  if (!isPortal && !isStaffArea) return NextResponse.next();

  const payload = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  if (!payload) {
    const loginUrl = new URL('/entrar', request.url);
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    const response = NextResponse.redirect(loginUrl);
    // Remove um cookie inválido ou expirado para evitar ciclos de redireccionamento.
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  if (isStaffArea && !STAFF_ROLES.includes(payload.role)) {
    return NextResponse.redirect(new URL('/sem-acesso', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/portal/:path*', '/gestao/:path*'],
};
