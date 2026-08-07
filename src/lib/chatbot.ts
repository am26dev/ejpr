import 'server-only';

import { prisma } from './prisma';
import { normalize, parseJson, parseList } from './utils';

export type QuickReply = { label: string; intent: string };

export type BotReply = {
  answer: string;
  intent: string;
  quickReplies: QuickReply[];
  /** Sugestões de navegação apresentadas como ligações no widget. */
  links: Array<{ label: string; href: string }>;
  /** `true` quando não houve correspondência e se propõe falar com a equipa. */
  fallback: boolean;
};

/**
 * Intenções que não têm resposta na base de conhecimento e servem apenas para
 * encaminhar o visitante para uma página do site.
 */
const LINK_INTENTS: Record<string, { label: string; href: string }> = {
  link_orcamento: { label: 'Abrir formulário de orçamento', href: '/orcamento' },
  link_suporte: { label: 'Abrir centro de suporte', href: '/suporte' },
  link_fotocopiadoras: { label: 'Ver fotocopiadoras', href: '/fotocopiadoras' },
  link_consumiveis: { label: 'Ver consumíveis', href: '/consumiveis' },
};

/** Ligações acrescentadas à resposta consoante a intenção reconhecida. */
const INTENT_LINKS: Record<string, Array<{ label: string; href: string }>> = {
  avaria: [
    { label: 'Abrir pedido de assistência', href: '/suporte' },
    { label: 'Entrar no portal', href: '/entrar' },
  ],
  abrir_ticket: [
    { label: 'Portal do cliente', href: '/portal/tickets/novo' },
    { label: 'Formulário público', href: '/suporte' },
  ],
  estado_ticket: [{ label: 'Consultar os meus pedidos', href: '/portal/tickets' }],
  consumiveis: [{ label: 'Catálogo de consumíveis', href: '/consumiveis' }],
  aluguer: [
    { label: 'Página de aluguer', href: '/aluguer' },
    { label: 'Simular orçamento', href: '/orcamento' },
  ],
  contrato_manutencao: [{ label: 'Contratos de manutenção', href: '/servicos/contratos-de-manutencao' }],
  orcamento: [{ label: 'Pedir orçamento', href: '/orcamento' }],
  catalogo: [{ label: 'Ver a loja', href: '/loja' }],
  marcas: [{ label: 'Ver a loja', href: '/loja' }],
  localizacao: [{ label: 'Página de contacto', href: '/contacto' }],
  contacto_humano: [{ label: 'Página de contacto', href: '/contacto' }],
  portal: [{ label: 'Entrar no portal', href: '/entrar' }],
  qualidade_impressao: [{ label: 'Abrir pedido com fotografia', href: '/suporte' }],
  encravamento: [{ label: 'Pedir intervenção', href: '/suporte' }],
};

/** Palavras vazias ignoradas na pontuação para não gerar correspondências falsas. */
const STOP_WORDS = new Set([
  'a', 'o', 'as', 'os', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos',
  'nas', 'por', 'para', 'com', 'sem', 'que', 'se', 'e', 'ou', 'ao', 'aos', 'meu', 'minha',
  'seu', 'sua', 'eu', 'me', 'te', 'nos', 'ja', 'mais', 'muito', 'esta', 'este', 'isso',
]);

/**
 * Sufixos removidos pelo radicalizador. Ordenados do mais longo para o mais
 * curto para que "encravamento" perca "mento" antes de perder "o".
 */
const SUFFIXES = [
  'mentos',
  'mente',
  'mento',
  'ando',
  'endo',
  'indo',
  'ados',
  'adas',
  'ado',
  'ada',
  'coes',
  'cao',
  'ar',
  'er',
  'ir',
  'ou',
  'am',
  'em',
  'as',
  'os',
  'es',
  's',
  'a',
  'o',
  'e',
];

/**
 * Radicalizador leve para português.
 *
 * Sem ele, "encravar" (o que o cliente escreve) não corresponde a "encrava" (o
 * que está na base de conhecimento), e uma palavra genérica como "papel" ganha
 * a uma palavra específica como "encravar" — foi exactamente o que acontecia.
 * Duas passagens bastam para casos como "encravamento" → "encrava" → "encrav".
 */
function stem(word: string): string {
  let current = word;
  for (let pass = 0; pass < 2; pass += 1) {
    const suffix = SUFFIXES.find(
      (candidate) => current.endsWith(candidate) && current.length - candidate.length >= 4,
    );
    if (!suffix) break;
    current = current.slice(0, -suffix.length);
  }
  return current;
}

/**
 * Correspondência de intenção por pontuação de palavras-chave.
 *
 * Uma expressão de várias palavras presente na mensagem vale bastante mais do
 * que uma palavra isolada — é o que distingue "papel encravado" (encravamento)
 * de uma menção solta a "papel" (consumíveis). Palavras isoladas são comparadas
 * pelo radical, para tolerar plurais e conjugações. A prioridade da entrada
 * serve de critério de desempate.
 */
export async function matchIntent(message: string): Promise<BotReply> {
  const text = normalize(message.trim());
  const words = text
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));

  const wordSet = new Set(words);
  const stemSet = new Set(words.map(stem));

  const entries = await prisma.kbEntry.findMany({ where: { published: true } });

  let best: { entry: (typeof entries)[number]; score: number } | null = null;

  for (const entry of entries) {
    let score = 0;

    for (const pattern of parseList(entry.patterns)) {
      const needle = normalize(pattern);
      if (!needle) continue;

      if (needle.includes(' ')) {
        // Expressão composta: exige presença literal, mas vale bastante mais.
        if (text.includes(needle)) score += 6;
      } else if (wordSet.has(needle) || stemSet.has(stem(needle))) {
        score += 3;
      } else if (needle.length > 4 && text.includes(needle)) {
        // Correspondência parcial dentro de outra palavra, com peso reduzido.
        score += 1;
      }
    }

    if (score === 0) continue;
    const weighted = score + entry.priority / 100;
    if (!best || weighted > best.score) best = { entry, score: weighted };
  }

  if (!best) {
    return {
      intent: 'fallback',
      answer:
        'Ainda não consigo responder a essa questão com segurança — e prefiro não adivinhar.\n\nA nossa equipa responde de segunda a sexta das 08h00 às 17h30 e ao sábado das 08h30 às 13h00, pelo telefone +244 933 638 799 ou por e-mail para info@ejpr-ao.com.\n\nSe preferir, registe o seu pedido e nós entramos em contacto.',
      quickReplies: [
        { label: 'Falar com a equipa', intent: 'contacto_humano' },
        { label: 'Abrir pedido de assistência', intent: 'abrir_ticket' },
        { label: 'Pedir orçamento', intent: 'orcamento' },
      ],
      links: [
        { label: 'Página de contacto', href: '/contacto' },
        { label: 'Centro de suporte', href: '/suporte' },
      ],
      fallback: true,
    };
  }

  return {
    intent: best.entry.intent,
    answer: best.entry.answer,
    quickReplies: parseJson<QuickReply[]>(best.entry.quickReplies, []),
    links: INTENT_LINKS[best.entry.intent] ?? [],
    fallback: false,
  };
}

/** Resposta a uma resposta rápida, identificada directamente pela intenção. */
export async function replyByIntent(intent: string): Promise<BotReply> {
  const link = LINK_INTENTS[intent];
  if (link) {
    return {
      intent,
      answer: `Com certeza — siga esta ligação:`,
      quickReplies: [
        { label: 'Tenho outra questão', intent: 'saudacao' },
        { label: 'Falar com a equipa', intent: 'contacto_humano' },
      ],
      links: [link],
      fallback: false,
    };
  }

  const entry = await prisma.kbEntry.findUnique({ where: { intent } });
  if (!entry || !entry.published) return matchIntent(intent);

  return {
    intent: entry.intent,
    answer: entry.answer,
    quickReplies: parseJson<QuickReply[]>(entry.quickReplies, []),
    links: INTENT_LINKS[entry.intent] ?? [],
    fallback: false,
  };
}

/** Mensagem de abertura, configurável em /gestao/definicoes. */
export async function chatGreeting(): Promise<{ greeting: string; quickReplies: QuickReply[] }> {
  const [setting, saudacao] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: 'chatbot.greeting' } }),
    prisma.kbEntry.findUnique({ where: { intent: 'saudacao' } }),
  ]);

  return {
    greeting:
      setting?.value ??
      'Olá! Sou o assistente virtual da EJPR. Em que posso ajudar?',
    quickReplies: parseJson<QuickReply[]>(saudacao?.quickReplies, [
      { label: 'A minha máquina avariou', intent: 'avaria' },
      { label: 'Preciso de toner', intent: 'consumiveis' },
      { label: 'Quero alugar', intent: 'aluguer' },
      { label: 'Falar com a equipa', intent: 'contacto_humano' },
    ]),
  };
}
