import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Headset, History, Ticket } from 'lucide-react';

import { LoginForm } from '@/components/forms/LoginForm';
import { Logo } from '@/components/Logo';
import { getCurrentUser, isStaff } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Entrar',
  description: 'Aceda ao portal do cliente EJPR ou à área de gestão.',
  robots: { index: false, follow: false },
};

const BENEFITS = [
  {
    icon: Ticket,
    title: 'Pedidos com referência e SLA',
    text: 'Cada pedido gera um ticket com prazo de resolução, técnico atribuído e estado em tempo real.',
  },
  {
    icon: History,
    title: 'Histórico por equipamento',
    text: 'Todas as intervenções, peças substituídas e contadores registados, máquina a máquina.',
  },
  {
    icon: Headset,
    title: 'Comunicação directa',
    text: 'Troque mensagens com a equipa técnica dentro do próprio pedido, sem cadeias de e-mail.',
  },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect(isStaff(user.role) ? '/gestao' : '/portal');

  const { next } = await searchParams;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Painel esquerdo, apresentação — escondido em ecrãs pequenos. */}
      <div className="relative hidden overflow-hidden bg-brand-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-brand-800/50 blur-3xl"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-lime-accent/10 blur-3xl"
        />

        <div className="relative">
          <Logo variant="light" />
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-bold">
            O seu parque de impressão, sempre à vista
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-neutral-300">
            O portal do cliente EJPR reúne num só lugar os seus equipamentos, contratos e pedidos de
            assistência.
          </p>

          <ul className="mt-12 space-y-7">
            {BENEFITS.map((benefit) => (
              <li key={benefit.title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                  <benefit.icon className="h-5 w-5 text-lime-accent" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{benefit.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-neutral-400">
                    {benefit.text}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-neutral-500">
          © {new Date().getFullYear()} EJPR — Especialistas em Fotocopiadoras e Impressoras
        </p>
      </div>

      {/* Painel direito, formulário. */}
      <div className="flex flex-col justify-center bg-cream px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Link
            href="/"
            className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Voltar ao site
          </Link>

          <div className="lg:hidden">
            <Logo />
          </div>

          <h2 className="mt-8 text-3xl font-bold text-brand-950 lg:mt-0">Área reservada</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">
            Introduza as suas credenciais para aceder ao portal do cliente ou à área de gestão.
          </p>

          <div className="mt-8 rounded-3xl border border-neutral-200 bg-white p-8">
            <LoginForm next={next} />
          </div>

          <div className="mt-8 space-y-3 text-sm text-neutral-600">
            <p>
              <strong className="font-semibold text-brand-950">Ainda não tem acesso?</strong> As
              credenciais são criadas pela nossa equipa.{' '}
              <Link href="/contacto" className="font-medium text-brand-700 underline">
                Peça o seu acesso
              </Link>
              .
            </p>
            <p>
              Esqueceu-se da senha? Contacte-nos por{' '}
              <a href="tel:+244933638799" className="font-medium text-brand-700 underline">
                +244 933 638 799
              </a>{' '}
              e reponhamos o acesso.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
