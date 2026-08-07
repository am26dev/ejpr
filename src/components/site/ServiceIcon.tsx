import {
  BarChart3,
  GraduationCap,
  Network,
  Package,
  Printer,
  RefreshCw,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

/**
 * Ícones disponíveis para os serviços. A chave é gravada em `Service.icon` e
 * escolhida no CMS — usar um mapa fechado evita importar toda a biblioteca.
 */
const ICONS: Record<string, LucideIcon> = {
  wrench: Wrench,
  shield: ShieldCheck,
  refresh: RefreshCw,
  printer: Printer,
  package: Package,
  chart: BarChart3,
  network: Network,
  graduation: GraduationCap,
};

export const SERVICE_ICON_OPTIONS = Object.keys(ICONS).map((key) => ({
  value: key,
  label: key,
}));

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Wrench;
  return <Icon className={className} aria-hidden />;
}
