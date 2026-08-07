'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bot, MessageCircle, Send, X } from 'lucide-react';

import { WHATSAPP_LINK } from '@/lib/site';
import { cn } from '@/lib/utils';

type QuickReply = { label: string; intent: string };
type BotLink = { label: string; href: string };

type Message = {
  id: string;
  role: 'USER' | 'BOT';
  content: string;
  quickReplies?: QuickReply[];
  links?: BotLink[];
};

/** Identificador anónimo do visitante, para agrupar a conversa entre visitas. */
function getVisitorId(): string {
  const KEY = 'ejpr_visitor_id';
  try {
    const existing = window.localStorage.getItem(KEY);
    if (existing) return existing;
    const fresh = crypto.randomUUID();
    window.localStorage.setItem(KEY, fresh);
    return fresh;
  } catch {
    // Modo privado ou armazenamento bloqueado: identificador só para esta sessão.
    return crypto.randomUUID();
  }
}

/**
 * Converte a marcação simples usada nas respostas da base de conhecimento
 * (**negrito**, listas com • e parágrafos) em elementos React.
 *
 * Não usamos `dangerouslySetInnerHTML`: o conteúdo é editável no CMS e injectar
 * HTML a partir daí abriria uma porta a XSS armazenado.
 */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, lineIndex) => {
        if (!line.trim()) return <span key={lineIndex} className="block h-2" />;

        const segments = line.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
        return (
          <span key={lineIndex} className="block">
            {segments.map((segment, index) =>
              segment.startsWith('**') && segment.endsWith('**') ? (
                <strong key={index} className="font-semibold">
                  {segment.slice(2, -2)}
                </strong>
              ) : (
                <span key={index}>{segment}</span>
              ),
            )}
          </span>
        );
      })}
    </>
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [unread, setUnread] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const visitorRef = useRef<string>('');

  useEffect(() => {
    visitorRef.current = getVisitorId();
  }, []);

  // Chama a atenção uma única vez, passado algum tempo na página.
  useEffect(() => {
    const timer = window.setTimeout(() => setUnread(true), 25000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, pending]);

  const loadGreeting = useCallback(async () => {
    try {
      const response = await fetch('/api/chat');
      if (!response.ok) throw new Error('greeting');
      const data = (await response.json()) as { greeting: string; quickReplies: QuickReply[] };
      setMessages([
        {
          id: 'greeting',
          role: 'BOT',
          content: data.greeting,
          quickReplies: data.quickReplies,
        },
      ]);
    } catch {
      setMessages([
        {
          id: 'greeting',
          role: 'BOT',
          content:
            'Olá! Sou o assistente virtual da EJPR. Posso ajudar com avarias, consumíveis, aluguer e orçamentos.',
          quickReplies: [
            { label: 'A minha máquina avariou', intent: 'avaria' },
            { label: 'Preciso de toner', intent: 'consumiveis' },
            { label: 'Falar com a equipa', intent: 'contacto_humano' },
          ],
        },
      ]);
    }
  }, []);

  const openChat = useCallback(() => {
    setOpen(true);
    setUnread(false);
    if (!started) {
      setStarted(true);
      void loadGreeting();
    }
    window.setTimeout(() => inputRef.current?.focus(), 120);
  }, [started, loadGreeting]);

  const send = useCallback(
    async ({ text, intent, label }: { text?: string; intent?: string; label?: string }) => {
      const shown = label ?? text ?? '';
      if (!shown.trim() && !intent) return;

      setMessages((current) => [
        ...current,
        { id: `u-${Date.now()}`, role: 'USER', content: shown },
      ]);
      setInput('');
      setPending(true);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            visitorId: visitorRef.current || 'anonimo-sem-armazenamento',
            sessionId,
            message: text,
            intent,
          }),
        });

        if (!response.ok) throw new Error('chat');
        const data = (await response.json()) as {
          answer: string;
          quickReplies: QuickReply[];
          links: BotLink[];
          sessionId: string | null;
        };

        if (data.sessionId) setSessionId(data.sessionId);
        setMessages((current) => [
          ...current,
          {
            id: `b-${Date.now()}`,
            role: 'BOT',
            content: data.answer,
            quickReplies: data.quickReplies,
            links: data.links,
          },
        ]);
      } catch {
        setMessages((current) => [
          ...current,
          {
            id: `e-${Date.now()}`,
            role: 'BOT',
            content:
              'Não consegui responder agora — parece haver um problema de ligação. Pode tentar de novo ou falar directamente connosco pelo telefone +244 933 638 799.',
            links: [{ label: 'Página de contacto', href: '/contacto' }],
          },
        ]);
      } finally {
        setPending(false);
      }
    },
    [sessionId],
  );

  return (
    <>
      {/* Botão flutuante */}
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-expanded={open}
        aria-controls="assistente-ejpr"
        aria-label={open ? 'Fechar assistente virtual' : 'Abrir assistente virtual'}
        className={cn(
          'fixed right-5 bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition duration-300 sm:right-6 sm:bottom-6',
          open
            ? 'bg-brand-900 text-white hover:bg-brand-800'
            : 'bg-lime-accent text-brand-950 hover:scale-105 hover:bg-lime-accent-dark',
        )}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        {!open && unread && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex h-4 w-4 rounded-full bg-rose-500" />
          </span>
        )}
      </button>

      {open && (
        <div
          id="assistente-ejpr"
          role="dialog"
          aria-label="Assistente virtual da EJPR"
          className="animate-fade-up fixed inset-x-3 bottom-24 z-50 flex max-h-[min(620px,calc(100vh-8rem))] flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl shadow-brand-950/20 sm:inset-x-auto sm:right-6 sm:w-[400px]"
        >
          <header className="flex items-center gap-3 bg-brand-900 px-5 py-4 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime-accent text-brand-950">
              <Bot className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Assistente EJPR</p>
              <p className="flex items-center gap-1.5 text-xs text-neutral-300">
                <span className="h-1.5 w-1.5 rounded-full bg-lime-accent" aria-hidden />
                Resposta imediata · 24 horas por dia
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar"
              className="rounded-full p-1.5 transition hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div
            ref={scrollRef}
            className="scrollbar-thin flex-1 space-y-4 overflow-y-auto bg-cream px-4 py-5"
          >
            {messages.map((message) => (
              <div key={message.id}>
                <div
                  className={cn(
                    'max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                    message.role === 'USER'
                      ? 'ml-auto bg-brand-900 text-white'
                      : 'bg-white text-neutral-700 ring-1 ring-neutral-200 ring-inset',
                  )}
                >
                  <RichText text={message.content} />
                </div>

                {message.links && message.links.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {message.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-full bg-brand-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-800"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3 w-3" aria-hidden />
                      </Link>
                    ))}
                  </div>
                )}

                {message.quickReplies && message.quickReplies.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {message.quickReplies.map((reply) => (
                      <button
                        key={reply.intent + reply.label}
                        type="button"
                        disabled={pending}
                        onClick={() => void send({ intent: reply.intent, label: reply.label })}
                        className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-800 transition hover:border-brand-500 hover:bg-brand-50 disabled:opacity-50"
                      >
                        {reply.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {pending && (
              <div className="flex w-16 items-center justify-center gap-1 rounded-2xl bg-white px-4 py-3.5 ring-1 ring-neutral-200 ring-inset">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!pending) void send({ text: input });
            }}
            className="border-t border-neutral-200 bg-white p-3"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="chat-input" className="sr-only">
                Escreva a sua mensagem
              </label>
              <input
                id="chat-input"
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Escreva a sua questão…"
                maxLength={1000}
                autoComplete="off"
                className="flex-1 rounded-full border border-neutral-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none"
              />
              <button
                type="submit"
                disabled={pending || !input.trim()}
                aria-label="Enviar mensagem"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lime-accent text-brand-950 transition hover:bg-lime-accent-dark disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 px-1 text-center text-[11px] text-neutral-400">
              Assistente automático. Para um caso específico,{' '}
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-brand-700"
              >
                fale connosco por WhatsApp
              </a>
              .
            </p>
          </form>
        </div>
      )}
    </>
  );
}
