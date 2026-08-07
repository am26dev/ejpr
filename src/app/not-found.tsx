import Link from 'next/link';

import { Logo } from '@/components/Logo';
import { ButtonLink } from '@/components/ui/Button';

const SUGGESTIONS = [
  { label: 'Página inicial', href: '/' },
  { label: 'Serviços', href: '/servicos' },
  { label: 'Loja', href: '/loja' },
  { label: 'Centro de suporte', href: '/suporte' },
  { label: 'Contacto', href: '/contacto' },
];

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 py-20 text-center">
      <Logo />

      <p className="font-display mt-12 text-7xl font-bold text-brand-900 sm:text-8xl">404</p>
      <h1 className="mt-5 text-2xl font-bold text-brand-950 sm:text-3xl">
        Não encontrámos esta página
      </h1>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-neutral-600">
        O endereço pode estar incorrecto ou a página pode ter sido movida. Abaixo ficam alguns
        pontos de partida.
      </p>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" size="lg">
          Voltar ao início
        </ButtonLink>
        <ButtonLink href="/contacto" variant="outline" size="lg">
          Falar connosco
        </ButtonLink>
      </div>

      <nav aria-label="Sugestões" className="mt-12">
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
          {SUGGESTIONS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="text-brand-700 underline-offset-4 hover:underline">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
