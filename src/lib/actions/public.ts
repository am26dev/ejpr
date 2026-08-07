'use server';

import { z } from 'zod';

import { prisma } from '@/lib/prisma';
import type { FormState } from '@/lib/forms';

function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

const email = z
  .string()
  .trim()
  .min(1, 'Indique o seu e-mail.')
  .email('Indique um e-mail válido.')
  .max(160);

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Indique o seu nome.').max(120),
  email,
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  company: z.string().trim().max(160).optional().or(z.literal('')),
  subject: z.string().trim().max(200).optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Descreva o seu pedido em pelo menos 10 caracteres.').max(4000),
  // Campo-armadilha invisível para utilizadores; preenchido apenas por robôs.
  website: z.string().max(0).optional().or(z.literal('')),
});

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { ok: false, message: 'Verifique os campos assinalados.', errors: fieldErrors(parsed.error) };
  }
  if (parsed.data.website) {
    // Não revelamos a detecção — devolvemos uma confirmação normal sem gravar.
    return { ok: true, message: 'Mensagem recebida. Entraremos em contacto brevemente.' };
  }

  const { website: _honeypot, ...data } = parsed.data;

  await prisma.contactMessage.create({
    data: {
      type: 'CONTACTO',
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      company: data.company || null,
      subject: data.subject || 'Contacto pelo site',
      message: data.message,
    },
  });

  return {
    ok: true,
    message:
      'Mensagem recebida com sucesso. A nossa equipa responde normalmente no mesmo dia útil.',
  };
}

const quoteSchema = contactSchema.extend({
  interest: z.string().trim().min(1, 'Seleccione o tipo de solução.').max(80),
  volume: z.string().trim().max(80).optional().or(z.literal('')),
  colour: z.string().trim().max(40).optional().or(z.literal('')),
  format: z.string().trim().max(40).optional().or(z.literal('')),
  equipmentCount: z.string().trim().max(20).optional().or(z.literal('')),
});

export async function submitQuote(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = quoteSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { ok: false, message: 'Verifique os campos assinalados.', errors: fieldErrors(parsed.error) };
  }
  if (parsed.data.website) {
    return { ok: true, message: 'Pedido recebido. Entraremos em contacto brevemente.' };
  }

  const { website: _honeypot, interest, volume, colour, format, equipmentCount, ...data } = parsed.data;

  await prisma.contactMessage.create({
    data: {
      type: 'ORCAMENTO',
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      company: data.company || null,
      subject: data.subject || `Pedido de orçamento — ${interest}`,
      message: data.message,
      payload: JSON.stringify({ interest, volume, colour, format, equipmentCount }),
    },
  });

  return {
    ok: true,
    message:
      'Pedido de orçamento registado. A equipa comercial entra em contacto em 24 a 48 horas úteis.',
  };
}

const supportSchema = contactSchema.extend({
  brand: z.string().trim().max(80).optional().or(z.literal('')),
  model: z.string().trim().max(80).optional().or(z.literal('')),
  serialNumber: z.string().trim().max(80).optional().or(z.literal('')),
  urgency: z.string().trim().max(40).optional().or(z.literal('')),
});

/**
 * Pedido de assistência submetido publicamente (visitante sem conta no portal).
 *
 * Fica registado como mensagem para triagem: a equipa valida o cliente e converte
 * o pedido em ticket. Clientes com conta abrem o ticket directamente no portal,
 * onde o SLA é aplicado automaticamente.
 */
export async function submitSupportRequest(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = supportSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { ok: false, message: 'Verifique os campos assinalados.', errors: fieldErrors(parsed.error) };
  }
  if (parsed.data.website) {
    return { ok: true, message: 'Pedido recebido.' };
  }

  const { website: _honeypot, brand, model, serialNumber, urgency, ...data } = parsed.data;

  const record = await prisma.contactMessage.create({
    data: {
      type: 'ASSISTENCIA',
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      company: data.company || null,
      subject: data.subject || `Assistência — ${brand || 'equipamento'} ${model || ''}`.trim(),
      message: data.message,
      payload: JSON.stringify({ brand, model, serialNumber, urgency }),
    },
  });

  return {
    ok: true,
    message:
      'Pedido de assistência registado. Vamos contactá-lo para confirmar os dados e agendar a intervenção.',
    reference: record.id.slice(-8).toUpperCase(),
  };
}

const newsletterSchema = z.object({ email, website: z.string().max(0).optional().or(z.literal('')) });

export async function subscribeNewsletter(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = newsletterSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { ok: false, message: 'Indique um e-mail válido.', errors: fieldErrors(parsed.error) };
  }
  if (parsed.data.website) return { ok: true, message: 'Subscrição confirmada.' };

  // `upsert` evita revelar se o endereço já estava subscrito.
  await prisma.subscriber.upsert({
    where: { email: parsed.data.email.toLowerCase() },
    update: { active: true },
    create: { email: parsed.data.email.toLowerCase() },
  });

  return { ok: true, message: 'Subscrição confirmada. Obrigado!' };
}
