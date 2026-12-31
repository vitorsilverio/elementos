import { chromium } from 'playwright-core'; import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises';
const s = createServer(async (q, r) => { if (q.url.startsWith('/sons')) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(await readFile(new URL('../../site/diag.html', import.meta.url))); });
await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
const nav = await chromium.launch({ channel: 'chrome' });
for (const limite of [0, 8]) {
  const c = await nav.newContext({ viewport: { width: 319, height: 612 }, deviceScaleFactor: 3.39, isMobile: true, hasTouch: true });
  const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
  if (limite) await p.addInitScript(() => { const P = WebGLRenderingContext.prototype, a = P.activeTexture, g = P.getParameter, e = P.getError; let ruim = 0; P.activeTexture = function (u) { if (u >= this.TEXTURE0 + 8) { ruim = 1280; return; } a.call(this, u); }; P.getParameter = function (k) { return k === this.MAX_TEXTURE_IMAGE_UNITS || k === this.MAX_COMBINED_TEXTURE_IMAGE_UNITS ? 8 : g.call(this, k); }; P.getError = function () { const r = ruim || e.call(this); ruim = 0; return r; }; });
  await p.goto(`http://127.0.0.1:${s.address().port}/`);
  await p.waitForFunction(() => /Pronto/.test(document.getElementById('dl').textContent), null, { timeout: 90000 }).catch((e) => console.log('FALHOU', e.message));
  console.log('LIMITE', limite, '\n' + await p.evaluate(() => document.getElementById('dl').textContent));
  const b = await p.screenshot({ type: 'jpeg', quality: 60, scale: 'css' }); console.log('FOTO', 'diag' + limite, b.toString('base64')); await c.close();
}
await nav.close(); s.close();
