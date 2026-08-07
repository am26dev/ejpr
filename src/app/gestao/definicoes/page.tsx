import type { Metadata } from 'next';
import { Info } from 'lucide-react';

import { PageHeader } from '@/components/dashboard/Pieces';
import { SettingsForm } from '@/components/forms/AdminForms';
import { requireManager } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const metadata: Metadata = { title: 'Definições' };

export default async function SettingsPage() {
  await requireManager('/gestao/definicoes');

  const settings = await prisma.siteSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });

  return (
    <>
      <PageHeader
        title="Definições do site"
        description="Contactos, horários, redes sociais e textos que aparecem em todas as páginas públicas."
      />

      <div className="mb-8 flex gap-3.5 rounded-2xl border border-brand-200 bg-brand-50 p-5">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden />
        <p className="text-sm leading-relaxed text-brand-900">
          Estes valores são usados no cabeçalho, no rodapé, nas páginas de contacto e nos dados
          estruturados que os motores de busca leem. Depois de guardar, as páginas públicas são
          actualizadas dentro de alguns minutos.
        </p>
      </div>

      <div className="max-w-4xl">
        <SettingsForm settings={settings} />
      </div>
    </>
  );
}
