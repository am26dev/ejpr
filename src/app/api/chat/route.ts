import { NextResponse } from 'next/server';
import { z } from 'zod';

import { chatGreeting, matchIntent, replyByIntent } from '@/lib/chatbot';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const requestSchema = z.object({
  visitorId: z.string().trim().min(6).max(64),
  sessionId: z.string().trim().max(40).optional().nullable(),
  message: z.string().trim().max(1000).optional(),
  intent: z.string().trim().max(64).optional(),
});

/** Devolve a saudação e as sugestões iniciais para abrir a conversa. */
export async function GET() {
  const greeting = await chatGreeting();
  return NextResponse.json(greeting);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });
  }

  const { visitorId, message, intent } = parsed.data;
  if (!message && !intent) {
    return NextResponse.json({ error: 'Indique uma mensagem.' }, { status: 400 });
  }

  const reply = intent ? await replyByIntent(intent) : await matchIntent(message ?? '');

  // A transcrição é guardada para permitir à equipa identificar perguntas
  // recorrentes sem resposta e alimentar a base de conhecimento.
  let sessionId = parsed.data.sessionId ?? null;
  try {
    const session = sessionId
      ? await prisma.chatSession.findUnique({ where: { id: sessionId } })
      : null;

    const active =
      session ?? (await prisma.chatSession.create({ data: { visitorId } }));
    sessionId = active.id;

    await prisma.chatMessage.createMany({
      data: [
        { sessionId: active.id, role: 'USER', content: message ?? `[sugestão] ${intent}` },
        { sessionId: active.id, role: 'BOT', content: reply.answer, intent: reply.intent },
      ],
    });

    if (reply.fallback) {
      await prisma.chatSession.update({
        where: { id: active.id },
        data: { escalated: true },
      });
    }
  } catch {
    // A conversa não deve falhar por causa do registo — continua sem histórico.
  }

  return NextResponse.json({ ...reply, sessionId });
}
