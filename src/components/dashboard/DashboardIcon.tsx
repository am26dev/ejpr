import {
  BarChart3,
  Bot,
  Building2,
  FileText,
  FolderTree,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  MessageSquareQuote,
  Newspaper,
  Package,
  Printer,
  Settings,
  Tags,
  Ticket,
  User,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

/** Mapa fechado de ícones usados na navegação das áreas reservadas. */
const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  ticket: Ticket,
  printer: Printer,
  file: FileText,
  user: User,
  users: Users,
  building: Building2,
  inbox: Inbox,
  package: Package,
  tags: Tags,
  folder: FolderTree,
  news: Newspaper,
  quote: MessageSquareQuote,
  help: HelpCircle,
  settings: Settings,
  chart: BarChart3,
  bot: Bot,
  wrench: Wrench,
};

export function DashboardIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? LayoutDashboard;
  return <Icon className={className} aria-hidden />;
}
