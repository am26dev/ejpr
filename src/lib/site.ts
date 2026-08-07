/**
 * Dados institucionais da EJPR usados em todo o site.
 *
 * Os valores que a equipa altera com frequência (telefones, horários, redes)
 * também existem em `SiteSetting` e podem ser editados no CMS
 * (/gestao/definicoes). Estes são os valores por omissão e o fallback quando a
 * base de dados ainda não foi inicializada.
 */

export const siteConfig = {
  name: 'EJPR',
  legalName: 'EJPR — Especialistas em Fotocopiadoras e Impressoras',
  tagline: 'Especialistas em Fotocopiadoras e Impressoras',
  description:
    'Venda, aluguer, manutenção e reparação de fotocopiadoras e impressoras em Angola. Assistência técnica especializada, consumíveis originais e contratos de outsourcing de impressão.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ejpr-ao.com',
  locale: 'pt-AO',

  contact: {
    email: 'info@ejpr-ao.com',
    supportEmail: 'suporte.tecnico@ejpr-ao.com',
    phones: ['+244 933 638 799', '+244 912 313 433', '+244 921 439 063'],
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? '244933638799',
    address: 'Av. Fidel de Castro, Via Expressa, Paragem da Mutamba',
    city: 'Luanda',
    country: 'Angola',
  },

  hours: [
    { days: 'Segunda a Sexta', time: '08h00 — 17h30' },
    { days: 'Sábado', time: '08h30 — 13h00' },
    { days: 'Domingo e feriados', time: 'Encerrado (apoio de urgência por contrato)' },
  ],

  social: {
    facebook: 'https://www.facebook.com/ejprfotocopiadoras/',
    instagram: 'https://www.instagram.com/ejprfotocopiadoras/',
    linkedin: 'https://www.linkedin.com/company/ejpr/',
  },

  /** Indicadores apresentados na página inicial e no "Sobre nós". */
  stats: [
    { value: '15+', label: 'Anos ao serviço do mercado angolano' },
    { value: '1200+', label: 'Equipamentos assistidos' },
    { value: '48h', label: 'Prazo médio de resolução' },
    { value: '18', label: 'Províncias cobertas' },
  ],
} as const;

export const WHATSAPP_LINK = `https://wa.me/${siteConfig.contact.whatsapp}`;

/** Estrutura da navegação principal do site público. */
export const mainNav: Array<{
  label: string;
  href: string;
  children?: Array<{ label: string; href: string; description?: string }>;
}> = [
  { label: 'Início', href: '/' },
  { label: 'Sobre nós', href: '/sobre-nos' },
  {
    label: 'Serviços',
    href: '/servicos',
    children: [
      {
        label: 'Assistência técnica',
        href: '/servicos/assistencia-tecnica',
        description: 'Reparação de fotocopiadoras e impressoras no local ou em oficina.',
      },
      {
        label: 'Contratos de manutenção',
        href: '/servicos/contratos-de-manutencao',
        description: 'Manutenção preventiva com SLA e custo por página.',
      },
      {
        label: 'Aluguer de equipamentos',
        href: '/aluguer',
        description: 'Renting mensal com consumíveis e assistência incluídos.',
      },
      {
        label: 'Outsourcing de impressão',
        href: '/servicos/outsourcing-de-impressao',
        description: 'Gestão integral do parque de impressão da sua organização.',
      },
    ],
  },
  {
    label: 'Produtos',
    href: '/loja',
    children: [
      { label: 'Fotocopiadoras', href: '/fotocopiadoras', description: 'Multifunções A3 e A4, mono e cor.' },
      { label: 'Impressoras', href: '/loja?tipo=EQUIPAMENTO', description: 'Laser, jacto de tinta e matriciais.' },
      { label: 'Consumíveis', href: '/consumiveis', description: 'Toners, tinteiros, tambores e peças.' },
      { label: 'Loja completa', href: '/loja', description: 'Todo o catálogo com pesquisa e filtros.' },
    ],
  },
  { label: 'Suporte', href: '/suporte' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contacto', href: '/contacto' },
];

/** Ligações do rodapé, agrupadas por coluna. */
export const footerNav = [
  {
    title: 'Serviços',
    links: [
      { label: 'Assistência técnica', href: '/servicos/assistencia-tecnica' },
      { label: 'Contratos de manutenção', href: '/servicos/contratos-de-manutencao' },
      { label: 'Aluguer de equipamentos', href: '/aluguer' },
      { label: 'Outsourcing de impressão', href: '/servicos/outsourcing-de-impressao' },
      { label: 'Todos os serviços', href: '/servicos' },
    ],
  },
  {
    title: 'Produtos',
    links: [
      { label: 'Fotocopiadoras', href: '/fotocopiadoras' },
      { label: 'Consumíveis', href: '/consumiveis' },
      { label: 'Loja', href: '/loja' },
      { label: 'Pedir orçamento', href: '/orcamento' },
    ],
  },
  {
    title: 'Apoio ao cliente',
    links: [
      { label: 'Centro de suporte', href: '/suporte' },
      { label: 'Abrir pedido de assistência', href: '/portal/tickets/novo' },
      { label: 'Portal do cliente', href: '/portal' },
      { label: 'Perguntas frequentes', href: '/faq' },
    ],
  },
  {
    title: 'Empresa',
    links: [
      { label: 'Sobre nós', href: '/sobre-nos' },
      { label: 'Blog', href: '/blog' },
      { label: 'Contacto', href: '/contacto' },
      { label: 'Política de privacidade', href: '/privacidade' },
      { label: 'Termos e condições', href: '/termos' },
    ],
  },
];
