/**
 * Gera as capturas de ecrã da prévia do site.
 * Utilização: PORT=3100 npm start   e depois   node capturas.mjs
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const BASE = process.env.E2E_BASE_URL ?? 'http://localhost:3000';
const OUT = process.env.SHOTS ?? '.previa';
const SENHA = process.env.E2E_DEMO_PASSWORD ?? 'Ejpr@2026';

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch(
  process.env.E2E_CHROMIUM ? { executablePath: process.env.E2E_CHROMIUM } : {},
);

async function capturar(page, rota, ficheiro, { completa = true, espera = 1200 } = {}) {
  await page.goto(`${BASE}${rota}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(espera);
  await page.screenshot({ path: `${OUT}/${ficheiro}.png`, fullPage: completa });
  console.log('  ✓', ficheiro, '←', rota);
}

// ── Site público, ecrã largo ───────────────────────────────────────────────
console.log('Site público (1440px):');
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

await capturar(page, '/', '01-inicio');
await capturar(page, '/sobre-nos', '02-sobre-nos');
await capturar(page, '/servicos', '03-servicos');
await capturar(page, '/servicos/assistencia-tecnica', '04-servico-detalhe');
await capturar(page, '/loja', '05-loja');
await capturar(page, '/loja/konica-minolta-bizhub-c300i', '06-produto');
await capturar(page, '/fotocopiadoras', '07-fotocopiadoras');
await capturar(page, '/consumiveis', '08-consumiveis');
await capturar(page, '/aluguer', '09-aluguer');
await capturar(page, '/suporte', '10-suporte');
await capturar(page, '/blog', '11-blog');
await capturar(page, '/blog/comprar-ou-alugar-uma-fotocopiadora-em-angola', '12-artigo');
await capturar(page, '/faq', '13-faq');
await capturar(page, '/contacto', '14-contacto');
await capturar(page, '/orcamento', '15-orcamento');

// ── Assistente virtual em conversa ─────────────────────────────────────────
console.log('Assistente virtual:');
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.click('button[aria-label="Abrir assistente virtual"]');
await page.waitForSelector('#assistente-ejpr');
await page.fill('#chat-input', 'a minha fotocopiadora está a encravar o papel');
await page.click('button[aria-label="Enviar mensagem"]');
await page.waitForTimeout(2000);
await page.screenshot({ path: `${OUT}/16-assistente.png`, fullPage: false });
console.log('  ✓ 16-assistente');

// ── Login ──────────────────────────────────────────────────────────────────
await capturar(page, '/entrar', '17-entrar', { completa: false });

// ── Portal do cliente ──────────────────────────────────────────────────────
console.log('Portal do cliente:');
await page.fill('#email', 'cliente@grupokianda.ao');
await page.fill('#password', SENHA);
await page.click('form button:has-text("Entrar")');
await page.waitForURL('**/portal', { timeout: 20000 });
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/18-portal-painel.png`, fullPage: true });
console.log('  ✓ 18-portal-painel');

await capturar(page, '/portal/tickets', '19-portal-pedidos');
await page.goto(`${BASE}/portal/tickets`, { waitUntil: 'networkidle' });
await page.click('main table a[href^="/portal/tickets/"]');
await page.waitForTimeout(1500);
await page.screenshot({ path: `${OUT}/20-portal-pedido-detalhe.png`, fullPage: true });
console.log('  ✓ 20-portal-pedido-detalhe');

await capturar(page, '/portal/tickets/novo', '21-portal-novo-pedido');
await capturar(page, '/portal/equipamentos', '22-portal-equipamentos');
await capturar(page, '/portal/contratos', '23-portal-contratos');

// ── Back-office ────────────────────────────────────────────────────────────
console.log('Back-office:');
await page.goto(`${BASE}/portal/perfil`, { waitUntil: 'networkidle' });
await page.click('button:has-text("Terminar sessão")');
await page.waitForURL('**/entrar**', { timeout: 20000 });
await page.fill('#email', 'gestor@ejpr-ao.com');
await page.fill('#password', SENHA);
await page.click('form button:has-text("Entrar")');
await page.waitForURL('**/gestao', { timeout: 20000 });
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/24-gestao-painel.png`, fullPage: true });
console.log('  ✓ 24-gestao-painel');

await capturar(page, '/gestao/tickets', '25-gestao-tickets');
await page.goto(`${BASE}/gestao/tickets`, { waitUntil: 'networkidle' });
await page.click('main table a[href^="/gestao/tickets/"]');
await page.waitForTimeout(1500);
await page.screenshot({ path: `${OUT}/26-gestao-ticket-detalhe.png`, fullPage: true });
console.log('  ✓ 26-gestao-ticket-detalhe');

await capturar(page, '/gestao/clientes', '27-gestao-clientes');
await capturar(page, '/gestao/equipamentos', '28-gestao-equipamentos');
await capturar(page, '/gestao/mensagens', '29-gestao-mensagens');
await capturar(page, '/gestao/cms/produtos', '30-cms-produtos');
await page.goto(`${BASE}/gestao/cms/produtos`, { waitUntil: 'networkidle' });
await page.click('main table a[href^="/gestao/cms/produtos/"]');
await page.waitForTimeout(1500);
await page.screenshot({ path: `${OUT}/31-cms-editar-produto.png`, fullPage: true });
console.log('  ✓ 31-cms-editar-produto');

await capturar(page, '/gestao/cms/assistente', '32-cms-assistente');
await capturar(page, '/gestao/cms/categorias', '33-cms-categorias');
await capturar(page, '/gestao/utilizadores', '34-gestao-utilizadores');
await capturar(page, '/gestao/definicoes', '35-gestao-definicoes');

// ── Telemóvel ──────────────────────────────────────────────────────────────
console.log('Telemóvel (iPhone, 390px):');
const movel = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const mpage = await movel.newPage();
await capturar(mpage, '/', '36-movel-inicio', { completa: false });
await mpage.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await mpage.click('button[aria-label="Abrir menu"]');
await mpage.waitForTimeout(600);
await mpage.screenshot({ path: `${OUT}/37-movel-menu.png` });
console.log('  ✓ 37-movel-menu');
await capturar(mpage, '/loja', '38-movel-loja', { completa: false });
await capturar(mpage, '/suporte', '39-movel-suporte', { completa: false });

await browser.close();
console.log('\nCapturas guardadas em', OUT);
