'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ExternalLink, LogOut, Menu, X } from 'lucide-react';

import { DashboardIcon } from '@/components/dashboard/DashboardIcon';
import { Logo } from '@/components/Logo';
import { logout } from '@/lib/actions/auth';
import { cn, initials } from '@/lib/utils';

export type NavItem = {
  label: string;
  href: string;
  /** Nome do ícone resolvido em `DashboardIcon`. */
  icon: string;
  /** Contador opcional apresentado à direita (ex.: tickets por atribuir). */
  badge?: number;
};

export type NavGroup = { title?: string; items: NavItem[] };

export function DashboardShell({
  groups,
  user,
  areaLabel,
  children,
}: {
  groups: NavGroup[];
  user: { name: string; email: string; role: string; subtitle: string | null };
  areaLabel: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => {
    // A raiz da área só fica activa em correspondência exacta, caso contrário
    // ficaria sempre marcada em todas as subpáginas.
    const segments = href.split('/').filter(Boolean);
    if (segments.length <= 1) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navigation = (
    <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
      {groups.map((group, index) => (
        <div key={group.title ?? index}>
          {group.title && (
            <h2 className="mb-2.5 px-3 text-[11px] font-bold tracking-widest text-neutral-500 uppercase">
              {group.title}
            </h2>
          )}
          <ul className="space-y-1">
            {group.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
                    isActive(item.href)
                      ? 'bg-lime-accent font-semibold text-brand-950'
                      : 'text-neutral-300 hover:bg-white/10 hover:text-white',
                  )}
                >
                  <DashboardIcon name={item.icon} className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[11px] font-bold',
                        isActive(item.href) ? 'bg-brand-950 text-lime-accent' : 'bg-rose-500 text-white',
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  const sidebarFooter = (
    <div className="border-t border-white/10 p-4">
      <div className="flex items-center gap-3 px-2 py-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime-accent text-xs font-bold text-brand-950">
          {initials(user.name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-white">{user.name}</span>
          <span className="block truncate text-xs text-neutral-400">
            {user.subtitle ?? user.email}
          </span>
        </span>
      </div>

      <div className="mt-2 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-neutral-400 transition hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" aria-hidden />
          Ver o site
        </Link>
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-neutral-400 transition hover:bg-rose-500/15 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            Terminar sessão
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      {/* Barra superior — apenas em ecrãs pequenos. */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="menu-lateral"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          className="rounded-full p-2.5 text-brand-950 transition hover:bg-neutral-100"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div className="lg:flex">
        <aside
          id="menu-lateral"
          className={cn(
            'z-30 flex w-full flex-col bg-brand-950 lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:shrink-0',
            open ? 'flex' : 'hidden lg:flex',
          )}
        >
          <div className="hidden items-center gap-3 border-b border-white/10 px-6 py-5 lg:flex">
            <Logo variant="light" href="/" />
          </div>
          <p className="px-6 pt-5 text-[11px] font-bold tracking-widest text-lime-accent uppercase">
            {areaLabel}
          </p>
          {navigation}
          {sidebarFooter}
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
