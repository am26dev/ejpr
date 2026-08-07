import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

import { Logo } from '@/components/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { getCurrentUser, isStaff } from '@/lib/auth';
import { ROLE_LABELS } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Sem permissões',
  robots: { index: false, follow: false },
};

export default async function ForbiddenPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 py-20 text-center">
      <Logo />

      <span className="mt-12 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100">
        <ShieldAlert className="h-8 w-8 text-rose-600" aria-hidden />
      </span>

      <h1 className="mt-7 text-2xl font-bold text-brand-950 sm:text-3xl">
        Não tem permissões para esta área
      </h1>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-neutral-600">
        {user ? (
          <>
            A sua conta tem o perfil <strong>{ROLE_LABELS[user.role] ?? user.role}</strong>, que não
            dá acesso a esta secção. Se precisa de aceder, fale com o administrador da plataforma.
          </>
        ) : (
          'A sua sessão pode ter expirado. Inicie sessão novamente para continuar.'
        )}
      </p>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        {user ? (
          <ButtonLink href={isStaff(user.role) ? '/gestao' : '/portal'} size="lg">
            Ir para a minha área
          </ButtonLink>
        ) : (
          <ButtonLink href="/entrar" size="lg">
            Iniciar sessão
          </ButtonLink>
        )}
        <ButtonLink href="/" variant="outline" size="lg">
          Voltar ao site
        </ButtonLink>
      </div>

      <p className="mt-10 text-sm text-neutral-500">
        Precisa de ajuda?{' '}
        <Link href="/contacto" className="font-medium text-brand-700 underline">
          Contacte a EJPR
        </Link>
      </p>
    </div>
  );
}
