import 'server-only';

import { prisma } from './prisma';
import {
  CLOSED_TICKET_STATUS,
  SLA_HOURS,
  type TicketPriority,
  type TicketStatus,
} from './constants';

/**
 * Gera a referência visível do ticket no formato `EJPR-AAAA-NNNN`.
 *
 * A numeração reinicia todos os anos. A criação é feita dentro de uma transacção
 * com repetição em caso de colisão, porque dois pedidos simultâneos podem obter
 * a mesma contagem antes de qualquer um gravar.
 */
export async function nextTicketCode(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `EJPR-${year}-`;

  const last = await prisma.ticket.findFirst({
    where: { code: { startsWith: prefix } },
    orderBy: { code: 'desc' },
    select: { code: true },
  });

  const lastNumber = last ? Number.parseInt(last.code.slice(prefix.length), 10) : 0;
  const next = Number.isNaN(lastNumber) ? 1 : lastNumber + 1;
  return `${prefix}${String(next).padStart(4, '0')}`;
}

/** Prazo-alvo de resolução a partir da prioridade. */
export function slaDueDate(priority: TicketPriority, from: Date = new Date()): Date {
  const hours = SLA_HOURS[priority] ?? SLA_HOURS.NORMAL;
  return new Date(from.getTime() + hours * 60 * 60 * 1000);
}

export type SlaState = 'CUMPRIDO' | 'EM_PRAZO' | 'A_EXPIRAR' | 'EXPIRADO' | 'SEM_SLA';

/** Estado do SLA de um ticket, para semáforos nos painéis. */
export function slaState(ticket: {
  status: string;
  slaDueAt: Date | null;
  resolvedAt: Date | null;
}): SlaState {
  if (!ticket.slaDueAt) return 'SEM_SLA';

  if (CLOSED_TICKET_STATUS.includes(ticket.status as TicketStatus)) {
    const finishedAt = ticket.resolvedAt ?? ticket.slaDueAt;
    return finishedAt <= ticket.slaDueAt ? 'CUMPRIDO' : 'EXPIRADO';
  }

  const remainingMs = ticket.slaDueAt.getTime() - Date.now();
  if (remainingMs < 0) return 'EXPIRADO';
  if (remainingMs < 4 * 60 * 60 * 1000) return 'A_EXPIRAR';
  return 'EM_PRAZO';
}

export const SLA_STATE_LABELS: Record<SlaState, string> = {
  CUMPRIDO: 'SLA cumprido',
  EM_PRAZO: 'Dentro do prazo',
  A_EXPIRAR: 'A expirar',
  EXPIRADO: 'Fora do prazo',
  SEM_SLA: 'Sem SLA',
};

export const SLA_STATE_STYLES: Record<SlaState, string> = {
  CUMPRIDO: 'bg-lime-100 text-lime-900 ring-lime-600/20',
  EM_PRAZO: 'bg-sky-100 text-sky-800 ring-sky-600/20',
  A_EXPIRAR: 'bg-amber-100 text-amber-900 ring-amber-600/20',
  EXPIRADO: 'bg-rose-100 text-rose-800 ring-rose-600/20',
  SEM_SLA: 'bg-neutral-100 text-neutral-600 ring-neutral-500/20',
};

/** Transições de estado permitidas, usadas para validar as acções do back-office. */
export const STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  ABERTO: ['ATRIBUIDO', 'EM_ANALISE', 'CANCELADO'],
  ATRIBUIDO: ['EM_ANALISE', 'AGUARDA_PECA', 'AGUARDA_CLIENTE', 'EM_REPARACAO', 'CANCELADO'],
  EM_ANALISE: ['AGUARDA_PECA', 'AGUARDA_CLIENTE', 'EM_REPARACAO', 'RESOLVIDO', 'CANCELADO'],
  AGUARDA_PECA: ['EM_REPARACAO', 'EM_ANALISE', 'CANCELADO'],
  AGUARDA_CLIENTE: ['EM_ANALISE', 'EM_REPARACAO', 'CANCELADO'],
  EM_REPARACAO: ['RESOLVIDO', 'AGUARDA_PECA', 'AGUARDA_CLIENTE', 'CANCELADO'],
  RESOLVIDO: ['FECHADO', 'EM_REPARACAO'],
  FECHADO: [],
  CANCELADO: [],
};

export function canTransition(from: string, to: string): boolean {
  const allowed = STATUS_TRANSITIONS[from as TicketStatus];
  return Array.isArray(allowed) && allowed.includes(to as TicketStatus);
}

/** Regista uma entrada na cronologia do ticket. */
export async function logTicketEvent(
  ticketId: string,
  type: string,
  message: string,
  actorId?: string | null,
): Promise<void> {
  await prisma.ticketEvent.create({
    data: { ticketId, type, message, actorId: actorId ?? null },
  });
}
