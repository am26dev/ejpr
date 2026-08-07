/**
 * Constantes de domínio.
 *
 * O esquema Prisma usa `String` em vez de `enum` para manter compatibilidade com
 * SQLite (ver nota em prisma/schema.prisma). Estas listas são a fonte de verdade
 * usada na validação (zod), nos formulários e na apresentação.
 */

export const ROLES = ['ADMIN', 'GESTOR', 'TECNICO', 'CLIENTE'] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrador',
  GESTOR: 'Gestor',
  TECNICO: 'Técnico',
  CLIENTE: 'Cliente',
};

/** Perfis com acesso ao back-office (/gestao). */
export const STAFF_ROLES: Role[] = ['ADMIN', 'GESTOR', 'TECNICO'];
/** Perfis com permissão de escrita no CMS e na gestão de utilizadores. */
export const MANAGER_ROLES: Role[] = ['ADMIN', 'GESTOR'];

export const TICKET_STATUS = [
  'ABERTO',
  'ATRIBUIDO',
  'EM_ANALISE',
  'AGUARDA_PECA',
  'AGUARDA_CLIENTE',
  'EM_REPARACAO',
  'RESOLVIDO',
  'FECHADO',
  'CANCELADO',
] as const;
export type TicketStatus = (typeof TICKET_STATUS)[number];

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  ABERTO: 'Aberto',
  ATRIBUIDO: 'Atribuído',
  EM_ANALISE: 'Em análise',
  AGUARDA_PECA: 'Aguarda peça',
  AGUARDA_CLIENTE: 'Aguarda cliente',
  EM_REPARACAO: 'Em reparação',
  RESOLVIDO: 'Resolvido',
  FECHADO: 'Fechado',
  CANCELADO: 'Cancelado',
};

/** Classes Tailwind para o badge de cada estado. */
export const TICKET_STATUS_STYLES: Record<TicketStatus, string> = {
  ABERTO: 'bg-sky-100 text-sky-800 ring-sky-600/20',
  ATRIBUIDO: 'bg-indigo-100 text-indigo-800 ring-indigo-600/20',
  EM_ANALISE: 'bg-violet-100 text-violet-800 ring-violet-600/20',
  AGUARDA_PECA: 'bg-amber-100 text-amber-900 ring-amber-600/20',
  AGUARDA_CLIENTE: 'bg-orange-100 text-orange-900 ring-orange-600/20',
  EM_REPARACAO: 'bg-cyan-100 text-cyan-900 ring-cyan-600/20',
  RESOLVIDO: 'bg-lime-100 text-lime-900 ring-lime-600/20',
  FECHADO: 'bg-neutral-200 text-neutral-700 ring-neutral-500/20',
  CANCELADO: 'bg-rose-100 text-rose-800 ring-rose-600/20',
};

/** Estados que contam como "em curso" para efeitos de SLA e de painéis. */
export const OPEN_TICKET_STATUS: TicketStatus[] = [
  'ABERTO',
  'ATRIBUIDO',
  'EM_ANALISE',
  'AGUARDA_PECA',
  'AGUARDA_CLIENTE',
  'EM_REPARACAO',
];

export const CLOSED_TICKET_STATUS: TicketStatus[] = ['RESOLVIDO', 'FECHADO', 'CANCELADO'];

export const TICKET_PRIORITY = ['BAIXA', 'NORMAL', 'ALTA', 'CRITICA'] as const;
export type TicketPriority = (typeof TICKET_PRIORITY)[number];

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  BAIXA: 'Baixa',
  NORMAL: 'Normal',
  ALTA: 'Alta',
  CRITICA: 'Crítica',
};

export const TICKET_PRIORITY_STYLES: Record<TicketPriority, string> = {
  BAIXA: 'bg-neutral-100 text-neutral-700 ring-neutral-500/20',
  NORMAL: 'bg-sky-100 text-sky-800 ring-sky-600/20',
  ALTA: 'bg-amber-100 text-amber-900 ring-amber-600/20',
  CRITICA: 'bg-rose-100 text-rose-800 ring-rose-600/20',
};

/** Prazo de primeira resposta / resolução alvo, em horas, por prioridade. */
export const SLA_HOURS: Record<TicketPriority, number> = {
  BAIXA: 72,
  NORMAL: 48,
  ALTA: 24,
  CRITICA: 4,
};

export const TICKET_CATEGORY = [
  'AVARIA',
  'MANUTENCAO',
  'INSTALACAO',
  'CONSUMIVEIS',
  'ALUGUER',
  'FORMACAO',
  'OUTRO',
] as const;
export type TicketCategory = (typeof TICKET_CATEGORY)[number];

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  AVARIA: 'Avaria / equipamento parado',
  MANUTENCAO: 'Manutenção preventiva',
  INSTALACAO: 'Instalação e configuração',
  CONSUMIVEIS: 'Consumíveis (toner, tinteiro, peças)',
  ALUGUER: 'Contrato de aluguer',
  FORMACAO: 'Formação de utilizadores',
  OUTRO: 'Outro assunto',
};

export const TICKET_CHANNEL = ['PORTAL', 'TELEFONE', 'EMAIL', 'WHATSAPP', 'LOJA', 'CHATBOT'] as const;
export type TicketChannel = (typeof TICKET_CHANNEL)[number];

export const TICKET_CHANNEL_LABELS: Record<TicketChannel, string> = {
  PORTAL: 'Portal do cliente',
  TELEFONE: 'Telefone',
  EMAIL: 'E-mail',
  WHATSAPP: 'WhatsApp',
  LOJA: 'Loja física',
  CHATBOT: 'Assistente virtual',
};

export const EQUIPMENT_TYPE = [
  'FOTOCOPIADORA',
  'IMPRESSORA',
  'MULTIFUNCOES',
  'PLOTTER',
  'SCANNER',
  'DESTRUIDORA',
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPE)[number];

export const EQUIPMENT_TYPE_LABELS: Record<EquipmentType, string> = {
  FOTOCOPIADORA: 'Fotocopiadora',
  IMPRESSORA: 'Impressora',
  MULTIFUNCOES: 'Multifunções',
  PLOTTER: 'Plotter',
  SCANNER: 'Scanner',
  DESTRUIDORA: 'Destruidora de papel',
};

export const EQUIPMENT_STATUS = ['OPERACIONAL', 'AVARIADO', 'EM_REPARACAO', 'INACTIVO'] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUS)[number];

export const EQUIPMENT_STATUS_LABELS: Record<EquipmentStatus, string> = {
  OPERACIONAL: 'Operacional',
  AVARIADO: 'Avariado',
  EM_REPARACAO: 'Em reparação',
  INACTIVO: 'Inactivo',
};

export const EQUIPMENT_STATUS_STYLES: Record<EquipmentStatus, string> = {
  OPERACIONAL: 'bg-lime-100 text-lime-900 ring-lime-600/20',
  AVARIADO: 'bg-rose-100 text-rose-800 ring-rose-600/20',
  EM_REPARACAO: 'bg-amber-100 text-amber-900 ring-amber-600/20',
  INACTIVO: 'bg-neutral-200 text-neutral-700 ring-neutral-500/20',
};

export const CONTRACT_TYPE = ['VENDA', 'ALUGUER', 'MANUTENCAO', 'GARANTIA'] as const;
export type ContractType = (typeof CONTRACT_TYPE)[number];

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  VENDA: 'Equipamento próprio (venda)',
  ALUGUER: 'Aluguer / renting',
  MANUTENCAO: 'Contrato de manutenção',
  GARANTIA: 'Em garantia',
};

export const CLIENT_TYPE = ['PARTICULAR', 'EMPRESA', 'INSTITUICAO'] as const;
export type ClientType = (typeof CLIENT_TYPE)[number];

export const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
  PARTICULAR: 'Particular',
  EMPRESA: 'Empresa',
  INSTITUICAO: 'Instituição pública',
};

export const PRODUCT_KIND = ['EQUIPAMENTO', 'CONSUMIVEL', 'ACESSORIO'] as const;
export type ProductKind = (typeof PRODUCT_KIND)[number];

export const PRODUCT_KIND_LABELS: Record<ProductKind, string> = {
  EQUIPAMENTO: 'Equipamento',
  CONSUMIVEL: 'Consumível',
  ACESSORIO: 'Acessório',
};

export const STOCK_STATUS = ['DISPONIVEL', 'SOB_ENCOMENDA', 'ESGOTADO'] as const;
export type StockStatus = (typeof STOCK_STATUS)[number];

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  DISPONIVEL: 'Disponível em stock',
  SOB_ENCOMENDA: 'Sob encomenda',
  ESGOTADO: 'Esgotado',
};

export const MESSAGE_TYPE = ['CONTACTO', 'ORCAMENTO', 'ALUGUER', 'ASSISTENCIA', 'NEWSLETTER'] as const;
export type MessageType = (typeof MESSAGE_TYPE)[number];

export const MESSAGE_TYPE_LABELS: Record<MessageType, string> = {
  CONTACTO: 'Contacto geral',
  ORCAMENTO: 'Pedido de orçamento',
  ALUGUER: 'Pedido de aluguer',
  ASSISTENCIA: 'Pedido de assistência',
  NEWSLETTER: 'Newsletter',
};

export const MESSAGE_STATUS = ['NOVO', 'EM_CURSO', 'CONVERTIDO', 'FECHADO'] as const;
export type MessageStatus = (typeof MESSAGE_STATUS)[number];

export const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  NOVO: 'Novo',
  EM_CURSO: 'Em curso',
  CONVERTIDO: 'Convertido',
  FECHADO: 'Fechado',
};
