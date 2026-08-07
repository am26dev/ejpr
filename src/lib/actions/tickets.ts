'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { getCurrentUser, requireStaff, requireUser } from '@/lib/auth';
import {
  TICKET_CATEGORY,
  TICKET_CHANNEL,
  TICKET_PRIORITY,
  TICKET_STATUS,
  TICKET_STATUS_LABELS,
  type TicketPriority,
  type TicketStatus,
} from '@/lib/constants';
import { prisma } from '@/lib/prisma';
import { canTransition, logTicketEvent, nextTicketCode, slaDueDate } from '@/lib/tickets';
import type { FormState } from '@/lib/forms';

function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

/**
 * Verifica se o utilizador pode ver/alterar um ticket.
 *
 * Clientes só acedem aos tickets da sua organização; a equipa interna acede a
 * todos. Esta verificação é feita em cada acção — o middleware apenas confirma
 * que existe sessão, não a que dados ela dá acesso.
 */
async function assertTicketAccess(ticketId: string) {
  const user = await requireUser();
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw new Error('Pedido não encontrado.');

  const staff = user.role !== 'CLIENTE';
  if (!staff && ticket.clientId !== user.clientId) {
    throw new Error('Sem permissões para aceder a este pedido.');
  }

  return { user, ticket, staff };
}

const createSchema = z.object({
  subject: z.string().trim().min(5, 'Indique um assunto com pelo menos 5 caracteres.').max(200),
  description: z
    .string()
    .trim()
    .min(20, 'Descreva o problema em pelo menos 20 caracteres — ajuda o técnico a preparar-se.')
    .max(5000),
  category: z.enum(TICKET_CATEGORY),
  priority: z.enum(TICKET_PRIORITY),
  equipmentId: z.string().trim().optional().or(z.literal('')),
  onSiteContact: z.string().trim().max(120).optional().or(z.literal('')),
  onSitePhone: z.string().trim().max(40).optional().or(z.literal('')),
  onSiteAddress: z.string().trim().max(240).optional().or(z.literal('')),
});

/** Abertura de pedido pelo cliente, no portal. */
export async function createTicket(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();

  if (!user.clientId) {
    return {
      ok: false,
      message:
        'A sua conta ainda não está associada a um cliente. Contacte a EJPR para concluirmos o registo.',
    };
  }

  const parsed = createSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Verifique os campos assinalados.',
      errors: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;

  // Só aceitamos equipamentos que pertençam ao próprio cliente.
  let equipmentId: string | null = null;
  if (data.equipmentId) {
    const equipment = await prisma.equipment.findFirst({
      where: { id: data.equipmentId, clientId: user.clientId },
      select: { id: true },
    });
    equipmentId = equipment?.id ?? null;
  }

  const now = new Date();
  const ticket = await prisma.ticket.create({
    data: {
      code: await nextTicketCode(),
      subject: data.subject,
      description: data.description,
      category: data.category,
      priority: data.priority,
      status: 'ABERTO',
      channel: 'PORTAL',
      clientId: user.clientId,
      equipmentId,
      createdById: user.id,
      slaDueAt: slaDueDate(data.priority as TicketPriority, now),
      onSiteContact: data.onSiteContact || null,
      onSitePhone: data.onSitePhone || null,
      onSiteAddress: data.onSiteAddress || null,
    },
  });

  await logTicketEvent(
    ticket.id,
    'CRIADO',
    `Pedido registado no portal do cliente por ${user.name}.`,
    user.id,
  );

  if (equipmentId) {
    await prisma.equipment.update({
      where: { id: equipmentId },
      data: { status: data.category === 'AVARIA' ? 'AVARIADO' : undefined },
    });
  }

  revalidatePath('/portal/tickets');
  revalidatePath('/gestao/tickets');
  redirect(`/portal/tickets/${ticket.id}?criado=1`);
}

const commentSchema = z.object({
  ticketId: z.string().min(1),
  body: z.string().trim().min(2, 'Escreva a sua mensagem.').max(5000),
  internal: z.string().optional(),
});

export async function addComment(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = commentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: 'Escreva a sua mensagem antes de enviar.' };
  }

  const { user, ticket, staff } = await assertTicketAccess(parsed.data.ticketId);

  // Notas internas são exclusivas da equipa: um cliente nunca as pode criar.
  const internal = staff && parsed.data.internal === 'on';

  await prisma.ticketComment.create({
    data: { ticketId: ticket.id, authorId: user.id, body: parsed.data.body, internal },
  });

  await logTicketEvent(
    ticket.id,
    'COMENTARIO',
    internal ? `${user.name} adicionou uma nota interna.` : `${user.name} enviou uma mensagem.`,
    user.id,
  );

  // A primeira resposta da equipa marca o cumprimento do prazo de resposta.
  if (staff && !ticket.firstResponseAt && !internal) {
    await prisma.ticket.update({
      where: { id: ticket.id },
      data: { firstResponseAt: new Date() },
    });
  }

  revalidatePath(`/portal/tickets/${ticket.id}`);
  revalidatePath(`/gestao/tickets/${ticket.id}`);
  return { ok: true, message: 'Mensagem enviada.' };
}

const statusSchema = z.object({
  ticketId: z.string().min(1),
  status: z.enum(TICKET_STATUS),
  resolutionNotes: z.string().trim().max(5000).optional().or(z.literal('')),
  partsUsed: z.string().trim().max(1000).optional().or(z.literal('')),
  laborHours: z.string().trim().max(10).optional().or(z.literal('')),
});

/** Alteração de estado — reservada à equipa interna. */
export async function updateTicketStatus(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireStaff();

  const parsed = statusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: 'Estado inválido.' };
  }

  const ticket = await prisma.ticket.findUnique({ where: { id: parsed.data.ticketId } });
  if (!ticket) return { ok: false, message: 'Pedido não encontrado.' };

  const { status } = parsed.data;
  if (status !== ticket.status && !canTransition(ticket.status, status)) {
    return {
      ok: false,
      message: `Não é possível passar de "${
        TICKET_STATUS_LABELS[ticket.status as TicketStatus]
      }" para "${TICKET_STATUS_LABELS[status]}".`,
    };
  }

  const now = new Date();
  const laborHours = parsed.data.laborHours ? Number.parseFloat(parsed.data.laborHours) : null;

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: {
      status,
      resolutionNotes: parsed.data.resolutionNotes || ticket.resolutionNotes,
      partsUsed: parsed.data.partsUsed || ticket.partsUsed,
      laborHours: laborHours !== null && !Number.isNaN(laborHours) ? laborHours : ticket.laborHours,
      resolvedAt: status === 'RESOLVIDO' ? (ticket.resolvedAt ?? now) : ticket.resolvedAt,
      closedAt: status === 'FECHADO' ? (ticket.closedAt ?? now) : ticket.closedAt,
      firstResponseAt: ticket.firstResponseAt ?? now,
    },
  });

  await logTicketEvent(
    ticket.id,
    'ESTADO',
    `Estado alterado de "${TICKET_STATUS_LABELS[ticket.status as TicketStatus]}" para "${
      TICKET_STATUS_LABELS[status]
    }" por ${user.name}.`,
    user.id,
  );

  // Repõe o equipamento como operacional quando a intervenção termina.
  if (ticket.equipmentId && (status === 'RESOLVIDO' || status === 'FECHADO')) {
    await prisma.equipment.update({
      where: { id: ticket.equipmentId },
      data: { status: 'OPERACIONAL', lastServiceAt: now },
    });
  } else if (ticket.equipmentId && status === 'EM_REPARACAO') {
    await prisma.equipment.update({
      where: { id: ticket.equipmentId },
      data: { status: 'EM_REPARACAO' },
    });
  }

  revalidatePath(`/gestao/tickets/${ticket.id}`);
  revalidatePath('/gestao/tickets');
  revalidatePath(`/portal/tickets/${ticket.id}`);
  return { ok: true, message: 'Estado actualizado.' };
}

const assignSchema = z.object({
  ticketId: z.string().min(1),
  assignedToId: z.string().optional().or(z.literal('')),
  priority: z.enum(TICKET_PRIORITY).optional(),
});

export async function assignTicket(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireStaff();

  const parsed = assignSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: 'Dados inválidos.' };

  const ticket = await prisma.ticket.findUnique({ where: { id: parsed.data.ticketId } });
  if (!ticket) return { ok: false, message: 'Pedido não encontrado.' };

  const assignedToId = parsed.data.assignedToId || null;
  let technicianName = 'ninguém';

  if (assignedToId) {
    const technician = await prisma.user.findFirst({
      where: { id: assignedToId, role: { in: ['TECNICO', 'GESTOR', 'ADMIN'] }, active: true },
      select: { name: true },
    });
    if (!technician) return { ok: false, message: 'Técnico inválido.' };
    technicianName = technician.name;
  }

  const priority = parsed.data.priority ?? (ticket.priority as TicketPriority);
  const priorityChanged = priority !== ticket.priority;

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: {
      assignedToId,
      priority,
      // Um pedido atribuído deixa de estar apenas "Aberto".
      status: assignedToId && ticket.status === 'ABERTO' ? 'ATRIBUIDO' : ticket.status,
      // Recalcula o prazo quando a prioridade muda, a partir da data de abertura.
      slaDueAt: priorityChanged ? slaDueDate(priority, ticket.createdAt) : ticket.slaDueAt,
    },
  });

  await logTicketEvent(
    ticket.id,
    'ATRIBUICAO',
    `Pedido atribuído a ${technicianName} por ${user.name}.`,
    user.id,
  );

  if (priorityChanged) {
    await logTicketEvent(
      ticket.id,
      'PRIORIDADE',
      `Prioridade alterada para ${priority}. Prazo de SLA recalculado.`,
      user.id,
    );
  }

  revalidatePath(`/gestao/tickets/${ticket.id}`);
  revalidatePath('/gestao/tickets');
  return { ok: true, message: 'Pedido atribuído.' };
}

const ratingSchema = z.object({
  ticketId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().or(z.literal('')),
});

/** Avaliação do atendimento, disponível ao cliente após resolução. */
export async function rateTicket(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = ratingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: 'Seleccione uma classificação de 1 a 5.' };

  const { user, ticket } = await assertTicketAccess(parsed.data.ticketId);

  if (!['RESOLVIDO', 'FECHADO'].includes(ticket.status)) {
    return { ok: false, message: 'Só é possível avaliar pedidos já resolvidos.' };
  }
  if (ticket.satisfactionRating) {
    return { ok: false, message: 'Este pedido já foi avaliado.' };
  }

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: {
      satisfactionRating: parsed.data.rating,
      satisfactionComment: parsed.data.comment || null,
    },
  });

  await logTicketEvent(
    ticket.id,
    'AVALIACAO',
    `Cliente avaliou o atendimento com ${parsed.data.rating} estrela(s).`,
    user.id,
  );

  revalidatePath(`/portal/tickets/${ticket.id}`);
  return { ok: true, message: 'Obrigado pela sua avaliação.' };
}

const staffCreateSchema = createSchema.extend({
  clientId: z.string().min(1, 'Seleccione o cliente.'),
  channel: z.enum(TICKET_CHANNEL),
  assignedToId: z.string().optional().or(z.literal('')),
});

/** Registo de pedido pela equipa (atendimento telefónico, loja, e-mail). */
export async function createTicketAsStaff(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireStaff();

  const parsed = staffCreateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Verifique os campos assinalados.',
      errors: fieldErrors(parsed.error),
    };
  }

  const data = parsed.data;

  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client) return { ok: false, message: 'Cliente não encontrado.' };

  let equipmentId: string | null = null;
  if (data.equipmentId) {
    const equipment = await prisma.equipment.findFirst({
      where: { id: data.equipmentId, clientId: client.id },
      select: { id: true },
    });
    equipmentId = equipment?.id ?? null;
  }

  const ticket = await prisma.ticket.create({
    data: {
      code: await nextTicketCode(),
      subject: data.subject,
      description: data.description,
      category: data.category,
      priority: data.priority,
      status: data.assignedToId ? 'ATRIBUIDO' : 'ABERTO',
      channel: data.channel,
      clientId: client.id,
      equipmentId,
      createdById: user.id,
      assignedToId: data.assignedToId || null,
      slaDueAt: slaDueDate(data.priority as TicketPriority),
      onSiteContact: data.onSiteContact || null,
      onSitePhone: data.onSitePhone || null,
      onSiteAddress: data.onSiteAddress || null,
    },
  });

  await logTicketEvent(
    ticket.id,
    'CRIADO',
    `Pedido registado por ${user.name} (canal: ${data.channel}).`,
    user.id,
  );

  revalidatePath('/gestao/tickets');
  redirect(`/gestao/tickets/${ticket.id}`);
}

/** Converte uma mensagem de contacto pública num ticket associado a um cliente. */
export async function convertMessageToTicket(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireStaff();

  const messageId = String(formData.get('messageId') ?? '');
  const clientId = String(formData.get('clientId') ?? '');
  if (!messageId || !clientId) return { ok: false, message: 'Seleccione o cliente.' };

  const [message, client] = await Promise.all([
    prisma.contactMessage.findUnique({ where: { id: messageId } }),
    prisma.client.findUnique({ where: { id: clientId } }),
  ]);
  if (!message || !client) return { ok: false, message: 'Registo não encontrado.' };

  const ticket = await prisma.ticket.create({
    data: {
      code: await nextTicketCode(),
      subject: message.subject || `Pedido de ${message.name}`,
      description: `${message.message}\n\n— Recebido de ${message.name} (${message.email}${
        message.phone ? `, ${message.phone}` : ''
      })`,
      category: message.type === 'ASSISTENCIA' ? 'AVARIA' : 'OUTRO',
      priority: 'NORMAL',
      status: 'ABERTO',
      channel: 'EMAIL',
      clientId: client.id,
      createdById: user.id,
      slaDueAt: slaDueDate('NORMAL'),
      onSiteContact: message.name,
      onSitePhone: message.phone,
    },
  });

  await prisma.contactMessage.update({
    where: { id: message.id },
    data: { status: 'CONVERTIDO', handledById: user.id, handledAt: new Date() },
  });

  await logTicketEvent(
    ticket.id,
    'CRIADO',
    `Pedido criado por ${user.name} a partir de uma mensagem recebida no site.`,
    user.id,
  );

  revalidatePath('/gestao/mensagens');
  redirect(`/gestao/tickets/${ticket.id}`);
}

/** Utilizado pelos formulários para saber se o utilizador ainda tem sessão. */
export async function currentUserRole(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.role ?? null;
}
