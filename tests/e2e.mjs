/**
 * Verificação ponta-a-ponta dos percursos críticos da plataforma.
 *
 * Cobre o que não se consegue garantir com verificação de tipos: autenticação,
 * separação de perfis (um cliente não vê a gestão, um técnico não vê o CMS),
 * criação de tickets e gravação de conteúdos no CMS.
 *
 * Requer a aplicação já a correr e a base de dados povoada:
 *
 *   npm run setup && npm run build && npm start
 *   npm run test:e2e
 *
 * Variáveis opcionais:
 *   E2E_BASE_URL   endereço da aplicação (por omissão http://localhost:3000)
 *   E2E_CHROMIUM   caminho para um binário do Chromium já instalado
 */

import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const BASE = process.env.E2E_BASE_URL ?? 'http://localhost:3000';
const DEMO_PASSWORD = process.env.E2E_DEMO_PASSWORD ?? 'Ejpr@2026';
const SHOTS = process.env.E2E_SHOTS ?? '.next/e2e';

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'OK  ' : 'FALHA'}  ${name}${detail ? ' — ' + detail : ''}`);
}

await mkdir(SHOTS, { recursive: true });

const browser = await chromium.launch(
  process.env.E2E_CHROMIUM ? { executablePath: process.env.E2E_CHROMIUM } : {},
);
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

// ---- Página inicial -------------------------------------------------------
await page.goto(BASE, { waitUntil: 'networkidle' });
check('Página inicial carrega', await page.locator('h1').first().isVisible());
await page.screenshot({ path: `${SHOTS}/01-home.png`, fullPage: false });

// ---- Chatbot --------------------------------------------------------------
await page.click('button[aria-label="Abrir assistente virtual"]');
await page.waitForSelector('#assistente-ejpr');
await page.fill('#chat-input', 'a minha impressora esta a encravar papel');
await page.click('button[aria-label="Enviar mensagem"]');
await page.waitForTimeout(1500);
const chatText = await page.locator('#assistente-ejpr').innerText();
check('Chatbot responde sobre encravamento', /rolos|encrava|gaveta/i.test(chatText));
await page.screenshot({ path: `${SHOTS}/02-chatbot.png` });
await page.click('#assistente-ejpr button[aria-label="Fechar"]');

// ---- Login cliente --------------------------------------------------------
await page.goto(`${BASE}/entrar`, { waitUntil: 'networkidle' });
await page.fill('#email', 'cliente@grupokianda.ao');
await page.fill('#password', DEMO_PASSWORD);
await page.click('form button:has-text("Entrar")');
await page.waitForURL('**/portal', { timeout: 20000 });
check('Login de cliente redirecciona para /portal', page.url().includes('/portal'));
const portalText = await page.locator('body').innerText();
check('Portal mostra a organização do cliente', portalText.includes('Grupo Kianda'));
await page.screenshot({ path: `${SHOTS}/03-portal.png` });

// ---- Isolamento: cliente não acede à gestão -------------------------------
await page.goto(`${BASE}/gestao`, { waitUntil: 'networkidle' });
check('Cliente é bloqueado em /gestao', !page.url().endsWith('/gestao'), `url: ${page.url()}`);

// ---- Criar ticket ---------------------------------------------------------
await page.goto(`${BASE}/portal/tickets/novo`, { waitUntil: 'networkidle' });
await page.selectOption('#category', 'AVARIA');
await page.selectOption('#priority', 'ALTA');
await page.fill('#subject', 'Teste automático — ruído anormal no fusor');
await page.fill(
  '#description',
  'Durante o teste automatizado: o equipamento faz um ruído metálico contínuo ao imprimir e as páginas saem com toner mal fixado.',
);
await page.click('main button:has-text("Registar pedido")');
await page.waitForURL(/\/portal\/tickets\/(?!novo)[^/]+/, { timeout: 20000 });
const ticketText = await page.locator('body').innerText();
const codeMatch = ticketText.match(/EJPR-\d{4}-\d{4}/);
check('Ticket criado com referência', Boolean(codeMatch), codeMatch?.[0] ?? '');
check('Ticket criado fica no estado Aberto', ticketText.includes('Aberto'));
await page.screenshot({ path: `${SHOTS}/04-ticket-cliente.png`, fullPage: false });
const ticketCode = codeMatch?.[0];

// ---- Logout ---------------------------------------------------------------
await page.click('button:has-text("Terminar sessão")');
await page.waitForURL('**/entrar**', { timeout: 20000 });
check('Terminar sessão devolve ao login', page.url().includes('/entrar'));

// ---- Login técnico --------------------------------------------------------
await page.fill('#email', 'paulo.ndala@ejpr-ao.com');
await page.fill('#password', DEMO_PASSWORD);
await page.click('form button:has-text("Entrar")');
await page.waitForURL('**/gestao', { timeout: 20000 });
check('Login de técnico entra em /gestao', page.url().endsWith('/gestao'));
await page.screenshot({ path: `${SHOTS}/05-gestao.png` });

// ---- Técnico vê o ticket do cliente --------------------------------------
await page.goto(`${BASE}/gestao/tickets`, { waitUntil: 'networkidle' });
const queueText = await page.locator('body').innerText();
check('Ticket do cliente aparece na fila da equipa', ticketCode ? queueText.includes(ticketCode) : false);

// ---- Técnico não vê o CMS (só ADMIN/GESTOR) -------------------------------
const sidebarText = await page.locator('#menu-lateral').innerText();
check('Técnico não vê o menu do CMS na barra lateral', !sidebarText.includes('Conteúdos do site'));
await page.goto(`${BASE}/gestao/cms/servicos`, { waitUntil: 'networkidle' });
check('Técnico é bloqueado no CMS', page.url().includes('sem-acesso'), `url: ${page.url()}`);

// ---- Login gestor e CMS ---------------------------------------------------
await page.goto(`${BASE}/gestao/perfil`, { waitUntil: 'networkidle' });
await page.click('button:has-text("Terminar sessão")');
await page.waitForURL('**/entrar**', { timeout: 20000 });
await page.fill('#email', 'gestor@ejpr-ao.com');
await page.fill('#password', DEMO_PASSWORD);
await page.click('form button:has-text("Entrar")');
await page.waitForURL('**/gestao', { timeout: 20000 });

await page.goto(`${BASE}/gestao/cms/servicos`, { waitUntil: 'networkidle' });
check('Gestor acede ao CMS de serviços', page.url().includes('/gestao/cms/servicos'));
const cmsText = await page.locator('body').innerText();
check('CMS lista os serviços existentes', cmsText.includes('Assistência técnica'));
await page.screenshot({ path: `${SHOTS}/06-cms.png` });

// ---- Editar conteúdo pelo CMS --------------------------------------------
await page.goto(`${BASE}/gestao/cms/faq`, { waitUntil: 'networkidle' });
await page.click('main table a[href^="/gestao/cms/faq/"]');
await page.waitForSelector('#campo-question');
const original = await page.inputValue('#campo-question');
await page.fill('#campo-question', `${original} (verificado)`);
await page.click('main button:has-text("Guardar alterações")');
await page.waitForTimeout(2500);
const savedText = await page.locator('body').innerText();
check('CMS guarda alterações', savedText.includes('Alterações guardadas'));
// Repõe o texto original para não deixar a base de dados alterada pelo teste.
await page.fill('#campo-question', original);
await page.click('main button:has-text("Guardar alterações")');
await page.waitForTimeout(2000);

// ---- Definições -----------------------------------------------------------
await page.goto(`${BASE}/gestao/definicoes`, { waitUntil: 'networkidle' });
check('Definições do site carregam', (await page.locator('body').innerText()).includes('Contactos'));

console.log('\n--- erros de consola do browser ---');
console.log(errors.length === 0 ? 'nenhum' : errors.slice(0, 10).join('\n'));

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} verificações passaram`);
if (failed.length) {
  console.log('Falhas: ' + failed.map((f) => f.name).join(' | '));
  process.exit(1);
}
