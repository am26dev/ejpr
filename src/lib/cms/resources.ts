/**
 * Configuração declarativa dos recursos editáveis no CMS.
 *
 * Cada entrada descreve os campos do formulário e as colunas da listagem. As
 * páginas do back-office e as server actions leem daqui, o que evita repetir
 * oito formulários quase idênticos e garante que listagem, formulário e
 * validação nunca ficam dessincronizados.
 *
 * Este módulo é propositadamente livre de dependências do servidor: os campos
 * são dados simples, serializáveis, para poderem ser passados a componentes de
 * cliente.
 */

import { PRODUCT_KIND, PRODUCT_KIND_LABELS, STOCK_STATUS, STOCK_STATUS_LABELS } from '@/lib/constants';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'richtext'
  | 'number'
  | 'checkbox'
  | 'select'
  | 'url'
  | 'slug'
  | 'date'
  | 'json';

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  /** Largura no formulário: 'full' ocupa a linha inteira. */
  width?: 'full' | 'half';
  options?: Array<{ value: string; label: string }>;
  rows?: number;
  /** Campo cujo valor gera o slug automaticamente ao criar. */
  slugFrom?: string;
};

export type ResourceConfig = {
  key: string;
  /** Segmento da rota em /gestao/cms/<path>. */
  path: string;
  label: string;
  labelSingular: string;
  description: string;
  icon: string;
  /** Campos apresentados na tabela de listagem. */
  columns: Array<{ name: string; label: string; type?: 'text' | 'badge' | 'boolean' | 'number' }>;
  fields: FieldConfig[];
  /** Ordenação por omissão da listagem. */
  orderBy: Array<{ field: string; direction: 'asc' | 'desc' }>;
  /** Campos pesquisáveis. */
  searchable: string[];
  /** Caminhos públicos a revalidar após uma alteração. */
  revalidate: string[];
};

const PUBLISHED_FIELD: FieldConfig = {
  name: 'published',
  label: 'Publicado no site',
  type: 'checkbox',
  width: 'half',
  hint: 'Desmarque para guardar sem tornar visível ao público.',
};

const ORDER_FIELD: FieldConfig = {
  name: 'order',
  label: 'Ordem de apresentação',
  type: 'number',
  width: 'half',
  hint: 'Números menores aparecem primeiro.',
};

export const RESOURCES: Record<string, ResourceConfig> = {
  servicos: {
    key: 'service',
    path: 'servicos',
    label: 'Serviços',
    labelSingular: 'serviço',
    description:
      'Serviços apresentados na página /servicos e nos destaques da página inicial.',
    icon: 'wrench',
    columns: [
      { name: 'title', label: 'Título' },
      { name: 'slug', label: 'Endereço' },
      { name: 'order', label: 'Ordem', type: 'number' },
      { name: 'featured', label: 'Destaque', type: 'boolean' },
      { name: 'published', label: 'Publicado', type: 'boolean' },
    ],
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true, width: 'full' },
      {
        name: 'slug',
        label: 'Endereço (slug)',
        type: 'slug',
        required: true,
        slugFrom: 'title',
        width: 'full',
        hint: 'Parte final do endereço: /servicos/o-que-escrever-aqui',
      },
      {
        name: 'excerpt',
        label: 'Resumo',
        type: 'textarea',
        required: true,
        rows: 3,
        width: 'full',
        hint: 'Uma ou duas frases. Aparece nos cartões e na listagem.',
      },
      {
        name: 'description',
        label: 'Descrição completa',
        type: 'richtext',
        required: true,
        rows: 12,
        width: 'full',
        hint: 'Um parágrafo por linha. Linhas em branco separam blocos.',
      },
      {
        name: 'icon',
        label: 'Ícone',
        type: 'select',
        width: 'half',
        options: [
          { value: 'wrench', label: 'Chave (assistência)' },
          { value: 'shield', label: 'Escudo (contratos)' },
          { value: 'refresh', label: 'Ciclo (aluguer)' },
          { value: 'printer', label: 'Impressora (venda)' },
          { value: 'package', label: 'Caixa (consumíveis)' },
          { value: 'chart', label: 'Gráfico (outsourcing)' },
          { value: 'network', label: 'Rede (instalação)' },
          { value: 'graduation', label: 'Formação' },
        ],
      },
      { name: 'imageUrl', label: 'Imagem (URL)', type: 'url', width: 'half' },
      {
        name: 'features',
        label: 'Pontos-chave',
        type: 'json',
        width: 'full',
        rows: 6,
        hint: 'Uma linha por ponto. São apresentados como lista de verificação.',
      },
      ORDER_FIELD,
      { name: 'featured', label: 'Mostrar na página inicial', type: 'checkbox', width: 'half' },
      PUBLISHED_FIELD,
    ],
    orderBy: [{ field: 'order', direction: 'asc' }],
    searchable: ['title', 'excerpt'],
    revalidate: ['/', '/servicos'],
  },

  produtos: {
    key: 'product',
    path: 'produtos',
    label: 'Produtos',
    labelSingular: 'produto',
    description: 'Catálogo apresentado na loja, nas fotocopiadoras e nos consumíveis.',
    icon: 'package',
    columns: [
      { name: 'name', label: 'Nome' },
      { name: 'sku', label: 'Referência' },
      { name: 'kind', label: 'Tipo', type: 'badge' },
      { name: 'stockStatus', label: 'Stock', type: 'badge' },
      { name: 'featured', label: 'Destaque', type: 'boolean' },
      { name: 'published', label: 'Publicado', type: 'boolean' },
    ],
    fields: [
      { name: 'name', label: 'Nome do produto', type: 'text', required: true, width: 'full' },
      {
        name: 'slug',
        label: 'Endereço (slug)',
        type: 'slug',
        required: true,
        slugFrom: 'name',
        width: 'half',
      },
      { name: 'sku', label: 'Referência (SKU)', type: 'text', width: 'half' },
      {
        name: 'kind',
        label: 'Tipo',
        type: 'select',
        required: true,
        width: 'half',
        options: PRODUCT_KIND.map((kind) => ({ value: kind, label: PRODUCT_KIND_LABELS[kind] })),
      },
      {
        name: 'condition',
        label: 'Estado',
        type: 'select',
        width: 'half',
        options: [
          { value: 'NOVO', label: 'Novo' },
          { value: 'RECONDICIONADO', label: 'Recondicionado' },
        ],
      },
      { name: 'categoryId', label: 'Categoria', type: 'select', width: 'half', options: [] },
      { name: 'brandId', label: 'Marca', type: 'select', width: 'half', options: [] },
      {
        name: 'shortDesc',
        label: 'Descrição curta',
        type: 'textarea',
        required: true,
        rows: 2,
        width: 'full',
        hint: 'Aparece nos cartões do catálogo.',
      },
      {
        name: 'description',
        label: 'Descrição completa',
        type: 'richtext',
        required: true,
        rows: 8,
        width: 'full',
      },
      {
        name: 'specs',
        label: 'Ficha técnica',
        type: 'json',
        rows: 8,
        width: 'full',
        hint: 'Uma linha por característica, no formato "Etiqueta: valor".',
      },
      { name: 'imageUrl', label: 'Imagem (URL)', type: 'url', width: 'full' },
      { name: 'price', label: 'Preço (AOA)', type: 'number', width: 'half' },
      {
        name: 'priceOnRequest',
        label: 'Preço sob consulta',
        type: 'checkbox',
        width: 'half',
        hint: 'Se marcado, o preço não é apresentado no site.',
      },
      { name: 'rentable', label: 'Disponível para aluguer', type: 'checkbox', width: 'half' },
      { name: 'rentalPrice', label: 'Mensalidade de aluguer (AOA)', type: 'number', width: 'half' },
      {
        name: 'stockStatus',
        label: 'Disponibilidade',
        type: 'select',
        width: 'half',
        options: STOCK_STATUS.map((status) => ({
          value: status,
          label: STOCK_STATUS_LABELS[status],
        })),
      },
      ORDER_FIELD,
      { name: 'featured', label: 'Destaque na página inicial', type: 'checkbox', width: 'half' },
      PUBLISHED_FIELD,
    ],
    orderBy: [{ field: 'order', direction: 'asc' }],
    searchable: ['name', 'sku', 'shortDesc'],
    revalidate: ['/', '/loja', '/fotocopiadoras', '/consumiveis', '/aluguer'],
  },

  blog: {
    key: 'post',
    path: 'blog',
    label: 'Artigos do blog',
    labelSingular: 'artigo',
    description: 'Artigos publicados em /blog.',
    icon: 'news',
    columns: [
      { name: 'title', label: 'Título' },
      { name: 'publishedAt', label: 'Data' },
      { name: 'readingMinutes', label: 'Minutos', type: 'number' },
      { name: 'published', label: 'Publicado', type: 'boolean' },
    ],
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true, width: 'full' },
      {
        name: 'slug',
        label: 'Endereço (slug)',
        type: 'slug',
        required: true,
        slugFrom: 'title',
        width: 'full',
      },
      {
        name: 'excerpt',
        label: 'Resumo',
        type: 'textarea',
        required: true,
        rows: 3,
        width: 'full',
        hint: 'Apresentado na listagem e nas partilhas em redes sociais.',
      },
      {
        name: 'content',
        label: 'Conteúdo',
        type: 'richtext',
        required: true,
        rows: 20,
        width: 'full',
        hint: 'Use "## " no início da linha para um subtítulo e ** ** para negrito.',
      },
      { name: 'coverUrl', label: 'Imagem de capa (URL)', type: 'url', width: 'full' },
      {
        name: 'tags',
        label: 'Etiquetas',
        type: 'text',
        width: 'half',
        placeholder: 'manutenção, custos, gestão',
        hint: 'Separadas por vírgulas.',
      },
      { name: 'readingMinutes', label: 'Minutos de leitura', type: 'number', width: 'half' },
      { name: 'publishedAt', label: 'Data de publicação', type: 'date', width: 'half' },
      PUBLISHED_FIELD,
    ],
    orderBy: [{ field: 'publishedAt', direction: 'desc' }],
    searchable: ['title', 'excerpt'],
    revalidate: ['/', '/blog'],
  },

  faq: {
    key: 'faq',
    path: 'faq',
    label: 'Perguntas frequentes',
    labelSingular: 'pergunta',
    description: 'Perguntas apresentadas em /faq, na página inicial e no centro de suporte.',
    icon: 'help',
    columns: [
      { name: 'question', label: 'Pergunta' },
      { name: 'category', label: 'Categoria', type: 'badge' },
      { name: 'order', label: 'Ordem', type: 'number' },
      { name: 'published', label: 'Publicado', type: 'boolean' },
    ],
    fields: [
      { name: 'question', label: 'Pergunta', type: 'text', required: true, width: 'full' },
      {
        name: 'answer',
        label: 'Resposta',
        type: 'richtext',
        required: true,
        rows: 8,
        width: 'full',
      },
      {
        name: 'category',
        label: 'Categoria',
        type: 'text',
        width: 'half',
        placeholder: 'Assistência técnica',
        hint: 'Agrupa as perguntas na página /faq.',
      },
      ORDER_FIELD,
      PUBLISHED_FIELD,
    ],
    orderBy: [{ field: 'order', direction: 'asc' }],
    searchable: ['question', 'answer'],
    revalidate: ['/', '/faq', '/suporte'],
  },

  testemunhos: {
    key: 'testimonial',
    path: 'testemunhos',
    label: 'Testemunhos',
    labelSingular: 'testemunho',
    description: 'Testemunhos de clientes apresentados na página inicial e no "Sobre nós".',
    icon: 'quote',
    columns: [
      { name: 'name', label: 'Nome' },
      { name: 'company', label: 'Organização' },
      { name: 'rating', label: 'Avaliação', type: 'number' },
      { name: 'published', label: 'Publicado', type: 'boolean' },
    ],
    fields: [
      { name: 'name', label: 'Nome', type: 'text', required: true, width: 'half' },
      { name: 'company', label: 'Organização', type: 'text', width: 'half' },
      { name: 'role', label: 'Cargo', type: 'text', width: 'half' },
      {
        name: 'rating',
        label: 'Avaliação (1 a 5)',
        type: 'number',
        width: 'half',
      },
      {
        name: 'quote',
        label: 'Testemunho',
        type: 'textarea',
        required: true,
        rows: 5,
        width: 'full',
      },
      { name: 'avatarUrl', label: 'Fotografia (URL)', type: 'url', width: 'full' },
      ORDER_FIELD,
      PUBLISHED_FIELD,
    ],
    orderBy: [{ field: 'order', direction: 'asc' }],
    searchable: ['name', 'company', 'quote'],
    revalidate: ['/', '/sobre-nos'],
  },

  equipa: {
    key: 'teamMember',
    path: 'equipa',
    label: 'Equipa',
    labelSingular: 'membro',
    description: 'Membros da equipa apresentados na página "Sobre nós".',
    icon: 'users',
    columns: [
      { name: 'name', label: 'Nome' },
      { name: 'role', label: 'Função' },
      { name: 'order', label: 'Ordem', type: 'number' },
      { name: 'published', label: 'Publicado', type: 'boolean' },
    ],
    fields: [
      { name: 'name', label: 'Nome', type: 'text', required: true, width: 'half' },
      { name: 'role', label: 'Função', type: 'text', required: true, width: 'half' },
      { name: 'bio', label: 'Descrição', type: 'textarea', rows: 4, width: 'full' },
      { name: 'photoUrl', label: 'Fotografia (URL)', type: 'url', width: 'full' },
      { name: 'email', label: 'E-mail', type: 'text', width: 'half' },
      { name: 'linkedin', label: 'LinkedIn (URL)', type: 'url', width: 'half' },
      ORDER_FIELD,
      PUBLISHED_FIELD,
    ],
    orderBy: [{ field: 'order', direction: 'asc' }],
    searchable: ['name', 'role'],
    revalidate: ['/sobre-nos'],
  },

  assistente: {
    key: 'kbEntry',
    path: 'assistente',
    label: 'Assistente virtual',
    labelSingular: 'resposta',
    description:
      'Base de conhecimento do chatbot. Cada entrada define as expressões que a activam e a resposta dada.',
    icon: 'bot',
    columns: [
      { name: 'title', label: 'Título' },
      { name: 'intent', label: 'Intenção' },
      { name: 'category', label: 'Categoria', type: 'badge' },
      { name: 'priority', label: 'Prioridade', type: 'number' },
      { name: 'published', label: 'Activa', type: 'boolean' },
    ],
    fields: [
      { name: 'title', label: 'Título', type: 'text', required: true, width: 'half' },
      {
        name: 'intent',
        label: 'Identificador da intenção',
        type: 'slug',
        required: true,
        slugFrom: 'title',
        width: 'half',
        hint: 'Único. Usado nas respostas rápidas para encadear conversas.',
      },
      {
        name: 'patterns',
        label: 'Palavras e expressões que activam',
        type: 'textarea',
        required: true,
        rows: 4,
        width: 'full',
        hint: 'Separadas por vírgulas. Expressões de várias palavras têm mais peso do que palavras isoladas.',
      },
      {
        name: 'answer',
        label: 'Resposta',
        type: 'richtext',
        required: true,
        rows: 10,
        width: 'full',
        hint: 'Use ** ** para negrito e • no início da linha para listas.',
      },
      {
        name: 'quickReplies',
        label: 'Respostas rápidas sugeridas',
        type: 'json',
        rows: 5,
        width: 'full',
        hint: 'Uma por linha, no formato "Texto do botão: intencao_destino".',
      },
      { name: 'category', label: 'Categoria', type: 'text', width: 'half' },
      {
        name: 'priority',
        label: 'Prioridade',
        type: 'number',
        width: 'half',
        hint: 'Critério de desempate quando várias entradas correspondem.',
      },
      { name: 'published', label: 'Activa', type: 'checkbox', width: 'half' },
    ],
    orderBy: [{ field: 'priority', direction: 'desc' }],
    searchable: ['title', 'intent', 'patterns'],
    revalidate: [],
  },
};

export function getResource(path: string): ResourceConfig | null {
  return RESOURCES[path] ?? null;
}
