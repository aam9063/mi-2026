// Dibuja la miniatura de cada edificio para las tarjetas. Necesita Playwright: npm i -D playwright && npx playwright install chromium
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const page = `<!doctype html><style>@font-face{font-family:'Anek Latin';src:url('/fonts/anek-latin.woff2');font-weight:100 800;font-stretch:75% 125%}</style><script type="module" src="/src/city/miniatura.js"></script>`;
const server = await createServer({ root, configFile: false, appType: 'custom', logLevel: 'error', server: { port: 4399 },
  plugins: [{ name: 'mini', configureServer: (s) => () => s.middlewares.use((req, res) => { res.setHeader('content-type', 'text/html'); s.transformIndexHtml('/', page).then((h) => res.end(h)); }) }] });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const tab = await browser.newPage();
tab.on('pageerror', (e) => console.error(e.message));
await tab.goto('http://localhost:4399/');
await tab.waitForFunction(() => window.ids, null, { timeout: 45000 });
await mkdir(`${root}/src/assets/edificios`, { recursive: true });
const ids = await tab.evaluate(() => window.ids);
for (const id of ids) {
  const url = await tab.evaluate((i) => window.draw(i), id);
  await sharp(Buffer.from(url.split(',')[1], 'base64')).trim().webp({ quality: 88 }).toFile(`${root}/src/assets/edificios/${id}.webp`);
}
await browser.close(); await server.close();
console.log(`${ids.length} miniaturas.`);
