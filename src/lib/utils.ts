import { twMerge } from 'tailwind-merge';

/**
 * Junta classes CSS ignorando valores falsos e resolvendo conflitos do Tailwind.
 *
 * O `twMerge` é indispensável: quando um componente define `inline-flex` na sua
 * classe base e quem o usa passa `hidden md:inline-flex`, a simples concatenação
 * deixa as duas regras activas e o vencedor passa a depender da ordem em que o
 * Tailwind as gera — não da ordem em que foram escritas. Era o que fazia os
 * botões do cabeçalho continuarem visíveis em telemóvel e empurrarem o botão do
 * menu para fora do ecrã. Com o `twMerge`, a última classe indicada ganha.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes.filter(Boolean).join(' '));
}

/** Converte um texto em slug seguro para URL (remove acentos). */
export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const DATE_FORMAT = new Intl.DateTimeFormat('pt-AO', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

const DATE_SHORT_FORMAT = new Intl.DateTimeFormat('pt-AO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const DATETIME_FORMAT = new Intl.DateTimeFormat('pt-AO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return '—';
  return DATE_FORMAT.format(new Date(value));
}

export function formatDateShort(value: Date | string | null | undefined): string {
  if (!value) return '—';
  return DATE_SHORT_FORMAT.format(new Date(value));
}

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return '—';
  return DATETIME_FORMAT.format(new Date(value));
}

/** Formata um valor monetário em Kwanzas (ou noutra moeda indicada). */
export function formatCurrency(value: number | null | undefined, currency = 'AOA'): string {
  if (value === null || value === undefined) return 'Sob consulta';
  return new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-AO').format(value);
}

/** Distância temporal legível, ex.: "há 3 horas", "em 2 dias". */
export function formatRelative(value: Date | string | null | undefined): string {
  if (!value) return '—';
  const target = new Date(value).getTime();
  const diffSeconds = Math.round((target - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);

  const rtf = new Intl.RelativeTimeFormat('pt', { numeric: 'auto' });
  if (abs < 60) return rtf.format(diffSeconds, 'second');
  if (abs < 3600) return rtf.format(Math.round(diffSeconds / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diffSeconds / 3600), 'hour');
  if (abs < 2592000) return rtf.format(Math.round(diffSeconds / 86400), 'day');
  if (abs < 31536000) return rtf.format(Math.round(diffSeconds / 2592000), 'month');
  return rtf.format(Math.round(diffSeconds / 31536000), 'year');
}

/** Iniciais para avatares de fallback. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/**
 * Lê um campo guardado como JSON em `String` (limitação do SQLite — ver
 * prisma/schema.prisma) devolvendo o valor por omissão se o conteúdo for inválido.
 */
export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/** Converte uma lista separada por vírgulas numa lista de valores limpos. */
export function parseList(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Normaliza texto para comparação (minúsculas, sem acentos). */
export function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Escapa HTML antes de o injectar em conteúdos gerados no CMS. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
