/**
 * Povoamento inicial da base de dados.
 *
 * Cria a estrutura de conteúdos do site (serviços, catálogo, blog, FAQ, base de
 * conhecimento do assistente virtual) e um conjunto de dados de demonstração
 * para o portal do cliente e para o back-office (clientes, equipamentos, tickets).
 *
 * É idempotente: usa `upsert` em tudo o que tem chave natural, pelo que pode ser
 * executado repetidamente sem duplicar registos nem repor senhas já alteradas.
 */

import { randomBytes } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

/** Senha das contas de demonstração. Documentada no README — alterar em produção. */
const DEMO_PASSWORD = 'Ejpr@2026';

/**
 * Imagens de apresentação incluídas no repositório (public/imagens).
 *
 * São ilustrações da marca, não fotografias: o site fica completo e sem
 * dependências externas desde o primeiro arranque. Devem ser substituídas por
 * fotografias reais da EJPR através do CMS — o campo de imagem de cada serviço,
 * produto e artigo aceita qualquer URL.
 */
const IMG = {
  heroTeam: '/imagens/equipa.svg',
  officeTeam: '/imagens/reuniao.svg',
  technician: '/imagens/tecnico.svg',
  copier: '/imagens/fotocopiadora.svg',
  printer: '/imagens/impressora.svg',
  toner: '/imagens/toner.svg',
  meeting: '/imagens/reuniao.svg',
  workshop: '/imagens/oficina.svg',
  paper: '/imagens/papel.svg',
  server: '/imagens/outsourcing.svg',
};

async function seedSettings() {
  const settings: Array<{ key: string; value: string; group: string; label: string }> = [
    { key: 'site.name', value: 'EJPR', group: 'geral', label: 'Nome do site' },
    {
      key: 'site.tagline',
      value: 'Especialistas em Fotocopiadoras e Impressoras',
      group: 'geral',
      label: 'Assinatura',
    },
    {
      key: 'site.description',
      value:
        'Venda, aluguer, manutenção e reparação de fotocopiadoras e impressoras em Angola. Assistência técnica especializada e consumíveis originais.',
      group: 'geral',
      label: 'Descrição (SEO)',
    },
    { key: 'contact.email', value: 'info@ejpr-ao.com', group: 'contactos', label: 'E-mail geral' },
    {
      key: 'contact.supportEmail',
      value: 'suporte.tecnico@ejpr-ao.com',
      group: 'contactos',
      label: 'E-mail de suporte',
    },
    {
      key: 'contact.phone',
      value: '+244 933 638 799',
      group: 'contactos',
      label: 'Telefone principal',
    },
    {
      key: 'contact.phoneAlt',
      value: '+244 912 313 433 | +244 921 439 063',
      group: 'contactos',
      label: 'Telefones alternativos',
    },
    { key: 'contact.whatsapp', value: '244933638799', group: 'contactos', label: 'WhatsApp' },
    {
      key: 'contact.address',
      value: 'Av. Fidel de Castro, Via Expressa, Paragem da Mutamba',
      group: 'contactos',
      label: 'Morada',
    },
    { key: 'contact.city', value: 'Luanda, Angola', group: 'contactos', label: 'Localidade' },
    {
      key: 'hours.weekdays',
      value: '08h00 — 17h30',
      group: 'horario',
      label: 'Segunda a sexta',
    },
    { key: 'hours.saturday', value: '08h30 — 13h00', group: 'horario', label: 'Sábado' },
    {
      key: 'social.facebook',
      value: 'https://www.facebook.com/ejprfotocopiadoras/',
      group: 'redes',
      label: 'Facebook',
    },
    {
      key: 'social.instagram',
      value: 'https://www.instagram.com/ejprfotocopiadoras/',
      group: 'redes',
      label: 'Instagram',
    },
    {
      key: 'social.linkedin',
      value: 'https://www.linkedin.com/company/ejpr/',
      group: 'redes',
      label: 'LinkedIn',
    },
    {
      key: 'home.heroTitle',
      value: 'Manutenção e soluções de impressão para empresas em Angola',
      group: 'inicio',
      label: 'Título do destaque',
    },
    {
      key: 'home.heroSubtitle',
      value:
        'Vendemos, alugamos e mantemos fotocopiadoras e impressoras. Equipa técnica certificada, peças originais e resposta no local em toda a Luanda.',
      group: 'inicio',
      label: 'Subtítulo do destaque',
    },
    {
      key: 'chatbot.greeting',
      value:
        'Olá! Sou o assistente virtual da EJPR. Posso ajudar com avarias, consumíveis, aluguer e orçamentos. Em que posso ser útil?',
      group: 'chatbot',
      label: 'Mensagem de boas-vindas',
    },
    { key: 'chatbot.enabled', value: 'true', group: 'chatbot', label: 'Assistente activo' },
  ];

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { label: setting.label, group: setting.group },
      create: setting,
    });
  }
  return settings.length;
}

async function seedServices() {
  const services = [
    {
      slug: 'assistencia-tecnica',
      title: 'Assistência técnica e reparação',
      excerpt:
        'Diagnóstico e reparação de fotocopiadoras e impressoras de todas as marcas, no local ou na nossa oficina.',
      description:
        'A nossa equipa técnica intervém em avarias mecânicas, electrónicas e de software em equipamentos de impressão de todas as marcas. Cada pedido gera um ticket com prazo de resposta acordado, técnico atribuído e histórico completo da intervenção, acessível a qualquer momento no portal do cliente.\n\nTrabalhamos com peças originais e mantemos stock permanente dos componentes de desgaste mais críticos — fusores, rolos de alimentação, unidades de imagem e placas de formatação — o que reduz drasticamente o tempo de imobilização do equipamento.',
      icon: 'wrench',
      imageUrl: IMG.technician,
      features: JSON.stringify([
        'Intervenção no local em Luanda em até 24 horas úteis',
        'Oficina própria para reparações complexas',
        'Peças originais e componentes de desgaste em stock',
        'Relatório técnico detalhado em cada intervenção',
        'Equipamento de substituição durante reparações longas',
      ]),
      order: 1,
      featured: true,
    },
    {
      slug: 'contratos-de-manutencao',
      title: 'Contratos de manutenção',
      excerpt:
        'Manutenção preventiva programada com SLA garantido e custo previsível por página impressa.',
      description:
        'Um contrato de manutenção transforma um custo imprevisível numa despesa mensal fixa. Definimos com a sua organização um plano de visitas preventivas, um nível de serviço (SLA) adequado à criticidade dos equipamentos e um custo por página que inclui consumíveis, peças e mão-de-obra.\n\nOs contratos são oferecidos em três níveis — Básico, Padrão e Premium — que se distinguem pelo tempo de resposta garantido, pela frequência das visitas preventivas e pela cobertura de peças.',
      icon: 'shield',
      imageUrl: IMG.workshop,
      features: JSON.stringify([
        'SLA de 4h, 24h ou 48h consoante o nível contratado',
        'Visitas preventivas programadas',
        'Consumíveis e peças incluídos no custo por página',
        'Relatórios mensais de utilização e custos',
        'Gestor de conta dedicado',
      ]),
      order: 2,
      featured: true,
    },
    {
      slug: 'aluguer-de-equipamentos',
      title: 'Aluguer de fotocopiadoras e impressoras',
      excerpt:
        'Renting mensal sem investimento inicial, com assistência, consumíveis e substituição incluídos.',
      description:
        'O aluguer permite equipar o escritório com máquinas profissionais sem imobilizar capital. A mensalidade cobre o equipamento, a instalação, a formação dos utilizadores, a assistência técnica, os consumíveis e a substituição imediata em caso de avaria prolongada.\n\nÉ a solução indicada para escritórios em crescimento, obras e projectos temporários, delegações provinciais e organizações que preferem tratar a impressão como serviço e não como activo.',
      icon: 'refresh',
      imageUrl: IMG.copier,
      features: JSON.stringify([
        'Sem investimento inicial em equipamento',
        'Instalação, configuração de rede e formação incluídas',
        'Consumíveis e assistência incluídos na mensalidade',
        'Substituição do equipamento em caso de avaria prolongada',
        'Contratos de 12, 24 ou 36 meses',
      ]),
      order: 3,
      featured: true,
    },
    {
      slug: 'venda-de-equipamentos',
      title: 'Venda de equipamentos',
      excerpt:
        'Fotocopiadoras, multifunções e impressoras novas e recondicionadas das principais marcas.',
      description:
        'Comercializamos equipamento novo e recondicionado das marcas líderes de mercado. Antes de recomendar uma máquina fazemos o levantamento do volume mensal de impressão, dos formatos utilizados e da infra-estrutura de rede existente — para que o equipamento adquirido corresponda à utilização real e não a uma estimativa optimista.\n\nTodo o equipamento vendido inclui instalação, configuração e garantia com assistência local.',
      icon: 'printer',
      imageUrl: IMG.printer,
      features: JSON.stringify([
        'Equipamento novo e recondicionado com garantia',
        'Levantamento prévio das necessidades reais',
        'Instalação e configuração de rede incluídas',
        'Formação dos utilizadores',
        'Assistência pós-venda garantida',
      ]),
      order: 4,
      featured: true,
    },
    {
      slug: 'consumiveis-e-pecas',
      title: 'Consumíveis e peças',
      excerpt:
        'Toners, tinteiros, tambores, fusores e material de escritório com entrega em Luanda.',
      description:
        'Mantemos stock permanente de consumíveis originais e compatíveis certificados para os modelos mais utilizados no mercado angolano. Para clientes com contrato, a reposição é automática: monitorizamos os contadores e entregamos o consumível antes da ruptura.\n\nFornecemos igualmente material de escritório — papel A4 e A3, arquivo e economato — para simplificar a gestão de fornecedores.',
      icon: 'package',
      imageUrl: IMG.toner,
      features: JSON.stringify([
        'Toners e tinteiros originais e compatíveis certificados',
        'Peças de desgaste: fusores, rolos, tambores',
        'Reposição automática para clientes com contrato',
        'Entrega em Luanda em 24 a 48 horas',
        'Recolha de consumíveis usados para reciclagem',
      ]),
      order: 5,
      featured: true,
    },
    {
      slug: 'outsourcing-de-impressao',
      title: 'Outsourcing de impressão',
      excerpt:
        'Gestão integral do parque de impressão, com controlo de custos por utilizador e departamento.',
      description:
        'No outsourcing assumimos a responsabilidade total pela impressão da sua organização: dimensionamento do parque, fornecimento dos equipamentos, consumíveis, assistência, monitorização remota e relatórios de utilização por utilizador, departamento ou centro de custo.\n\nEste modelo é adoptado por organizações com múltiplas delegações que precisam de uniformizar procedimentos, reduzir desperdício de impressão e ter visibilidade real sobre o custo do documento.',
      icon: 'chart',
      imageUrl: IMG.server,
      features: JSON.stringify([
        'Auditoria e dimensionamento do parque existente',
        'Monitorização remota dos equipamentos',
        'Contabilização por utilizador, departamento ou centro de custo',
        'Redução documentada do custo por página',
        'Políticas de impressão e segurança de documentos',
      ]),
      order: 6,
      featured: false,
    },
    {
      slug: 'instalacao-e-configuracao-de-rede',
      title: 'Instalação e configuração em rede',
      excerpt:
        'Integração dos equipamentos na rede da empresa, digitalização para e-mail e pastas partilhadas.',
      description:
        'Instalamos e configuramos os equipamentos na infra-estrutura existente: endereçamento IP, instalação de drivers nos postos de trabalho, digitalização para e-mail, para pasta de rede e para dispositivos móveis, autenticação por código ou cartão e integração com servidores de impressão.',
      icon: 'network',
      imageUrl: IMG.meeting,
      features: JSON.stringify([
        'Configuração de IP fixo e instalação de drivers',
        'Digitalização para e-mail e pastas de rede',
        'Impressão a partir de telemóvel e tablet',
        'Autenticação por código ou cartão de utilizador',
        'Integração com servidores de impressão',
      ]),
      order: 7,
      featured: false,
    },
    {
      slug: 'formacao-de-utilizadores',
      title: 'Formação de utilizadores',
      excerpt:
        'Sessões práticas que reduzem chamadas de assistência e prolongam a vida do equipamento.',
      description:
        'Grande parte das chamadas de assistência resulta de utilização incorrecta e não de avaria real. As nossas sessões de formação, realizadas nas instalações do cliente, cobrem a operação diária, a resolução de encravamentos, a substituição de consumíveis e as boas práticas que prolongam a vida útil do equipamento.',
      icon: 'graduation',
      imageUrl: IMG.officeTeam,
      features: JSON.stringify([
        'Formação nas instalações do cliente',
        'Manual de bolso personalizado por equipamento',
        'Resolução autónoma de encravamentos e erros comuns',
        'Boas práticas de poupança de consumíveis',
        'Sessões de reciclagem para novos colaboradores',
      ]),
      order: 8,
      featured: false,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: service,
    });
  }
  return services.length;
}

async function seedBrands() {
  const brands = [
    { slug: 'konica-minolta', name: 'Konica Minolta', order: 1 },
    { slug: 'hp', name: 'HP', order: 2 },
    { slug: 'canon', name: 'Canon', order: 3 },
    { slug: 'ricoh', name: 'Ricoh', order: 4 },
    { slug: 'kyocera', name: 'Kyocera', order: 5 },
    { slug: 'epson', name: 'Epson', order: 6 },
    { slug: 'xerox', name: 'Xerox', order: 7 },
    { slug: 'brother', name: 'Brother', order: 8 },
    { slug: 'sharp', name: 'Sharp', order: 9 },
    { slug: 'lexmark', name: 'Lexmark', order: 10 },
  ];

  const created: Record<string, string> = {};
  for (const brand of brands) {
    const record = await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: { name: brand.name, order: brand.order },
      create: brand,
    });
    created[brand.slug] = record.id;
  }
  return created;
}

async function seedCategories() {
  const categories = [
    {
      slug: 'multifuncoes-a3',
      name: 'Multifunções A3',
      kind: 'EQUIPAMENTO',
      description: 'Equipamentos departamentais para volumes médios e elevados, formato A3 e A4.',
      order: 1,
    },
    {
      slug: 'multifuncoes-a4',
      name: 'Multifunções A4',
      kind: 'EQUIPAMENTO',
      description: 'Soluções compactas para escritórios pequenos e grupos de trabalho.',
      order: 2,
    },
    {
      slug: 'impressoras',
      name: 'Impressoras',
      kind: 'EQUIPAMENTO',
      description: 'Impressoras laser e de jacto de tinta, monocromáticas e a cores.',
      order: 3,
    },
    {
      slug: 'toners',
      name: 'Toners e tinteiros',
      kind: 'CONSUMIVEL',
      description: 'Consumíveis originais e compatíveis certificados para todas as marcas.',
      order: 4,
    },
    {
      slug: 'pecas-e-desgaste',
      name: 'Peças e componentes',
      kind: 'CONSUMIVEL',
      description: 'Tambores, fusores, rolos de alimentação e unidades de imagem.',
      order: 5,
    },
    {
      slug: 'papel-e-economato',
      name: 'Papel e economato',
      kind: 'ACESSORIO',
      description: 'Papel A4 e A3, material de arquivo e economato para escritório.',
      order: 6,
    },
  ];

  const created: Record<string, string> = {};
  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: category,
      create: category,
    });
    created[category.slug] = record.id;
  }
  return created;
}

async function seedProducts(brands: Record<string, string>, categories: Record<string, string>) {
  const products = [
    {
      slug: 'konica-minolta-bizhub-c300i',
      name: 'Konica Minolta bizhub C300i',
      sku: 'KM-C300I',
      brandId: brands['konica-minolta'],
      categoryId: categories['multifuncoes-a3'],
      kind: 'EQUIPAMENTO',
      shortDesc: 'Multifunções A3 a cores, 30 ppm, ideal para departamentos de média dimensão.',
      description:
        'A bizhub C300i combina impressão, cópia, digitalização e fax num equipamento A3 a cores com painel táctil de 10,1 polegadas. A plataforma i-Series permite instalar aplicações directamente no equipamento e integrar fluxos de digitalização com serviços de rede e nuvem.\n\nRecomendada para departamentos com volume mensal entre 5.000 e 20.000 páginas.',
      specs: JSON.stringify([
        { label: 'Velocidade', value: '30 ppm (A4, cor e mono)' },
        { label: 'Formato máximo', value: 'A3' },
        { label: 'Resolução', value: '1200 x 1200 dpi' },
        { label: 'Volume mensal recomendado', value: '5.000 – 20.000 páginas' },
        { label: 'Painel', value: 'Táctil a cores de 10,1"' },
        { label: 'Conectividade', value: 'Gigabit Ethernet, USB, Wi-Fi opcional' },
        { label: 'Digitalização', value: 'Para e-mail, SMB, FTP e USB' },
      ]),
      imageUrl: IMG.copier,
      rentable: true,
      rentalPrice: 185000,
      featured: true,
      order: 1,
    },
    {
      slug: 'konica-minolta-bizhub-226',
      name: 'Konica Minolta bizhub 226',
      sku: 'KM-226',
      brandId: brands['konica-minolta'],
      categoryId: categories['multifuncoes-a3'],
      kind: 'EQUIPAMENTO',
      shortDesc: 'Multifunções A3 monocromática, 22 ppm, robusta e económica.',
      description:
        'Equipamento monocromático A3 com excelente relação entre custo de aquisição e custo por página. A simplicidade mecânica traduz-se em elevada fiabilidade e em consumíveis de baixo custo, o que a torna a escolha habitual para serviços administrativos com grande volume de cópias a preto.',
      specs: JSON.stringify([
        { label: 'Velocidade', value: '22 ppm (A4)' },
        { label: 'Formato máximo', value: 'A3' },
        { label: 'Resolução', value: '600 x 600 dpi' },
        { label: 'Volume mensal recomendado', value: '3.000 – 10.000 páginas' },
        { label: 'Funções', value: 'Cópia, impressão e digitalização' },
      ]),
      imageUrl: IMG.copier,
      rentable: true,
      rentalPrice: 95000,
      featured: true,
      order: 2,
    },
    {
      slug: 'ricoh-im-c2500',
      name: 'Ricoh IM C2500',
      sku: 'RIC-IMC2500',
      brandId: brands['ricoh'],
      categoryId: categories['multifuncoes-a3'],
      kind: 'EQUIPAMENTO',
      shortDesc: 'Multifunções A3 a cores, 25 ppm, com painel inteligente e gestão remota.',
      description:
        'A série IM da Ricoh foi desenhada para ambientes de trabalho digitais: painel inteligente personalizável por utilizador, integração nativa com serviços de nuvem e ferramentas de monitorização remota que permitem à EJPR antecipar avarias e reposições de consumíveis.',
      specs: JSON.stringify([
        { label: 'Velocidade', value: '25 ppm (A4, cor e mono)' },
        { label: 'Formato máximo', value: 'A3' },
        { label: 'Resolução', value: '1200 x 1200 dpi' },
        { label: 'Volume mensal recomendado', value: '4.000 – 15.000 páginas' },
        { label: 'Gestão', value: 'Monitorização remota @Remote' },
      ]),
      imageUrl: IMG.copier,
      rentable: true,
      rentalPrice: 165000,
      featured: true,
      order: 3,
    },
    {
      slug: 'kyocera-taskalfa-2554ci',
      name: 'Kyocera TASKalfa 2554ci',
      sku: 'KYO-2554CI',
      brandId: brands['kyocera'],
      categoryId: categories['multifuncoes-a3'],
      kind: 'EQUIPAMENTO',
      shortDesc: 'Multifunções A3 a cores, 25 ppm, com tambores de longa duração.',
      description:
        'A tecnologia ECOSYS da Kyocera separa o tambor do toner, prolongando a vida útil dos componentes e reduzindo significativamente o custo total de propriedade. É uma opção particularmente eficiente para organizações com volume elevado e sensibilidade ao custo por página.',
      specs: JSON.stringify([
        { label: 'Velocidade', value: '25 ppm (A4, cor e mono)' },
        { label: 'Formato máximo', value: 'A3' },
        { label: 'Resolução', value: '1200 x 1200 dpi' },
        { label: 'Tecnologia', value: 'ECOSYS — tambor de longa duração' },
        { label: 'Volume mensal recomendado', value: '5.000 – 18.000 páginas' },
      ]),
      imageUrl: IMG.copier,
      rentable: true,
      rentalPrice: 170000,
      featured: false,
      order: 4,
    },
    {
      slug: 'hp-laserjet-mfp-m428fdw',
      name: 'HP LaserJet Pro MFP M428fdw',
      sku: 'HP-M428FDW',
      brandId: brands['hp'],
      categoryId: categories['multifuncoes-a4'],
      kind: 'EQUIPAMENTO',
      shortDesc: 'Multifunções A4 monocromática, 38 ppm, com Wi-Fi e duplex automático.',
      description:
        'Multifunções compacta para pequenos escritórios e grupos de trabalho. Combina velocidade elevada, impressão frente e verso automática e ligação sem fios, com o nível de segurança da gama HP Pro — arranque seguro e validação de firmware.',
      specs: JSON.stringify([
        { label: 'Velocidade', value: '38 ppm' },
        { label: 'Formato máximo', value: 'A4' },
        { label: 'Duplex', value: 'Automático' },
        { label: 'Conectividade', value: 'Ethernet, Wi-Fi, USB' },
        { label: 'Volume mensal recomendado', value: '750 – 4.000 páginas' },
      ]),
      imageUrl: IMG.printer,
      rentable: true,
      rentalPrice: 55000,
      featured: true,
      order: 5,
    },
    {
      slug: 'canon-imagerunner-2630i',
      name: 'Canon imageRUNNER 2630i',
      sku: 'CAN-IR2630I',
      brandId: brands['canon'],
      categoryId: categories['multifuncoes-a3'],
      kind: 'EQUIPAMENTO',
      shortDesc: 'Multifunções A3 monocromática, 30 ppm, com digitalização rápida.',
      description:
        'Equipamento departamental monocromático com alimentador automático de originais de dupla face e digitalização a velocidade elevada. Boa escolha para serviços com grande volume de digitalização e arquivo documental.',
      specs: JSON.stringify([
        { label: 'Velocidade', value: '30 ppm' },
        { label: 'Formato máximo', value: 'A3' },
        { label: 'Digitalização', value: 'Até 70 ipm em duplex' },
        { label: 'Volume mensal recomendado', value: '4.000 – 12.000 páginas' },
      ]),
      imageUrl: IMG.copier,
      rentable: true,
      rentalPrice: 120000,
      featured: false,
      order: 6,
    },
    {
      slug: 'epson-ecotank-l6290',
      name: 'Epson EcoTank L6290',
      sku: 'EPS-L6290',
      brandId: brands['epson'],
      categoryId: categories['multifuncoes-a4'],
      kind: 'EQUIPAMENTO',
      shortDesc: 'Multifunções A4 a cores com depósitos de tinta recarregáveis.',
      description:
        'O sistema de depósitos recarregáveis EcoTank elimina o cartucho e reduz o custo por página para uma fracção do custo de uma impressora de tinteiros convencional. Indicada para escritórios com necessidade de cor a custo controlado.',
      specs: JSON.stringify([
        { label: 'Velocidade', value: '15 ppm (mono) / 8 ppm (cor)' },
        { label: 'Formato máximo', value: 'A4' },
        { label: 'Sistema de tinta', value: 'Depósitos recarregáveis EcoTank' },
        { label: 'Conectividade', value: 'Wi-Fi, Ethernet, USB' },
      ]),
      imageUrl: IMG.printer,
      rentable: false,
      featured: false,
      order: 7,
    },
    {
      slug: 'brother-hl-l2400dw',
      name: 'Brother HL-L2400DW',
      sku: 'BRO-L2400DW',
      brandId: brands['brother'],
      categoryId: categories['impressoras'],
      kind: 'EQUIPAMENTO',
      shortDesc: 'Impressora laser A4 monocromática, 30 ppm, compacta e silenciosa.',
      description:
        'Impressora pessoal ou de pequeno grupo de trabalho, com impressão frente e verso automática e ligação sem fios. Ocupa pouco espaço e tem um custo de consumíveis reduzido.',
      specs: JSON.stringify([
        { label: 'Velocidade', value: '30 ppm' },
        { label: 'Formato máximo', value: 'A4' },
        { label: 'Duplex', value: 'Automático' },
        { label: 'Conectividade', value: 'Wi-Fi, USB' },
      ]),
      imageUrl: IMG.printer,
      rentable: false,
      featured: false,
      order: 8,
    },
    {
      slug: 'xerox-versalink-c405',
      name: 'Xerox VersaLink C405',
      sku: 'XER-C405',
      brandId: brands['xerox'],
      categoryId: categories['multifuncoes-a4'],
      kind: 'EQUIPAMENTO',
      shortDesc: 'Multifunções A4 a cores, 35 ppm, com aplicações integradas.',
      description:
        'Equipamento A4 a cores com ecrã táctil e a galeria de aplicações Xerox, que permite automatizar tarefas repetitivas de digitalização e envio de documentos directamente a partir do painel.',
      specs: JSON.stringify([
        { label: 'Velocidade', value: '35 ppm (cor e mono)' },
        { label: 'Formato máximo', value: 'A4' },
        { label: 'Painel', value: 'Táctil a cores de 5"' },
        { label: 'Volume mensal recomendado', value: '2.000 – 8.000 páginas' },
      ]),
      imageUrl: IMG.printer,
      rentable: true,
      rentalPrice: 92000,
      featured: false,
      order: 9,
    },
    {
      slug: 'toner-konica-minolta-tn324',
      name: 'Toner Konica Minolta TN-324 (preto)',
      sku: 'TN324K',
      brandId: brands['konica-minolta'],
      categoryId: categories['toners'],
      kind: 'CONSUMIVEL',
      shortDesc: 'Toner original preto para bizhub C258, C308 e C368. Rendimento 28.000 páginas.',
      description:
        'Toner original Konica Minolta. A utilização de consumíveis originais preserva a garantia do equipamento e evita os depósitos de resíduos que reduzem a vida útil da unidade de imagem.',
      specs: JSON.stringify([
        { label: 'Cor', value: 'Preto' },
        { label: 'Rendimento', value: '28.000 páginas (5% de cobertura)' },
        { label: 'Compatibilidade', value: 'bizhub C258 / C308 / C368' },
        { label: 'Tipo', value: 'Original' },
      ]),
      imageUrl: IMG.toner,
      featured: true,
      order: 10,
    },
    {
      slug: 'toner-hp-cf259a-59a',
      name: 'Toner HP 59A (CF259A)',
      sku: 'HP-CF259A',
      brandId: brands['hp'],
      categoryId: categories['toners'],
      kind: 'CONSUMIVEL',
      shortDesc: 'Toner original preto para LaserJet Pro M404 e MFP M428. 3.000 páginas.',
      description:
        'Toner original HP com tecnologia JetIntelligence, que garante consistência de impressão do primeiro ao último documento e protecção contra consumíveis contrafeitos.',
      specs: JSON.stringify([
        { label: 'Cor', value: 'Preto' },
        { label: 'Rendimento', value: '3.000 páginas (5% de cobertura)' },
        { label: 'Compatibilidade', value: 'LaserJet Pro M404 / MFP M428' },
        { label: 'Tipo', value: 'Original' },
      ]),
      imageUrl: IMG.toner,
      featured: true,
      order: 11,
    },
    {
      slug: 'toner-kyocera-tk-1170',
      name: 'Toner Kyocera TK-1170',
      sku: 'KYO-TK1170',
      brandId: brands['kyocera'],
      categoryId: categories['toners'],
      kind: 'CONSUMIVEL',
      shortDesc: 'Toner original preto para ECOSYS M2040dn e M2540dn. 7.200 páginas.',
      description:
        'Toner original Kyocera de alto rendimento para a gama ECOSYS. Nesta arquitectura apenas o toner é substituído regularmente, o que reduz o custo por página e a produção de resíduos.',
      specs: JSON.stringify([
        { label: 'Cor', value: 'Preto' },
        { label: 'Rendimento', value: '7.200 páginas' },
        { label: 'Compatibilidade', value: 'ECOSYS M2040dn / M2540dn / M2640idw' },
        { label: 'Tipo', value: 'Original' },
      ]),
      imageUrl: IMG.toner,
      featured: false,
      order: 12,
    },
    {
      slug: 'kit-toner-cor-ricoh-im-c2500',
      name: 'Kit de toners a cores Ricoh IM C2500',
      sku: 'RIC-KITC2500',
      brandId: brands['ricoh'],
      categoryId: categories['toners'],
      kind: 'CONSUMIVEL',
      shortDesc: 'Conjunto de toners ciano, magenta e amarelo para a série IM C2500.',
      description:
        'Conjunto completo de toners a cores originais Ricoh. Fornecido em kit para garantir o equilíbrio cromático e simplificar a gestão de stock.',
      specs: JSON.stringify([
        { label: 'Cores', value: 'Ciano, magenta e amarelo' },
        { label: 'Rendimento', value: '10.500 páginas por cor' },
        { label: 'Compatibilidade', value: 'Ricoh IM C2000 / C2500' },
        { label: 'Tipo', value: 'Original' },
      ]),
      imageUrl: IMG.toner,
      featured: false,
      order: 13,
    },
    {
      slug: 'tambor-brother-dr-2405',
      name: 'Tambor Brother DR-2405',
      sku: 'BRO-DR2405',
      brandId: brands['brother'],
      categoryId: categories['pecas-e-desgaste'],
      kind: 'CONSUMIVEL',
      shortDesc: 'Unidade de tambor para as séries HL-L2350 e DCP-L2530. 12.000 páginas.',
      description:
        'A unidade de tambor é uma peça de desgaste independente do toner. A sua substituição atempada evita o aparecimento de manchas e riscos verticais nas páginas impressas.',
      specs: JSON.stringify([
        { label: 'Rendimento', value: '12.000 páginas' },
        { label: 'Compatibilidade', value: 'HL-L2350 / DCP-L2530 / MFC-L2710' },
        { label: 'Tipo', value: 'Original' },
      ]),
      imageUrl: IMG.toner,
      featured: false,
      order: 14,
    },
    {
      slug: 'fusor-hp-laserjet-m400',
      name: 'Unidade de fusão HP LaserJet série M400',
      sku: 'HP-FUSER-M400',
      brandId: brands['hp'],
      categoryId: categories['pecas-e-desgaste'],
      kind: 'CONSUMIVEL',
      shortDesc: 'Fusor de substituição para a série LaserJet Pro M400. 100.000 páginas.',
      description:
        'O fusor é responsável por fixar o toner no papel através de calor e pressão. É a peça mais solicitada de uma impressora laser e a sua degradação manifesta-se por toner que se solta da página ou por encravamentos repetidos na saída.',
      specs: JSON.stringify([
        { label: 'Rendimento', value: '100.000 páginas' },
        { label: 'Compatibilidade', value: 'LaserJet Pro série M400' },
        { label: 'Instalação', value: 'Recomendada por técnico certificado' },
      ]),
      imageUrl: IMG.workshop,
      featured: false,
      order: 15,
    },
    {
      slug: 'rolo-de-alimentacao-universal',
      name: 'Kit de rolos de alimentação',
      sku: 'GEN-ROLLKIT',
      brandId: brands['konica-minolta'],
      categoryId: categories['pecas-e-desgaste'],
      kind: 'CONSUMIVEL',
      shortDesc: 'Kit de rolos de recolha e separação — solução para encravamentos frequentes.',
      description:
        'Os rolos de alimentação perdem aderência com o uso e passam a puxar várias folhas ou nenhuma. A substituição do kit resolve a esmagadora maioria dos encravamentos recorrentes na gaveta de papel.',
      specs: JSON.stringify([
        { label: 'Conteúdo', value: 'Rolo de recolha, rolo de separação e almofada' },
        { label: 'Aplicação', value: 'Gavetas e alimentador automático de originais' },
        { label: 'Instalação', value: 'Incluída nas visitas de manutenção preventiva' },
      ]),
      imageUrl: IMG.workshop,
      featured: false,
      order: 16,
    },
    {
      slug: 'papel-a4-80g-caixa',
      name: 'Papel A4 80g — caixa de 5 resmas',
      sku: 'PAP-A4-80',
      brandId: brands['xerox'],
      categoryId: categories['papel-e-economato'],
      kind: 'ACESSORIO',
      shortDesc: 'Caixa com 5 resmas de 500 folhas. Papel branco de 80 g/m².',
      description:
        'Papel de escritório de gramagem 80 g/m², adequado a impressão laser e a jacto de tinta, com humidade controlada para reduzir encravamentos — um factor determinante no clima húmido de Luanda.',
      specs: JSON.stringify([
        { label: 'Formato', value: 'A4 (210 x 297 mm)' },
        { label: 'Gramagem', value: '80 g/m²' },
        { label: 'Quantidade', value: '5 resmas de 500 folhas' },
        { label: 'Brancura', value: '161 CIE' },
      ]),
      imageUrl: IMG.paper,
      price: 32000,
      priceOnRequest: false,
      featured: false,
      order: 17,
    },
    {
      slug: 'papel-a3-80g-resma',
      name: 'Papel A3 80g — resma',
      sku: 'PAP-A3-80',
      brandId: brands['xerox'],
      categoryId: categories['papel-e-economato'],
      kind: 'ACESSORIO',
      shortDesc: 'Resma de 500 folhas A3 de 80 g/m² para equipamentos departamentais.',
      description:
        'Papel A3 de 80 g/m² para plantas, mapas, cartazes e documentos de grande formato produzidos em equipamentos multifunções A3.',
      specs: JSON.stringify([
        { label: 'Formato', value: 'A3 (297 x 420 mm)' },
        { label: 'Gramagem', value: '80 g/m²' },
        { label: 'Quantidade', value: '500 folhas' },
      ]),
      imageUrl: IMG.paper,
      price: 14500,
      priceOnRequest: false,
      stockStatus: 'DISPONIVEL',
      featured: false,
      order: 18,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
  }
  return products.length;
}

async function seedFaqs() {
  const faqs = [
    {
      question: 'Quanto tempo demora uma intervenção técnica?',
      answer:
        'Em Luanda, os pedidos abertos até às 14h00 são normalmente atendidos no próprio dia ou no dia útil seguinte. Clientes com contrato de manutenção têm prazos garantidos por SLA: 4 horas no nível Premium, 24 horas no Padrão e 48 horas no Básico. Fora de Luanda, o prazo é acordado caso a caso em função da localidade.',
      category: 'Assistência técnica',
      order: 1,
    },
    {
      question: 'Reparam equipamentos que não foram comprados na EJPR?',
      answer:
        'Sim. Prestamos assistência a equipamentos de todas as marcas, independentemente da origem da compra. Fazemos primeiro um diagnóstico e apresentamos um orçamento antes de qualquer intervenção.',
      category: 'Assistência técnica',
      order: 2,
    },
    {
      question: 'O diagnóstico é gratuito?',
      answer:
        'Para clientes com contrato de manutenção, o diagnóstico está incluído. Para intervenções pontuais, cobramos uma taxa de deslocação e diagnóstico que é integralmente abatida no valor final caso a reparação seja aprovada.',
      category: 'Assistência técnica',
      order: 3,
    },
    {
      question: 'Como acompanho o estado do meu pedido de assistência?',
      answer:
        'Todos os pedidos geram um ticket com uma referência no formato EJPR-ANO-NÚMERO. No portal do cliente pode consultar o estado em tempo real, ver o técnico atribuído, trocar mensagens com a equipa e consultar o histórico completo de intervenções em cada equipamento.',
      category: 'Portal do cliente',
      order: 4,
    },
    {
      question: 'Como obtenho acesso ao portal do cliente?',
      answer:
        'O acesso é criado pela nossa equipa no momento em que se torna cliente. Se ainda não tem credenciais, solicite-as através do formulário de contacto ou pelo telefone +244 933 638 799 e enviamos os dados de acesso por e-mail.',
      category: 'Portal do cliente',
      order: 5,
    },
    {
      question: 'Qual a diferença entre comprar e alugar um equipamento?',
      answer:
        'Na compra, o equipamento é um activo da sua empresa e os consumíveis e a assistência são facturados à parte. No aluguer, paga uma mensalidade fixa que inclui equipamento, consumíveis, assistência e substituição em caso de avaria prolongada, sem investimento inicial. O aluguer compensa geralmente a partir de volumes de 1.500 páginas por mês.',
      category: 'Aluguer e contratos',
      order: 6,
    },
    {
      question: 'O que inclui o custo por página de um contrato?',
      answer:
        'O custo por página inclui toner, peças de desgaste, mão-de-obra e deslocações. Não inclui o papel nem consumíveis especiais como agrafos. É facturado mensalmente com base na leitura real dos contadores do equipamento.',
      category: 'Aluguer e contratos',
      order: 7,
    },
    {
      question: 'Qual a duração mínima de um contrato de aluguer?',
      answer:
        'Os contratos padrão têm 12, 24 ou 36 meses. Para obras, eventos e projectos temporários disponibilizamos aluguer de curta duração, a partir de um mês, com condições específicas.',
      category: 'Aluguer e contratos',
      order: 8,
    },
    {
      question: 'Usar toner compatível anula a garantia do equipamento?',
      answer:
        'Não anula automaticamente a garantia, mas se ficar provado que o consumível causou um dano concreto, essa reparação específica deixa de estar coberta. Fornecemos compatíveis certificados que testámos previamente; para equipamentos em garantia ou de volume elevado recomendamos consumíveis originais.',
      category: 'Consumíveis',
      order: 9,
    },
    {
      question: 'Fazem entrega de consumíveis fora de Luanda?',
      answer:
        'Sim. Enviamos para todas as províncias através de transportadoras parceiras. O prazo depende do destino e é confirmado no momento da encomenda. Para clientes com contrato em delegações provinciais, definimos um plano de reposição periódica.',
      category: 'Consumíveis',
      order: 10,
    },
    {
      question: 'A impressora está a fazer riscos ou manchas nas páginas. O que fazer?',
      answer:
        'Riscos verticais indicam normalmente desgaste da unidade de tambor ou resíduos de toner no percurso do papel. Manchas dispersas apontam frequentemente para toner com fuga ou fusor degradado. Antes de abrir um pedido, experimente imprimir uma página de teste do próprio equipamento: se o defeito aparecer também aí, o problema é do equipamento e não do computador. Registe um ticket com uma fotografia da página — acelera bastante o diagnóstico.',
      category: 'Resolução de problemas',
      order: 11,
    },
    {
      question: 'O papel encrava constantemente. É avaria grave?',
      answer:
        'Raramente. As causas mais frequentes são rolos de alimentação desgastados, papel húmido ou de gramagem inadequada, e guias da gaveta mal ajustadas. Confirme que o papel está seco e que as guias tocam nas folhas sem as apertar. Se persistir, o kit de rolos precisa de substituição — uma intervenção rápida e de baixo custo.',
      category: 'Resolução de problemas',
      order: 12,
    },
    {
      question: 'Aceitam que meios de pagamento?',
      answer:
        'Aceitamos transferência bancária, multicaixa e numerário na loja. Para clientes empresariais com contrato, trabalhamos com facturação mensal e prazos de pagamento acordados.',
      category: 'Geral',
      order: 13,
    },
    {
      question: 'Recolhem consumíveis usados?',
      answer:
        'Sim. Recolhemos toners e tinteiros vazios nas visitas técnicas e nas entregas, encaminhando-os para destino adequado. É um serviço gratuito para clientes.',
      category: 'Geral',
      order: 14,
    },
  ];

  for (const [index, faq] of faqs.entries()) {
    const existing = await prisma.faq.findFirst({ where: { question: faq.question } });
    if (existing) {
      await prisma.faq.update({ where: { id: existing.id }, data: { ...faq, order: index + 1 } });
    } else {
      await prisma.faq.create({ data: { ...faq, order: index + 1 } });
    }
  }
  return faqs.length;
}

async function seedTestimonials() {
  const testimonials = [
    {
      name: 'Aurora Kiala',
      role: 'Directora Administrativa',
      company: 'Grupo Kianda',
      quote:
        'Passámos a ter custo de impressão previsível e deixámos de perder manhãs à espera de assistência. O portal permite-nos abrir o pedido e saber exactamente quem vem e quando.',
      rating: 5,
      order: 1,
    },
    {
      name: 'Manuel Sebastião',
      role: 'Responsável de TI',
      company: 'Clínica Sagrada Esperança',
      quote:
        'Temos catorze equipamentos em três pisos. A EJPR fez o levantamento, uniformizou o parque e reduziu o nosso consumo de toner em quase um terço.',
      rating: 5,
      order: 2,
    },
    {
      name: 'Teresa Mbala',
      role: 'Sócia-gerente',
      company: 'Mbala & Associados',
      quote:
        'Somos um escritório pequeno e o aluguer foi a decisão certa. Mensalidade fixa, toner sempre reposto antes de acabar e zero preocupações com avarias.',
      rating: 5,
      order: 3,
    },
    {
      name: 'Joaquim Ferreira',
      role: 'Director de Operações',
      company: 'Angoconstrói',
      quote:
        'Precisávamos de plotters e multifunções em estaleiro, num contrato de seis meses. Instalaram em dois dias e a assistência chegou sempre ao local combinado.',
      rating: 5,
      order: 4,
    },
    {
      name: 'Sílvia Domingos',
      role: 'Coordenadora Pedagógica',
      company: 'Colégio Novo Horizonte',
      quote:
        'No arranque do ano lectivo imprimimos milhares de páginas em poucos dias. Com o contrato Premium temos resposta em quatro horas — nunca falhámos uma entrega de material.',
      rating: 5,
      order: 5,
    },
  ];

  for (const testimonial of testimonials) {
    const existing = await prisma.testimonial.findFirst({
      where: { name: testimonial.name, company: testimonial.company },
    });
    if (existing) {
      await prisma.testimonial.update({ where: { id: existing.id }, data: testimonial });
    } else {
      await prisma.testimonial.create({ data: testimonial });
    }
  }
  return testimonials.length;
}

async function seedTeam() {
  const team = [
    {
      name: 'Eduardo J. P. Rodrigues',
      role: 'Fundador e Director-Geral',
      bio: 'Fundou a EJPR com a convicção de que o mercado angolano precisava de assistência técnica séria e não apenas de venda de equipamento.',
      order: 1,
    },
    {
      name: 'Paulo Ndala',
      role: 'Director Técnico',
      bio: 'Responsável pela oficina e pela equipa de intervenção. Certificado em equipamentos Konica Minolta e Ricoh.',
      order: 2,
    },
    {
      name: 'Cristina Lourenço',
      role: 'Gestora de Clientes',
      bio: 'Acompanha os contratos de manutenção e outsourcing, do dimensionamento inicial aos relatórios mensais.',
      order: 3,
    },
    {
      name: 'Alberto Cassinda',
      role: 'Coordenador de Assistência',
      bio: 'Coordena a fila de tickets e o cumprimento dos prazos de SLA em Luanda e nas províncias.',
      order: 4,
    },
  ];

  for (const member of team) {
    const existing = await prisma.teamMember.findFirst({ where: { name: member.name } });
    if (existing) {
      await prisma.teamMember.update({ where: { id: existing.id }, data: member });
    } else {
      await prisma.teamMember.create({ data: member });
    }
  }
  return team.length;
}

async function seedKnowledgeBase() {
  const entries = [
    {
      intent: 'saudacao',
      title: 'Saudação',
      patterns: 'ola,olá,bom dia,boa tarde,boa noite,hey,oi,tudo bem,saudacoes',
      answer:
        'Olá! Sou o assistente virtual da EJPR. Posso ajudar com avarias, consumíveis, aluguer, orçamentos e acompanhamento de pedidos. Sobre o que precisa de falar?',
      quickReplies: JSON.stringify([
        { label: 'A minha máquina avariou', intent: 'avaria' },
        { label: 'Preciso de toner', intent: 'consumiveis' },
        { label: 'Quero alugar', intent: 'aluguer' },
        { label: 'Pedir orçamento', intent: 'orcamento' },
      ]),
      category: 'Geral',
      priority: 10,
    },
    {
      intent: 'avaria',
      title: 'Equipamento avariado',
      patterns:
        'avaria,avariado,avariou,nao funciona,não funciona,parou,estragado,problema,erro,nao imprime,não imprime,reparar,reparacao,reparação,conserto,assistencia,assistência,nao liga,não liga,nao arranca,não arranca,nao acende,não acende,sem energia,desligou,morreu,bloqueada,bloqueado',
      answer:
        'Lamento pelo transtorno. Vamos resolver isso.\n\nPara agilizar, responda mentalmente a estas três perguntas: (1) o painel mostra algum código de erro? (2) o problema aparece também numa página de teste impressa pelo próprio equipamento? (3) já tentou desligar da corrente durante 30 segundos?\n\nA forma mais rápida de ser atendido é abrir um pedido de assistência — fica com referência, técnico atribuído e prazo definido.',
      quickReplies: JSON.stringify([
        { label: 'Abrir pedido de assistência', intent: 'abrir_ticket' },
        { label: 'Papel encravado', intent: 'encravamento' },
        { label: 'Manchas na impressão', intent: 'qualidade_impressao' },
        { label: 'Falar com um técnico', intent: 'contacto_humano' },
      ]),
      category: 'Assistência',
      priority: 9,
    },
    {
      intent: 'encravamento',
      title: 'Papel encravado',
      patterns:
        'encrava,encravado,encravamento,papel preso,jam,atolamento,puxa duas folhas,nao puxa papel,não puxa papel',
      answer:
        'Encravamentos repetidos raramente são avaria grave. Verifique por esta ordem:\n\n1. Retire o papel puxando sempre no sentido do percurso, nunca ao contrário — evita rasgar e deixar restos no interior.\n2. Confirme que a resma está seca. Papel húmido é a causa número um em Luanda; guarde-o fechado e longe do chão.\n3. Ajuste as guias da gaveta: devem tocar nas folhas sem as apertar.\n4. Não exceda a marca de altura máxima da gaveta.\n\nSe o problema persistir, os rolos de alimentação estão gastos. É uma substituição rápida e de baixo custo.',
      quickReplies: JSON.stringify([
        { label: 'Continua a encravar', intent: 'abrir_ticket' },
        { label: 'Preciso de rolos novos', intent: 'consumiveis' },
      ]),
      category: 'Resolução de problemas',
      priority: 8,
    },
    {
      intent: 'qualidade_impressao',
      title: 'Qualidade de impressão',
      patterns:
        'risco,riscos,mancha,manchas,borrado,desbotado,claro,esbatido,linhas,sujo,qualidade,impressao fraca,impressão fraca,toner solta',
      answer:
        'O padrão do defeito indica a causa:\n\n• **Riscos verticais na mesma posição** — unidade de tambor gasta ou resíduo no percurso do papel.\n• **Impressão clara ou desbotada** — toner a acabar. Retire o cartucho, agite-o horizontalmente e volte a colocar; ganha algumas centenas de páginas.\n• **Toner que se solta ao passar o dedo** — fusor degradado; requer intervenção técnica.\n• **Manchas dispersas de fundo** — fuga de toner no interior.\n\nUma fotografia da página impressa anexada ao pedido permite-nos levar a peça certa logo na primeira visita.',
      quickReplies: JSON.stringify([
        { label: 'Abrir pedido com fotografia', intent: 'abrir_ticket' },
        { label: 'Encomendar toner', intent: 'consumiveis' },
      ]),
      category: 'Resolução de problemas',
      priority: 8,
    },
    {
      intent: 'consumiveis',
      title: 'Consumíveis',
      patterns:
        'toner,tinteiro,tinta,cartucho,consumivel,consumível,consumiveis,tambor,fusor,peca,peça,papel,resma,encomendar',
      answer:
        'Temos stock permanente de toners e tinteiros originais e compatíveis certificados para Konica Minolta, HP, Canon, Ricoh, Kyocera, Epson, Xerox, Brother e Lexmark, além de peças de desgaste e papel A4/A3.\n\nIndique-nos a marca e o modelo do equipamento (está normalmente na frente ou numa etiqueta lateral) e confirmamos a referência exacta e a disponibilidade. Entregamos em Luanda em 24 a 48 horas.\n\nSe tem contrato connosco, a reposição é automática — não precisa de encomendar.',
      quickReplies: JSON.stringify([
        { label: 'Ver catálogo de consumíveis', intent: 'catalogo' },
        { label: 'Pedir orçamento', intent: 'orcamento' },
      ]),
      category: 'Produtos',
      priority: 7,
    },
    {
      intent: 'aluguer',
      title: 'Aluguer de equipamentos',
      patterns:
        'aluguer,alugar,renting,mensalidade,leasing,arrendar,locacao,locação,sem investimento',
      answer:
        'O aluguer inclui o equipamento, a instalação, a formação, a assistência técnica, os consumíveis e a substituição em caso de avaria prolongada — tudo numa mensalidade fixa, sem investimento inicial.\n\nOs contratos padrão são de 12, 24 ou 36 meses, e temos aluguer de curta duração para obras e eventos.\n\nPara propor a máquina certa preciso de saber: quantas páginas imprime por mês, se precisa de cor e se usa formato A3.',
      quickReplies: JSON.stringify([
        { label: 'Simular o meu aluguer', intent: 'orcamento' },
        { label: 'Ver equipamentos', intent: 'catalogo' },
      ]),
      category: 'Comercial',
      priority: 7,
    },
    {
      intent: 'contrato_manutencao',
      title: 'Contratos de manutenção',
      patterns:
        'contrato,contratos,manutencao,manutenção,sla,preventiva,custo por pagina,custo por página,avenca,avença,preco do contrato,preço do contrato,contrato de manutencao,contrato de manutenção',
      answer:
        'Os contratos de manutenção têm três níveis:\n\n• **Básico** — resposta em 48h úteis, uma visita preventiva por semestre.\n• **Padrão** — resposta em 24h úteis, visita preventiva trimestral.\n• **Premium** — resposta em 4h, visita preventiva mensal e equipamento de substituição garantido.\n\nTodos incluem mão-de-obra, deslocações, peças de desgaste e consumíveis num custo por página facturado sobre a leitura real dos contadores.',
      quickReplies: JSON.stringify([
        { label: 'Quero uma proposta', intent: 'orcamento' },
        { label: 'Falar com um comercial', intent: 'contacto_humano' },
      ]),
      category: 'Comercial',
      priority: 6,
    },
    {
      intent: 'orcamento',
      title: 'Pedido de orçamento',
      patterns:
        'orcamento,orçamento,preco,preço,precos,preços,quanto custa,proposta,cotacao,cotação,valor',
      answer:
        'Preparamos a proposta em 24 a 48 horas úteis. Para ser precisa, precisamos de saber o volume mensal de impressão, se necessita de cor, o formato (A4 ou A3) e o número de utilizadores.\n\nPreencha o formulário de orçamento e a nossa equipa comercial entra em contacto. É gratuito e sem compromisso.',
      quickReplies: JSON.stringify([
        { label: 'Preencher formulário', intent: 'link_orcamento' },
        { label: 'Falar por WhatsApp', intent: 'contacto_humano' },
      ]),
      category: 'Comercial',
      priority: 7,
    },
    {
      intent: 'abrir_ticket',
      title: 'Abrir pedido de assistência',
      patterns:
        'abrir ticket,abrir pedido,registar pedido,novo pedido,pedir assistencia,pedir assistência,chamar tecnico,chamar técnico',
      answer:
        'Pode abrir o pedido de duas formas:\n\n• **Portal do cliente** — se já tem conta, entre e registe o pedido associado ao equipamento. Fica com referência, prazo de SLA e histórico.\n• **Formulário público** — se ainda não é cliente ou não tem credenciais, use o formulário de assistência do site.\n\nEm ambos os casos recebe uma referência no formato EJPR-ANO-NÚMERO para acompanhamento.',
      quickReplies: JSON.stringify([
        { label: 'Entrar no portal', intent: 'portal' },
        { label: 'Formulário de assistência', intent: 'link_suporte' },
      ]),
      category: 'Assistência',
      priority: 8,
    },
    {
      intent: 'estado_ticket',
      title: 'Estado de um pedido',
      patterns:
        'estado do pedido,estado do meu pedido,acompanhar,acompanhamento,seguimento,onde esta,onde está,meu ticket,meu pedido,os meus pedidos,referencia,referência,ejpr-',
      answer:
        'Para consultar o estado de um pedido, entre no portal do cliente e abra a secção "Os meus pedidos". Verá o estado actual, o técnico atribuído, o prazo de SLA e todas as mensagens trocadas.\n\nSe não tiver acesso ao portal, indique-nos a referência do pedido por telefone ou WhatsApp e confirmamos de imediato.',
      quickReplies: JSON.stringify([
        { label: 'Entrar no portal', intent: 'portal' },
        { label: 'Falar com a equipa', intent: 'contacto_humano' },
      ]),
      category: 'Assistência',
      priority: 6,
    },
    {
      intent: 'horario',
      title: 'Horário de funcionamento',
      patterns: 'horario,horário,aberto,fecha,abre,funcionamento,que horas,sabado,sábado,domingo',
      answer:
        'Estamos abertos de segunda a sexta das 08h00 às 17h30 e ao sábado das 08h30 às 13h00. Aos domingos e feriados encerramos, mantendo apoio de urgência para clientes com contrato Premium.',
      quickReplies: JSON.stringify([
        { label: 'Onde ficam?', intent: 'localizacao' },
        { label: 'Contactos', intent: 'contacto_humano' },
      ]),
      category: 'Geral',
      priority: 5,
    },
    {
      intent: 'localizacao',
      title: 'Localização',
      patterns:
        'onde,morada,endereco,endereço,localizacao,localização,loja,como chegar,mapa,mutamba',
      answer:
        'Estamos na Av. Fidel de Castro, Via Expressa, Paragem da Mutamba, em Luanda.\n\nA loja tem atendimento presencial, balcão de consumíveis e recepção de equipamentos para reparação em oficina.',
      quickReplies: JSON.stringify([
        { label: 'Horário', intent: 'horario' },
        { label: 'Contactos', intent: 'contacto_humano' },
      ]),
      category: 'Geral',
      priority: 5,
    },
    {
      intent: 'contacto_humano',
      title: 'Falar com a equipa',
      patterns:
        'falar com alguem,falar com alguém,falar com um tecnico,falar com um técnico,falar com tecnico,falar com técnico,humano,pessoa,atendente,telefone,contacto,contactos,whatsapp,ligar,email,e-mail,atendimento',
      answer:
        'Com certeza. Pode falar connosco por:\n\n• **Telefone**: +244 933 638 799 · +244 912 313 433 · +244 921 439 063\n• **WhatsApp**: +244 933 638 799\n• **E-mail geral**: info@ejpr-ao.com\n• **Suporte técnico**: suporte.tecnico@ejpr-ao.com\n\nO atendimento é feito de segunda a sexta das 08h00 às 17h30 e ao sábado das 08h30 às 13h00.',
      quickReplies: JSON.stringify([
        { label: 'Abrir pedido', intent: 'abrir_ticket' },
        { label: 'Ver localização', intent: 'localizacao' },
      ]),
      category: 'Geral',
      priority: 8,
    },
    {
      intent: 'marcas',
      title: 'Marcas assistidas',
      patterns:
        'marcas,marca,konica,minolta,hp,canon,ricoh,kyocera,epson,xerox,brother,sharp,lexmark,samsung,trabalham com',
      answer:
        'Assistimos e fornecemos equipamentos das principais marcas do mercado: Konica Minolta, HP, Canon, Ricoh, Kyocera, Epson, Xerox, Brother, Sharp e Lexmark.\n\nPrestamos assistência mesmo a equipamentos que não foram adquiridos na EJPR.',
      quickReplies: JSON.stringify([
        { label: 'Ver catálogo', intent: 'catalogo' },
        { label: 'Pedir assistência', intent: 'abrir_ticket' },
      ]),
      category: 'Produtos',
      priority: 5,
    },
    {
      intent: 'catalogo',
      title: 'Catálogo',
      patterns:
        'catalogo,catálogo,produtos,equipamentos,comprar,loja online,fotocopiadoras,impressoras,ver maquinas,ver máquinas',
      answer:
        'No nosso catálogo encontra fotocopiadoras e multifunções A3 e A4, impressoras laser e de jacto de tinta, toners e tinteiros, peças de desgaste e papel.\n\nPode filtrar por marca, categoria e tipo, e pedir orçamento directamente na ficha de cada produto.',
      quickReplies: JSON.stringify([
        { label: 'Fotocopiadoras', intent: 'link_fotocopiadoras' },
        { label: 'Consumíveis', intent: 'link_consumiveis' },
      ]),
      category: 'Produtos',
      priority: 5,
    },
    {
      intent: 'cobertura',
      title: 'Área de cobertura',
      patterns:
        'cobertura,provincias,províncias,benguela,huambo,lubango,cabinda,fora de luanda,interior,todo o pais,todo o país',
      answer:
        'A nossa base operacional é em Luanda, com intervenção no local em toda a província. Para as restantes províncias trabalhamos com técnicos parceiros e deslocações programadas, e enviamos consumíveis através de transportadoras.\n\nPara clientes com delegações no interior definimos planos de visita periódica com prazos acordados por contrato.',
      quickReplies: JSON.stringify([{ label: 'Falar com a equipa', intent: 'contacto_humano' }]),
      category: 'Geral',
      priority: 4,
    },
    {
      intent: 'pagamento',
      title: 'Pagamentos e facturação',
      patterns:
        'pagamento,pagar,multicaixa,transferencia,transferência,factura,fatura,iva,nif,prazo de pagamento',
      answer:
        'Aceitamos transferência bancária, multicaixa e numerário na loja. Emitimos factura com NIF para todas as vendas e serviços.\n\nClientes empresariais com contrato beneficiam de facturação mensal agregada e prazos de pagamento acordados.',
      quickReplies: JSON.stringify([{ label: 'Falar com a equipa', intent: 'contacto_humano' }]),
      category: 'Geral',
      priority: 4,
    },
    {
      intent: 'portal',
      title: 'Portal do cliente',
      patterns:
        'portal,login,entrar,conta,acesso,senha,password,palavra-passe,credenciais,area de cliente,área de cliente',
      answer:
        'O portal do cliente permite abrir e acompanhar pedidos de assistência, consultar o parque de equipamentos e o histórico de intervenções, ver os contratos activos e comunicar com a equipa técnica.\n\nAs credenciais são criadas pela nossa equipa. Se ainda não as tem, peça-as pelo formulário de contacto ou por telefone.',
      quickReplies: JSON.stringify([
        { label: 'Abrir pedido', intent: 'abrir_ticket' },
        { label: 'Falar com a equipa', intent: 'contacto_humano' },
      ]),
      category: 'Portal',
      priority: 6,
    },
    {
      intent: 'agradecimento',
      title: 'Agradecimento',
      patterns: 'obrigado,obrigada,valeu,agradecido,thanks,muito obrigado,fixe,boa',
      answer:
        'De nada! Fico contente por ajudar. Se precisar de mais alguma coisa, estou por aqui — e a equipa da EJPR está disponível de segunda a sábado.',
      quickReplies: JSON.stringify([
        { label: 'Tenho outra questão', intent: 'saudacao' },
        { label: 'Falar com a equipa', intent: 'contacto_humano' },
      ]),
      category: 'Geral',
      priority: 3,
    },
  ];

  for (const entry of entries) {
    await prisma.kbEntry.upsert({
      where: { intent: entry.intent },
      update: entry,
      create: entry,
    });
  }
  return entries.length;
}

async function seedUsers() {
  const demoHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  // A senha do administrador vem do ambiente. Sem ela é gerada uma senha
  // aleatória, impressa uma única vez — nunca fica um valor previsível em código.
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@ejpr-ao.com';
  let adminPassword = process.env.SEED_ADMIN_PASSWORD || '';
  let generated = false;
  if (!adminPassword) {
    adminPassword = randomBytes(12).toString('base64url');
    generated = true;
  }
  const adminHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: 'Administrador EJPR', role: 'ADMIN', active: true },
    create: {
      name: 'Administrador EJPR',
      email: adminEmail,
      passwordHash: adminHash,
      role: 'ADMIN',
      jobTitle: 'Administração de sistemas',
      phone: '+244 933 638 799',
    },
  });

  const staff = [
    {
      email: 'gestor@ejpr-ao.com',
      name: 'Cristina Lourenço',
      role: 'GESTOR',
      jobTitle: 'Gestora de Clientes',
      phone: '+244 912 313 433',
      skills: 'Contratos,Outsourcing,Comercial',
    },
    {
      email: 'paulo.ndala@ejpr-ao.com',
      name: 'Paulo Ndala',
      role: 'TECNICO',
      jobTitle: 'Director Técnico',
      phone: '+244 921 439 063',
      skills: 'Konica Minolta,Ricoh,Electrónica',
    },
    {
      email: 'alberto.cassinda@ejpr-ao.com',
      name: 'Alberto Cassinda',
      role: 'TECNICO',
      jobTitle: 'Técnico de Assistência',
      phone: '+244 933 638 700',
      skills: 'HP,Canon,Kyocera,Redes',
    },
  ];

  const staffUsers: Record<string, string> = {};
  for (const person of staff) {
    const user = await prisma.user.upsert({
      where: { email: person.email },
      update: { name: person.name, role: person.role, jobTitle: person.jobTitle, active: true },
      create: { ...person, passwordHash: demoHash },
    });
    staffUsers[person.email] = user.id;
  }

  return { adminId: admin.id, adminEmail, adminPassword, generated, staffUsers };
}

async function seedClientsAndEquipment(demoHash: string) {
  const clients = [
    {
      code: 'CLI-0001',
      name: 'Grupo Kianda, Lda.',
      type: 'EMPRESA',
      nif: '5417896230',
      contactName: 'Aurora Kiala',
      email: 'geral@grupokianda.ao',
      phone: '+244 923 100 200',
      address: 'Rua Rainha Ginga, n.º 87, Ingombota',
      contact: {
        name: 'Aurora Kiala',
        email: 'cliente@grupokianda.ao',
        jobTitle: 'Directora Administrativa',
      },
      equipment: [
        {
          type: 'MULTIFUNCOES',
          brand: 'Konica Minolta',
          model: 'bizhub C300i',
          serialNumber: 'KM300I-AO-0417',
          location: 'Recepção — Piso 1',
          contractType: 'ALUGUER',
          counterMono: 48210,
          counterColor: 19340,
          status: 'OPERACIONAL',
        },
        {
          type: 'MULTIFUNCOES',
          brand: 'Ricoh',
          model: 'IM C2500',
          serialNumber: 'RIC2500-AO-1182',
          location: 'Departamento Financeiro — Piso 2',
          contractType: 'ALUGUER',
          counterMono: 31890,
          counterColor: 9120,
          status: 'EM_REPARACAO',
        },
        {
          type: 'IMPRESSORA',
          brand: 'HP',
          model: 'LaserJet Pro M428fdw',
          serialNumber: 'HPM428-AO-3390',
          location: 'Gabinete da Direcção',
          contractType: 'MANUTENCAO',
          counterMono: 12440,
          status: 'OPERACIONAL',
        },
      ],
      contract: {
        reference: 'CT-2024-018',
        type: 'ALUGUER',
        slaLevel: 'PREMIUM',
        monthlyFee: 420000,
        includedCopies: 8000,
      },
    },
    {
      code: 'CLI-0002',
      name: 'Clínica Sagrada Esperança',
      type: 'INSTITUICAO',
      nif: '5401227845',
      contactName: 'Manuel Sebastião',
      email: 'ti@sagradaesperanca.ao',
      phone: '+244 924 552 118',
      address: 'Ilha de Luanda, Av. Murtala Mohamed',
      contact: {
        name: 'Manuel Sebastião',
        email: 'ti@sagradaesperanca.ao',
        jobTitle: 'Responsável de TI',
      },
      equipment: [
        {
          type: 'MULTIFUNCOES',
          brand: 'Kyocera',
          model: 'TASKalfa 2554ci',
          serialNumber: 'KYO2554-AO-7741',
          location: 'Secretaria Clínica',
          contractType: 'MANUTENCAO',
          counterMono: 87330,
          counterColor: 21050,
          status: 'OPERACIONAL',
        },
        {
          type: 'IMPRESSORA',
          brand: 'Brother',
          model: 'HL-L2400DW',
          serialNumber: 'BRO2400-AO-2215',
          location: 'Laboratório de Análises',
          contractType: 'MANUTENCAO',
          counterMono: 64110,
          status: 'AVARIADO',
        },
      ],
      contract: {
        reference: 'CT-2023-042',
        type: 'MANUTENCAO',
        slaLevel: 'PADRAO',
        monthlyFee: 185000,
        includedCopies: 5000,
      },
    },
    {
      code: 'CLI-0003',
      name: 'Mbala & Associados',
      type: 'EMPRESA',
      nif: '5417003391',
      contactName: 'Teresa Mbala',
      email: 'geral@mbala-associados.ao',
      phone: '+244 926 774 001',
      address: 'Talatona, Rua do Centro de Convenções',
      contact: {
        name: 'Teresa Mbala',
        email: 'teresa@mbala-associados.ao',
        jobTitle: 'Sócia-gerente',
      },
      equipment: [
        {
          type: 'MULTIFUNCOES',
          brand: 'Konica Minolta',
          model: 'bizhub 226',
          serialNumber: 'KM226-AO-5508',
          location: 'Escritório principal',
          contractType: 'ALUGUER',
          counterMono: 23470,
          status: 'OPERACIONAL',
        },
      ],
      contract: {
        reference: 'CT-2025-007',
        type: 'ALUGUER',
        slaLevel: 'PADRAO',
        monthlyFee: 95000,
        includedCopies: 2500,
      },
    },
    {
      code: 'CLI-0004',
      name: 'Colégio Novo Horizonte',
      type: 'INSTITUICAO',
      nif: '5400889123',
      contactName: 'Sílvia Domingos',
      email: 'secretaria@novohorizonte.ao',
      phone: '+244 928 330 447',
      address: 'Viana, Estrada de Catete, Km 12',
      contact: {
        name: 'Sílvia Domingos',
        email: 'secretaria@novohorizonte.ao',
        jobTitle: 'Coordenadora Pedagógica',
      },
      equipment: [
        {
          type: 'FOTOCOPIADORA',
          brand: 'Canon',
          model: 'imageRUNNER 2630i',
          serialNumber: 'CAN2630-AO-9082',
          location: 'Reprografia',
          contractType: 'ALUGUER',
          counterMono: 142900,
          status: 'OPERACIONAL',
        },
        {
          type: 'MULTIFUNCOES',
          brand: 'Xerox',
          model: 'VersaLink C405',
          serialNumber: 'XERC405-AO-3317',
          location: 'Secretaria',
          contractType: 'ALUGUER',
          counterMono: 38220,
          counterColor: 14760,
          status: 'OPERACIONAL',
        },
      ],
      contract: {
        reference: 'CT-2024-055',
        type: 'ALUGUER',
        slaLevel: 'PREMIUM',
        monthlyFee: 310000,
        includedCopies: 15000,
      },
    },
  ];

  const result: Array<{ clientId: string; userId: string; equipmentIds: string[] }> = [];

  for (const entry of clients) {
    const { contact, equipment, contract, ...clientData } = entry;

    const client = await prisma.client.upsert({
      where: { code: clientData.code },
      update: clientData,
      create: clientData,
    });

    const user = await prisma.user.upsert({
      where: { email: contact.email },
      update: { name: contact.name, clientId: client.id, role: 'CLIENTE', active: true },
      create: {
        name: contact.name,
        email: contact.email,
        passwordHash: demoHash,
        role: 'CLIENTE',
        jobTitle: contact.jobTitle,
        phone: clientData.phone,
        clientId: client.id,
      },
    });

    const equipmentIds: string[] = [];
    for (const item of equipment) {
      const record = await prisma.equipment.upsert({
        where: { serialNumber: item.serialNumber },
        update: { ...item, clientId: client.id },
        create: { ...item, clientId: client.id, installedAt: new Date('2024-03-15') },
      });
      equipmentIds.push(record.id);
    }

    await prisma.contract.upsert({
      where: { reference: contract.reference },
      update: { ...contract, clientId: client.id },
      create: {
        ...contract,
        clientId: client.id,
        startsAt: new Date('2024-01-01'),
        endsAt: new Date('2027-01-01'),
      },
    });

    result.push({ clientId: client.id, userId: user.id, equipmentIds });
  }

  return result;
}

async function seedTickets(
  clients: Array<{ clientId: string; userId: string; equipmentIds: string[] }>,
  staffUsers: Record<string, string>,
) {
  const paulo = staffUsers['paulo.ndala@ejpr-ao.com'];
  const alberto = staffUsers['alberto.cassinda@ejpr-ao.com'];

  const hoursAgo = (h: number) => new Date(Date.now() - h * 3600 * 1000);
  const hoursAhead = (h: number) => new Date(Date.now() + h * 3600 * 1000);

  const tickets = [
    {
      code: 'EJPR-2026-0001',
      clientIndex: 0,
      equipmentIndex: 1,
      subject: 'Riscos verticais em todas as cópias a cores',
      description:
        'Desde ontem que todas as impressões a cores saem com dois riscos verticais escuros do topo até ao fim da página. Nas impressões a preto o defeito não aparece. Já tentámos limpar o vidro e o problema mantém-se.',
      category: 'AVARIA',
      priority: 'ALTA',
      status: 'EM_REPARACAO',
      channel: 'PORTAL',
      assignedTo: paulo,
      createdAt: hoursAgo(20),
      slaDueAt: hoursAhead(4),
      firstResponseAt: hoursAgo(18),
      comments: [
        {
          author: paulo,
          internal: false,
          body: 'Bom dia. Pelo padrão descrito trata-se muito provavelmente da unidade de imagem do ciano. Vou passar aí hoje à tarde com a peça de substituição.',
          at: hoursAgo(18),
        },
        {
          author: paulo,
          internal: true,
          body: 'Confirmar stock da unidade de imagem CMY antes de sair. Se não houver, retirar da C308 em oficina.',
          at: hoursAgo(17),
        },
        {
          author: paulo,
          internal: false,
          body: 'Peça substituída e testes de impressão realizados. Vou deixar a monitorizar durante o dia antes de fechar o pedido.',
          at: hoursAgo(3),
        },
      ],
      events: [
        { type: 'CRIADO', message: 'Pedido registado através do portal do cliente.', at: hoursAgo(20) },
        { type: 'ATRIBUICAO', message: 'Atribuído a Paulo Ndala.', at: hoursAgo(19), actor: paulo },
        { type: 'ESTADO', message: 'Estado alterado de Aberto para Em análise.', at: hoursAgo(18), actor: paulo },
        { type: 'ESTADO', message: 'Estado alterado de Em análise para Em reparação.', at: hoursAgo(4), actor: paulo },
      ],
    },
    {
      code: 'EJPR-2026-0002',
      clientIndex: 1,
      equipmentIndex: 1,
      subject: 'Impressora do laboratório não liga',
      description:
        'A impressora do laboratório de análises deixou de ligar completamente. Já testámos noutra tomada e o cabo de alimentação de outro equipamento. Não acende qualquer luz. É urgente porque bloqueia a entrega de resultados aos doentes.',
      category: 'AVARIA',
      priority: 'CRITICA',
      status: 'ATRIBUIDO',
      channel: 'TELEFONE',
      assignedTo: alberto,
      createdAt: hoursAgo(2),
      slaDueAt: hoursAhead(2),
      firstResponseAt: hoursAgo(1),
      comments: [
        {
          author: alberto,
          internal: false,
          body: 'Recebido. Dado o carácter urgente, estou a caminho com um equipamento de substituição para garantir que não param a actividade.',
          at: hoursAgo(1),
        },
      ],
      events: [
        { type: 'CRIADO', message: 'Pedido registado por telefone pela equipa de suporte.', at: hoursAgo(2) },
        { type: 'PRIORIDADE', message: 'Prioridade definida como Crítica (actividade clínica parada).', at: hoursAgo(2) },
        { type: 'ATRIBUICAO', message: 'Atribuído a Alberto Cassinda.', at: hoursAgo(1) },
      ],
    },
    {
      code: 'EJPR-2026-0003',
      clientIndex: 3,
      equipmentIndex: 0,
      subject: 'Encravamentos frequentes na gaveta 2',
      description:
        'A fotocopiadora da reprografia encrava várias vezes por dia na gaveta 2. A gaveta 1 funciona normalmente. Com o arranque do ano lectivo temos volume muito elevado e isto está a atrasar a produção de material.',
      category: 'MANUTENCAO',
      priority: 'NORMAL',
      status: 'AGUARDA_PECA',
      channel: 'PORTAL',
      assignedTo: alberto,
      createdAt: hoursAgo(52),
      slaDueAt: hoursAhead(6),
      firstResponseAt: hoursAgo(50),
      comments: [
        {
          author: alberto,
          internal: false,
          body: 'Estive no local e confirmei o desgaste dos rolos de recolha da gaveta 2. Encomendei o kit e assim que chegar agendamos a substituição — deve chegar em dois dias úteis.',
          at: hoursAgo(40),
        },
        {
          author: alberto,
          internal: true,
          body: 'Kit encomendado ao fornecedor. Aproveitar a visita para verificar contadores das duas máquinas.',
          at: hoursAgo(40),
        },
      ],
      events: [
        { type: 'CRIADO', message: 'Pedido registado através do portal do cliente.', at: hoursAgo(52) },
        { type: 'ATRIBUICAO', message: 'Atribuído a Alberto Cassinda.', at: hoursAgo(50) },
        { type: 'ESTADO', message: 'Estado alterado para Aguarda peça (kit de rolos encomendado).', at: hoursAgo(40) },
      ],
    },
    {
      code: 'EJPR-2026-0004',
      clientIndex: 2,
      equipmentIndex: 0,
      subject: 'Pedido de toner preto — bizhub 226',
      description:
        'O painel indica nível de toner baixo. Agradecemos o envio de um toner preto para o escritório principal.',
      category: 'CONSUMIVEIS',
      priority: 'BAIXA',
      status: 'RESOLVIDO',
      channel: 'WHATSAPP',
      assignedTo: alberto,
      createdAt: hoursAgo(96),
      slaDueAt: hoursAgo(24),
      firstResponseAt: hoursAgo(94),
      resolvedAt: hoursAgo(70),
      resolutionNotes: 'Toner TN-118 entregue no escritório e instalado. Contador registado.',
      satisfactionRating: 5,
      satisfactionComment: 'Entrega rápida, como sempre.',
      comments: [
        {
          author: alberto,
          internal: false,
          body: 'Confirmado stock. Entregamos amanhã de manhã no escritório.',
          at: hoursAgo(94),
        },
      ],
      events: [
        { type: 'CRIADO', message: 'Pedido registado por WhatsApp.', at: hoursAgo(96) },
        { type: 'ESTADO', message: 'Estado alterado para Resolvido.', at: hoursAgo(70) },
        { type: 'AVALIACAO', message: 'Cliente avaliou o atendimento com 5 estrelas.', at: hoursAgo(68) },
      ],
    },
    {
      code: 'EJPR-2026-0005',
      clientIndex: 0,
      equipmentIndex: 2,
      subject: 'Configurar digitalização para pasta de rede',
      description:
        'Precisamos que a impressora do gabinete da direcção passe a digitalizar directamente para a pasta partilhada \\\\servidor\\digitalizacoes, com autenticação do domínio.',
      category: 'INSTALACAO',
      priority: 'NORMAL',
      status: 'FECHADO',
      channel: 'EMAIL',
      assignedTo: paulo,
      createdAt: hoursAgo(240),
      slaDueAt: hoursAgo(192),
      firstResponseAt: hoursAgo(236),
      resolvedAt: hoursAgo(200),
      closedAt: hoursAgo(150),
      resolutionNotes:
        'Digitalização SMB configurada e testada com a conta de serviço fornecida pelo cliente. Criados atalhos no painel para três destinos.',
      satisfactionRating: 5,
      comments: [
        {
          author: paulo,
          internal: false,
          body: 'Configuração concluída. Deixei três atalhos no painel: Direcção, Contabilidade e Arquivo. Todos testados com sucesso.',
          at: hoursAgo(200),
        },
      ],
      events: [
        { type: 'CRIADO', message: 'Pedido recebido por e-mail.', at: hoursAgo(240) },
        { type: 'ESTADO', message: 'Estado alterado para Resolvido.', at: hoursAgo(200) },
        { type: 'ESTADO', message: 'Pedido fechado após confirmação do cliente.', at: hoursAgo(150) },
      ],
    },
    {
      code: 'EJPR-2026-0006',
      clientIndex: 1,
      equipmentIndex: 0,
      subject: 'Manutenção preventiva trimestral',
      description:
        'Visita de manutenção preventiva prevista no contrato CT-2023-042 para a multifunções da secretaria clínica.',
      category: 'MANUTENCAO',
      priority: 'BAIXA',
      status: 'ABERTO',
      channel: 'LOJA',
      assignedTo: null,
      createdAt: hoursAgo(6),
      slaDueAt: hoursAhead(66),
      comments: [],
      events: [
        { type: 'CRIADO', message: 'Visita preventiva agendada a partir do contrato.', at: hoursAgo(6) },
      ],
    },
    {
      code: 'EJPR-2026-0007',
      clientIndex: 3,
      equipmentIndex: 1,
      subject: 'Cores desalinhadas nas impressões da secretaria',
      description:
        'Os documentos a cores saem com o texto ligeiramente desalinhado, como se houvesse uma sombra colorida à volta das letras.',
      category: 'AVARIA',
      priority: 'NORMAL',
      status: 'EM_ANALISE',
      channel: 'CHATBOT',
      assignedTo: paulo,
      createdAt: hoursAgo(30),
      slaDueAt: hoursAhead(18),
      firstResponseAt: hoursAgo(28),
      comments: [
        {
          author: paulo,
          internal: false,
          body: 'Esse sintoma corresponde a desalinhamento de registo das cores. Vou executar a calibração automática remotamente e envio-lhe uma página de teste para confirmar.',
          at: hoursAgo(28),
        },
      ],
      events: [
        { type: 'CRIADO', message: 'Pedido aberto a partir do assistente virtual.', at: hoursAgo(30) },
        { type: 'ATRIBUICAO', message: 'Atribuído a Paulo Ndala.', at: hoursAgo(29) },
        { type: 'ESTADO', message: 'Estado alterado para Em análise.', at: hoursAgo(28) },
      ],
    },
  ];

  let created = 0;
  for (const entry of tickets) {
    const existing = await prisma.ticket.findUnique({ where: { code: entry.code } });
    if (existing) continue;

    const client = clients[entry.clientIndex];
    const ticket = await prisma.ticket.create({
      data: {
        code: entry.code,
        subject: entry.subject,
        description: entry.description,
        category: entry.category,
        priority: entry.priority,
        status: entry.status,
        channel: entry.channel,
        clientId: client.clientId,
        equipmentId: client.equipmentIds[entry.equipmentIndex] ?? null,
        createdById: client.userId,
        assignedToId: entry.assignedTo ?? null,
        createdAt: entry.createdAt,
        slaDueAt: entry.slaDueAt,
        firstResponseAt: entry.firstResponseAt ?? null,
        resolvedAt: entry.resolvedAt ?? null,
        closedAt: entry.closedAt ?? null,
        resolutionNotes: entry.resolutionNotes ?? null,
        satisfactionRating: entry.satisfactionRating ?? null,
        satisfactionComment: entry.satisfactionComment ?? null,
      },
    });

    for (const comment of entry.comments) {
      await prisma.ticketComment.create({
        data: {
          ticketId: ticket.id,
          authorId: comment.author,
          body: comment.body,
          internal: comment.internal,
          createdAt: comment.at,
        },
      });
    }

    for (const event of entry.events) {
      await prisma.ticketEvent.create({
        data: {
          ticketId: ticket.id,
          type: event.type,
          message: event.message,
          actorId: 'actor' in event ? (event.actor as string) : null,
          createdAt: event.at,
        },
      });
    }

    created += 1;
  }
  return created;
}

async function seedPosts(authorId: string) {
  const posts = [
    {
      slug: 'cinco-sinais-de-que-a-sua-fotocopiadora-precisa-de-manutencao',
      title: 'Cinco sinais de que a sua fotocopiadora precisa de manutenção',
      excerpt:
        'Antes de parar de vez, um equipamento avisa. Saber ler estes sinais evita paragens dispendiosas no pior momento possível.',
      content:
        'Uma fotocopiadora raramente avaria sem aviso prévio. Na esmagadora maioria dos casos que chegam à nossa oficina, os sintomas estavam presentes há semanas — apenas não foram reconhecidos como tal. Conhecer estes sinais permite intervir cedo, quando a reparação ainda é simples e barata.\n\n## 1. Ruídos novos durante a impressão\n\nUm rangido agudo ao puxar o papel indica quase sempre rolos de alimentação secos ou gastos. Um som de fricção metálica aponta para rolamentos do fusor. Nenhum dos dois desaparece sozinho, e ambos evoluem para paragem completa.\n\n## 2. Encravamentos que se tornaram rotina\n\nUm encravamento ocasional é normal. Vários por dia não são. As causas mais frequentes — rolos gastos, papel húmido, guias mal ajustadas — resolvem-se em minutos se forem tratadas cedo. Ignoradas, acabam por danificar o percurso do papel.\n\n## 3. Degradação progressiva da qualidade\n\nRiscos verticais, sombras, fundo acinzentado ou toner que se solta ao toque são todos sintomas de componentes no fim de vida. A unidade de imagem e o fusor são peças de desgaste: têm um número de páginas previsto e devem ser substituídos antes de falharem.\n\n## 4. Mensagens de erro recorrentes\n\nCódigos de erro que aparecem e desaparecem depois de reiniciar o equipamento são o sinal mais subestimado de todos. Significam que um sensor ou um componente está no limite. Anote o código — é a informação mais útil que pode dar ao técnico.\n\n## 5. Consumo de toner acima do esperado\n\nSe o toner dura significativamente menos do que o rendimento indicado, algo está errado: fuga no cartucho, definições de densidade demasiado altas ou desperdício por impressões desnecessárias. Vale sempre a pena investigar.\n\n## O que fazer\n\nRegiste um pedido de assistência assim que reconhecer qualquer um destes sinais. Num contrato de manutenção, estas verificações fazem parte das visitas preventivas e o problema é normalmente detectado antes de o utilizador dar por ele.',
      tags: 'manutenção,fotocopiadoras,boas práticas',
      coverUrl: IMG.workshop,
      readingMinutes: 5,
      published: true,
      publishedAt: new Date('2026-05-12'),
    },
    {
      slug: 'comprar-ou-alugar-uma-fotocopiadora-em-angola',
      title: 'Comprar ou alugar uma fotocopiadora: o que faz sentido para a sua empresa',
      excerpt:
        'A resposta depende de três variáveis concretas — volume, horizonte temporal e capacidade de gerir consumíveis. Vejamos cada uma.',
      content:
        'É provavelmente a pergunta que mais nos fazem. Não existe uma resposta universal, mas existe um método para chegar à resposta certa para cada organização.\n\n## O que pesa realmente na decisão\n\n**Volume mensal.** Abaixo de 1.000 páginas por mês, a compra de um equipamento A4 modesto costuma ser mais económica. Entre 1.500 e 10.000 páginas, o aluguer com custo por página tende a ganhar. Acima disso, a decisão passa por uma análise de custo total detalhada.\n\n**Horizonte temporal.** Se a necessidade é de doze meses ou menos — uma obra, um projecto, uma delegação temporária — o aluguer é quase sempre a única opção racional.\n\n**Capacidade de gestão.** Comprar significa gerir stock de consumíveis, negociar reparações e absorver avarias imprevistas. Alugar transfere essa carga para o fornecedor.\n\n## O que a compra tem a seu favor\n\nO equipamento é um activo da empresa. Não há compromisso contratual. Para volumes baixos e utilização estável, o custo total ao fim de cinco anos pode ser inferior.\n\nO risco está nas avarias fora de garantia, que chegam sempre no pior momento, e na obsolescência: um equipamento comprado hoje pode não acompanhar as necessidades da empresa daqui a três anos.\n\n## O que o aluguer tem a seu favor\n\nMensalidade fixa e previsível, sem investimento inicial. Consumíveis, assistência e peças incluídos. Substituição imediata em caso de avaria prolongada. E, no fim do contrato, a possibilidade de actualizar para equipamento mais recente.\n\nO custo total pode ser superior se o volume for muito baixo — daí a importância de dimensionar correctamente.\n\n## Como decidir na prática\n\nAntes de propor qualquer solução, fazemos o levantamento do volume real dos últimos meses, dos formatos utilizados e da distribuição pelos departamentos. Só com esses dados é possível comparar cenários com honestidade — e por vezes a conclusão é que a melhor solução é mista: comprar as impressoras individuais e alugar o equipamento departamental.',
      tags: 'aluguer,gestão,custos',
      coverUrl: IMG.meeting,
      readingMinutes: 6,
      published: true,
      publishedAt: new Date('2026-04-28'),
    },
    {
      slug: 'como-reduzir-o-custo-de-impressao-da-sua-empresa',
      title: 'Sete medidas que reduzem o custo de impressão sem investimento',
      excerpt:
        'Antes de trocar de equipamento, há ganhos consideráveis a obter apenas com configuração e disciplina.',
      content:
        'A maioria das organizações que auditamos consegue reduzir entre 20% e 40% do custo de impressão sem substituir um único equipamento. As medidas abaixo estão ordenadas por relação entre esforço e impacto.\n\n## 1. Frente e verso por omissão\n\nActivar o duplex como definição padrão em todos os postos corta o consumo de papel quase a meio. É a medida com melhor retorno de todas e demora minutos a aplicar.\n\n## 2. Monocromático por omissão\n\nGrande parte da impressão a cores não é necessária. Definir o preto e branco como padrão, deixando a cor disponível para quem a escolhe explicitamente, reduz significativamente o consumo de toner de cor — o mais caro.\n\n## 3. Impressão com código de utilizador\n\nQuando cada trabalho fica associado a uma pessoa, o volume desce sozinho. Não é uma questão de vigilância, mas de responsabilização: desaparecem as impressões esquecidas na bandeja.\n\n## 4. Concentrar em equipamentos departamentais\n\nUma multifunções departamental tem custo por página muito inferior ao de várias impressoras individuais. Reduzir o número de equipamentos pequenos simplifica também a gestão de consumíveis.\n\n## 5. Escolher a gramagem certa\n\nPapel de 80 g/m² é adequado para a esmagadora maioria dos documentos internos. Gramagens superiores devem ficar reservadas para documentos externos.\n\n## 6. Digitalizar em vez de fotocopiar\n\nMuitas cópias existem apenas para arquivo. Configurar a digitalização para pasta de rede ou para e-mail elimina essas cópias por completo.\n\n## 7. Manutenção preventiva\n\nUm equipamento bem mantido consome menos toner, encrava menos e dura mais anos. O custo da preventiva é sistematicamente inferior ao custo das avarias que evita.\n\n## Medir antes e depois\n\nRegiste os contadores antes de aplicar as medidas e volte a lê-los três meses depois. Sem medição, qualquer poupança é apenas uma impressão — e nos nossos relatórios mensais de outsourcing esta é a página que os clientes leem primeiro.',
      tags: 'custos,eficiência,gestão',
      coverUrl: IMG.server,
      readingMinutes: 5,
      published: true,
      publishedAt: new Date('2026-03-19'),
    },
    {
      slug: 'toner-original-ou-compativel',
      title: 'Toner original ou compatível: o que a experiência de oficina mostra',
      excerpt:
        'A poupança na compra é real. A questão é saber quando compensa e quando sai caro.',
      content:
        'É um debate antigo e com respostas demasiado categóricas dos dois lados. A nossa posição resulta do que vemos na oficina, não de preferência comercial.\n\n## O que distingue um do outro\n\nO toner original é produzido pelo fabricante do equipamento e formulado para aquele sistema específico: granulometria, carga electrostática e ponto de fusão são calibrados em conjunto com o tambor e o fusor.\n\nO compatível é produzido por terceiros. A qualidade varia enormemente — de produtos praticamente equivalentes ao original até pó de qualidade duvidosa em invólucros mal vedados.\n\n## O que acontece quando corre mal\n\nOs problemas que mais vemos com compatíveis de má qualidade: fugas de toner que contaminam o interior do equipamento, desgaste acelerado do tambor por granulometria irregular, e toner que não funde correctamente e se solta da página.\n\nA reparação de um equipamento contaminado por uma fuga custa habitualmente mais do que a poupança acumulada de vários cartuchos.\n\n## A nossa recomendação\n\n**Use original** em equipamentos ainda em garantia, em máquinas departamentais de volume elevado e sempre que a qualidade do documento tenha impacto externo.\n\n**O compatível certificado é uma opção sensata** em impressoras individuais de volume baixo, em documentação interna e quando a diferença de custo é significativa para a operação.\n\n**Evite sempre** consumíveis sem origem identificável, independentemente do preço.\n\nOs compatíveis que fornecemos são testados previamente nos modelos a que se destinam. Não é uma garantia absoluta, mas elimina a maior parte do risco — e, quando um consumível nosso causa um problema, a responsabilidade é nossa.',
      tags: 'consumíveis,toner,qualidade',
      coverUrl: IMG.toner,
      readingMinutes: 4,
      published: true,
      publishedAt: new Date('2026-02-10'),
    },
    {
      slug: 'digitalizacao-de-arquivo-por-onde-comecar',
      title: 'Digitalização de arquivo: por onde começar sem parar o escritório',
      excerpt:
        'Converter anos de papel em arquivo digital é um projecto. Estes são os passos que evitam que fique a meio.',
      content:
        'Praticamente todas as organizações com que trabalhamos têm salas de arquivo em papel que ninguém consulta mas que ninguém se atreve a eliminar. A digitalização resolve o problema — desde que seja tratada como projecto e não como tarefa de tempos livres.\n\n## Comece pelo que é consultado\n\nO erro mais comum é começar pelo arquivo morto, que é o maior volume e o de menor valor. Comece pelos documentos que são efectivamente procurados: contratos activos, processos de pessoal, facturação do ano corrente.\n\n## Defina a nomenclatura antes de digitalizar\n\nUm arquivo digital sem regra de nomes é tão inútil como uma sala de caixas por ordenar. Defina a estrutura de pastas e o padrão de nomes — tipo de documento, data, entidade — antes de digitalizar a primeira folha.\n\n## Use o equipamento que já tem\n\nUma multifunções departamental com alimentador automático de duplo lado digitaliza dezenas de páginas por minuto em frente e verso. Para a maioria dos projectos, não é preciso comprar um digitalizador dedicado.\n\n## Digitalize com OCR\n\nUm PDF de imagem é uma fotografia: não é pesquisável. Com reconhecimento de texto activado, o mesmo documento passa a ser localizável por qualquer palavra que contenha. É a diferença entre um arquivo e um monte digital.\n\n## Estabeleça a política de eliminação\n\nDecida, com apoio jurídico, que documentos podem ser eliminados em papel após digitalização e quais têm de ser conservados no original. Sem esta decisão, acaba com dois arquivos em vez de um.\n\n## Comece pequeno\n\nEscolha uma gaveta, digitalize-a de ponta a ponta e avalie o resultado antes de escalar. Os projectos que falham são invariavelmente os que começaram por tentar fazer tudo ao mesmo tempo.',
      tags: 'digitalização,arquivo,produtividade',
      coverUrl: IMG.paper,
      readingMinutes: 4,
      published: true,
      publishedAt: new Date('2026-01-22'),
    },
  ];

  for (const post of posts) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: { ...post, authorId },
      create: { ...post, authorId },
    });
  }
  return posts.length;
}

async function main() {
  console.log('→ A povoar a base de dados da EJPR...\n');

  const settings = await seedSettings();
  console.log(`  ✓ ${settings} definições do site`);

  const services = await seedServices();
  console.log(`  ✓ ${services} serviços`);

  const brands = await seedBrands();
  console.log(`  ✓ ${Object.keys(brands).length} marcas`);

  const categories = await seedCategories();
  console.log(`  ✓ ${Object.keys(categories).length} categorias`);

  const products = await seedProducts(brands, categories);
  console.log(`  ✓ ${products} produtos`);

  const faqs = await seedFaqs();
  console.log(`  ✓ ${faqs} perguntas frequentes`);

  const testimonials = await seedTestimonials();
  console.log(`  ✓ ${testimonials} testemunhos`);

  const team = await seedTeam();
  console.log(`  ✓ ${team} membros da equipa`);

  const kb = await seedKnowledgeBase();
  console.log(`  ✓ ${kb} entradas na base de conhecimento do assistente`);

  const { adminId, adminEmail, adminPassword, generated, staffUsers } = await seedUsers();
  console.log(`  ✓ ${Object.keys(staffUsers).length + 1} utilizadores internos`);

  const posts = await seedPosts(adminId);
  console.log(`  ✓ ${posts} artigos do blog`);

  const demoHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const clients = await seedClientsAndEquipment(demoHash);
  console.log(`  ✓ ${clients.length} clientes com equipamentos e contratos`);

  const tickets = await seedTickets(clients, staffUsers);
  console.log(`  ✓ ${tickets} tickets de assistência`);

  console.log('\n──────────────────────────────────────────────────────────');
  console.log(' ACESSOS');
  console.log('──────────────────────────────────────────────────────────');
  console.log(` Administrador : ${adminEmail}`);
  if (generated) {
    console.log(` Senha gerada  : ${adminPassword}`);
    console.log('   ⚠  Guarde esta senha agora — não voltará a ser mostrada.');
    console.log('      Para definir uma senha à sua escolha, use SEED_ADMIN_PASSWORD no .env.');
  } else {
    console.log(' Senha         : a definida em SEED_ADMIN_PASSWORD');
  }
  console.log('');
  console.log(' Contas de demonstração (senha comum):');
  console.log(`   ${DEMO_PASSWORD}`);
  console.log('   gestor@ejpr-ao.com          — Gestor (CMS + gestão)');
  console.log('   paulo.ndala@ejpr-ao.com     — Técnico');
  console.log('   alberto.cassinda@ejpr-ao.com — Técnico');
  console.log('   cliente@grupokianda.ao      — Cliente (portal)');
  console.log('   ti@sagradaesperanca.ao      — Cliente (portal)');
  console.log('');
  console.log(' ⚠  Estas contas são de demonstração. Desactive-as ou altere as');
  console.log('    senhas antes de colocar o site em produção.');
  console.log('──────────────────────────────────────────────────────────\n');
}

main()
  .catch((error) => {
    console.error('Erro ao povoar a base de dados:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
