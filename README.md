# EJPR — Especialistas em Fotocopiadoras e Impressoras

Plataforma digital da EJPR: site institucional multipágina, catálogo de produtos,
portal do cliente com sistema de tickets de assistência técnica, back-office com
CMS e assistente virtual de apoio.

**Empresa:** venda, aluguer, manutenção e reparação de fotocopiadoras e impressoras
em Angola.
Av. Fidel de Castro, Via Expressa, Paragem da Mutamba, Luanda ·
+244 933 638 799 · info@ejpr-ao.com

---

## Índice

- [O que está incluído](#o-que-está-incluído)
- [Arranque rápido](#arranque-rápido)
- [Contas de acesso](#contas-de-acesso)
- [Estrutura do projecto](#estrutura-do-projecto)
- [Como funciona o sistema de tickets](#como-funciona-o-sistema-de-tickets)
- [Como funciona o assistente virtual](#como-funciona-o-assistente-virtual)
- [Gerir os conteúdos (CMS)](#gerir-os-conteúdos-cms)
- [Segurança](#segurança)
- [Testes](#testes)
- [Colocar em produção](#colocar-em-produção)
- [Por fazer antes do lançamento](#por-fazer-antes-do-lançamento)

---

## O que está incluído

### Site público (16 páginas)

| Página | Endereço | Conteúdo |
| --- | --- | --- |
| Início | `/` | Destaque, serviços, catálogo, processo, testemunhos, blog, FAQ |
| Sobre nós | `/sobre-nos` | História, missão, valores, percurso, equipa |
| Serviços | `/servicos` + `/servicos/[slug]` | 8 serviços com página própria |
| Loja | `/loja` + `/loja/[slug]` | Catálogo com pesquisa e filtros por tipo, categoria e marca |
| Fotocopiadoras | `/fotocopiadoras` | Guia de dimensionamento e equipamentos |
| Consumíveis | `/consumiveis` | Toners, peças e papel |
| Aluguer | `/aluguer` | Condições, planos de SLA e simulador de proposta |
| Suporte | `/suporte` | Guias de resolução de problemas e pedido de assistência |
| Blog | `/blog` + `/blog/[slug]` | Artigos técnicos |
| FAQ | `/faq` | Perguntas agrupadas por categoria |
| Contacto | `/contacto` | Formulário, mapa, contactos e horário |
| Orçamento | `/orcamento` | Formulário de qualificação em duas etapas |
| Legais | `/privacidade`, `/termos`, `/mapa-do-site` | |

Inclui `sitemap.xml`, `robots.txt` e dados estruturados (`LocalBusiness`,
`Product`, `BlogPosting`, `FAQPage`) para pesquisa.

### Portal do cliente (`/portal`)

- Painel com indicadores do parque e dos pedidos em curso
- Abertura e acompanhamento de pedidos de assistência, com SLA e cronologia
- Conversa com a equipa técnica dentro de cada pedido
- Parque de equipamentos com contadores e histórico de intervenções
- Contratos activos
- Perfil, alteração de senha e sessões activas

### Back-office (`/gestao`)

- Painel de operação: fila por SLA, tickets por atribuir, fora de prazo
- Gestão completa de tickets: atribuição, prioridade, estados, notas internas
- Registo de pedidos recebidos por telefone, e-mail, WhatsApp ou na loja
- Clientes, equipamentos e contratos
- Caixa de mensagens do site, com conversão de mensagem em ticket
- CMS: serviços, produtos, categorias, marcas, blog, FAQ, testemunhos, equipa
- Base de conhecimento do assistente virtual
- Utilizadores e definições do site
- Registo de auditoria das alterações

### Assistente virtual

Widget disponível em todas as páginas públicas, com base de conhecimento
editável, respostas rápidas encadeadas, encaminhamento para as páginas certas e
escalada para a equipa quando não sabe responder.

---

## Arranque rápido

Requisitos: **Node.js 20+** e npm.

```bash
git clone https://github.com/am26dev/ejpr.git
cd ejpr
npm install

cp .env.example .env
# Gere um segredo e coloque-o em AUTH_SECRET:
openssl rand -base64 48

npm run setup     # gera o cliente Prisma, cria a base de dados e povoa-a
npm run dev       # http://localhost:3000
```

O comando `npm run setup` imprime no fim as credenciais de acesso.

### Comandos

| Comando | Efeito |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Compilação para produção |
| `npm start` | Servidor de produção |
| `npm run typecheck` | Verificação de tipos |
| `npm run setup` | Prepara a base de dados de raiz e povoa-a |
| `npm run db:seed` | Repõe os conteúdos (idempotente) |
| `npm run db:reset` | **Apaga** a base de dados e recria-a |
| `npm run db:studio` | Interface visual da base de dados |
| `npm run test:e2e` | Testes ponta-a-ponta (ver [Testes](#testes)) |

---

## Contas de acesso

O **administrador** é criado com a senha definida em `SEED_ADMIN_PASSWORD`. Se
essa variável estiver vazia, o seed gera uma senha aleatória e imprime-a **uma
única vez** — guarde-a nesse momento.

As restantes contas são de **demonstração**, com a senha comum `Ejpr@2026`:

| E-mail | Perfil | Acesso |
| --- | --- | --- |
| `admin@ejpr-ao.com` | Administrador | Tudo |
| `gestor@ejpr-ao.com` | Gestor | Back-office + CMS + utilizadores |
| `paulo.ndala@ejpr-ao.com` | Técnico | Tickets, clientes e equipamentos |
| `alberto.cassinda@ejpr-ao.com` | Técnico | Idem |
| `cliente@grupokianda.ao` | Cliente | Portal do Grupo Kianda |
| `ti@sagradaesperanca.ao` | Cliente | Portal da Clínica Sagrada Esperança |

> **Antes de ir para produção**, desactive ou elimine as contas de demonstração
> em `/gestao/utilizadores` e altere a senha do administrador.

### Perfis e permissões

| | Portal | Tickets | Clientes | CMS | Utilizadores |
| --- | :-: | :-: | :-: | :-: | :-: |
| **Administrador** | — | ✓ | ✓ | ✓ | ✓ |
| **Gestor** | — | ✓ | ✓ | ✓ | ✓ |
| **Técnico** | — | ✓ | ✓ | — | — |
| **Cliente** | ✓ | só os seus | — | — | — |

---

## Estrutura do projecto

```
prisma/
  schema.prisma          Modelo de dados
  seed.ts                Conteúdos e dados de demonstração
public/imagens/          Ilustrações da marca (substituir por fotografias)
src/
  app/
    (site)/              Site público
    portal/              Portal do cliente
    gestao/              Back-office e CMS
    api/chat/            Endpoint do assistente virtual
    entrar/, sem-acesso/ Autenticação
  components/
    site/                Cabeçalho, rodapé, cartões, secções
    forms/               Formulários (componentes de cliente)
    dashboard/           Estrutura e peças das áreas reservadas
    cms/                 Formulário genérico do CMS
    chat/                Widget do assistente
    ui/                  Botões, etiquetas, contentores
  lib/
    actions/             Server actions (público, auth, tickets, CMS, admin)
    cms/                 Configuração declarativa dos recursos do CMS
    auth.ts, session.ts  Sessões e controlo de acesso
    tickets.ts           Numeração, SLA e transições de estado
    chatbot.ts           Motor de correspondência de intenções
    constants.ts         Estados, prioridades, perfis e respectivas etiquetas
  middleware.ts          Protecção das rotas reservadas
tests/e2e.mjs            Testes ponta-a-ponta
```

### Decisões técnicas

**Next.js 15 (App Router) + TypeScript + Tailwind CSS 4 + Prisma.** Server
Components para a leitura de dados e Server Actions para a escrita, o que evita
uma camada de API só para os formulários.

**SQLite por omissão.** O projecto arranca sem infraestrutura. Como o SQLite não
suporta `enum`, `Json` nem listas escalares, esses campos são `String` validados
em código através de `src/lib/constants.ts` — o que torna a migração para
PostgreSQL uma troca de duas linhas.

**Sessões próprias em vez de uma biblioteca de autenticação.** O cookie
transporta um JWT assinado (verificado no middleware, que corre no Edge), mas a
sessão só é aceite enquanto existir a linha correspondente na tabela `Session`.
É isso que permite revogar acessos de imediato ao alterar uma senha ou desactivar
uma conta.

**Conteúdo do CMS nunca é injectado como HTML.** Textos editáveis são convertidos
em elementos React, não passados a `dangerouslySetInnerHTML` — caso contrário,
quem edita conteúdos poderia introduzir XSS armazenado.

---

## Como funciona o sistema de tickets

**Referência.** Formato `EJPR-ANO-NNNN`, com numeração reiniciada a cada ano.

**Estados e transições permitidas** (`src/lib/tickets.ts`):

```
ABERTO ─→ ATRIBUIDO ─→ EM_ANALISE ─→ EM_REPARACAO ─→ RESOLVIDO ─→ FECHADO
                   ↘ AGUARDA_PECA ↗
                   ↘ AGUARDA_CLIENTE ↗
```

Qualquer estado em curso pode passar a `CANCELADO`. As transições são validadas
no servidor: o formulário só oferece as opções válidas e a server action rejeita
as restantes.

**SLA.** O prazo é calculado a partir da prioridade e recalculado se esta mudar:

| Prioridade | Prazo |
| --- | --- |
| Crítica | 4 h |
| Alta | 24 h |
| Normal | 48 h |
| Baixa | 72 h |

Os painéis mostram o estado do SLA (dentro do prazo, a expirar, fora do prazo,
cumprido).

**Notas internas.** A equipa pode registar notas que não saem da base de dados
para o portal do cliente — a consulta feita no portal filtra-as na origem, não
apenas na apresentação.

**Cronologia.** Cada alteração de estado, atribuição, mensagem e avaliação fica
registada em `TicketEvent`.

---

## Como funciona o assistente virtual

Cada entrada da base de conhecimento (`/gestao/cms/assistente`) tem:

- **Intenção** — identificador único, usado para encadear conversas
- **Padrões** — palavras e expressões que a activam, separadas por vírgulas
- **Resposta** — texto com `**negrito**` e listas com `•`
- **Respostas rápidas** — botões sugeridos, no formato `Texto: intencao_destino`
- **Prioridade** — critério de desempate

A correspondência (`src/lib/chatbot.ts`) pontua cada entrada: uma expressão de
várias palavras vale 6, uma palavra isolada vale 3, e uma correspondência
parcial vale 1. As palavras isoladas são comparadas pelo **radical**, para que
"encravar" corresponda a "encrava" — sem isso, uma palavra genérica como "papel"
ganhava a uma específica como "encravar" e a resposta saía errada.

Quando nada corresponde, o assistente diz que não sabe e encaminha para a equipa,
marcando a conversa como escalada. As transcrições ficam guardadas para permitir
identificar perguntas recorrentes sem resposta.

---

## Gerir os conteúdos (CMS)

Os recursos editáveis estão declarados em `src/lib/cms/resources.ts`: cada um
descreve os seus campos e colunas, e as páginas do back-office e a validação são
geradas a partir daí. Acrescentar um novo tipo de conteúdo é acrescentar uma
entrada nesse ficheiro e o delegado correspondente em `src/lib/actions/cms.ts`.

Campos guardados como JSON são editados em texto simples, uma entrada por linha:

- **Pontos-chave** dos serviços: uma frase por linha
- **Ficha técnica** dos produtos: `Etiqueta: valor`
- **Respostas rápidas** do assistente: `Texto do botão: intencao_destino`

As alterações são reflectidas no site público em poucos minutos (as páginas são
revalidadas de 5 em 5 minutos e imediatamente após cada gravação).

---

## Segurança

- Senhas com **bcrypt** (12 rondas); nunca guardadas em texto simples
- Sessões com validade de 8 horas, revogáveis; alterar a senha ou desactivar uma
  conta termina de imediato todas as sessões abertas
- Cookie `httpOnly`, `sameSite=lax` e `secure` em produção
- Autorização verificada **em cada página e em cada server action** — o
  middleware é apenas a primeira barreira
- Clientes só acedem a dados da sua organização; a verificação é feita na
  consulta, não na apresentação
- Validação de todas as entradas com **zod**
- Campos-armadilha nos formulários públicos contra robôs de spam
- Mensagens de login genéricas, para não permitir enumerar contas válidas
- Cabeçalhos `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` e
  `Permissions-Policy`
- Áreas reservadas e API excluídas da indexação
- Registo de auditoria das alterações de conteúdo e de contas

---

## Testes

`npm run typecheck` cobre a verificação de tipos. Os percursos que os tipos não
garantem — autenticação, separação de perfis, criação de tickets e gravação no
CMS — são cobertos pelos testes ponta-a-ponta:

```bash
npm run build && npm start          # num terminal
npm run test:e2e                    # noutro
```

São 16 verificações, incluindo: um cliente é bloqueado em `/gestao`, um técnico é
bloqueado no CMS, um ticket criado no portal aparece na fila da equipa, e as
alterações do CMS são efectivamente gravadas.

Variáveis opcionais: `E2E_BASE_URL`, `E2E_CHROMIUM`, `E2E_DEMO_PASSWORD`.

---

## Colocar em produção

### 1. Base de dados

Para produção recomenda-se PostgreSQL. Em `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

E no `.env`:

```
DATABASE_URL="postgresql://utilizador:senha@host:5432/ejpr?schema=public"
```

Depois: `npx prisma db push && npm run db:seed`.

### 2. Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | :-: | --- |
| `DATABASE_URL` | ✓ | Ligação à base de dados |
| `AUTH_SECRET` | ✓ | Segredo de assinatura das sessões (≥ 32 caracteres) |
| `NEXT_PUBLIC_SITE_URL` | ✓ | URL público, usado em metadados e sitemap |
| `NEXT_PUBLIC_WHATSAPP` | | Número de WhatsApp (só dígitos) |
| `SEED_ADMIN_EMAIL` | | E-mail do administrador criado pelo seed |
| `SEED_ADMIN_PASSWORD` | | Senha inicial do administrador |

### 3. Alojamento

Qualquer plataforma com suporte a Node.js 20+ (Vercel, Railway, Render, VPS).

```bash
npm ci && npm run build && npm start
```

Servir sempre por **HTTPS** — o cookie de sessão é marcado `secure` em produção.

---

## Por fazer antes do lançamento

- [ ] Definir `AUTH_SECRET` com um valor gerado aleatoriamente
- [ ] Alterar a senha do administrador
- [ ] Desactivar ou eliminar as contas de demonstração
- [ ] Substituir os clientes, equipamentos e tickets de demonstração por dados reais
- [ ] Substituir as ilustrações de `public/imagens` por fotografias reais da EJPR
      (equipa, loja, oficina, equipamentos) e as imagens dos produtos, através do CMS
- [ ] Confirmar contactos, horários e redes sociais em `/gestao/definicoes`
- [ ] Rever os textos legais em `/privacidade` e `/termos` com apoio jurídico
- [ ] Confirmar preços e disponibilidade do catálogo
- [ ] Migrar para PostgreSQL e configurar cópias de segurança
- [ ] Ligar um domínio com HTTPS e submeter o `sitemap.xml` ao Google Search Console

---

© EJPR — Especialistas em Fotocopiadoras e Impressoras
