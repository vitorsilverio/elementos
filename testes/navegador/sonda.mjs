import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const caso = process.argv[2], arq = new URL(`../../site/${caso === 'lume' ? 'index' : 'vento'}.html`, import.meta.url);
const s = createServer(async (q, r) => { if (q.url.startsWith('/sons')) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(await readFile(arq)); });
await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
const nav = await chromium.launch({ channel: 'chrome' });
let fotos = 0;
for (const [altura, lento] of [[640, 1], [560, 1], [640, 6], [500, 1]]) {
  const c = await nav.newContext({ viewport: { width: 319, height: altura }, deviceScaleFactor: 3.39, isMobile: true, hasTouch: true, locale: 'pt-BR', userAgent: 'Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36' });
  const p = await c.newPage(); const erros = [];
  p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && erros.push(m.text().slice(0, 200)));
  await p.goto(`http://127.0.0.1:${s.address().port}/`);
  await p.waitForFunction(() => 'jogo' in window);
  await p.evaluate(() => { for (const k of jogo.CAPITULOS) for (const f of k.fases.slice(0, 2)) jogo.placar.grava(f, { tempo: 9, material: 9 }); });
  if (lento > 1) { const d = await c.newCDPSession(p); await d.send('Emulation.setCPUThrottlingRate', { rate: lento }); }
  const estado = async (nome) => {
    const e = await p.evaluate(() => new Promise((ok) => {
      const t0 = performance.now(), tk = jogo.tk; let n = 0; const f = () => { n++; performance.now() - t0 < 2500 ? requestAnimationFrame(f) : ok({ tela: document.body.dataset.tela, lume: document.body.hasAttribute('data-lume'), escala: window.jogo.lume?.escala, apertado: 'apertado' in document.body.dataset, H: jogo.H, msQuadro: Math.round((performance.now() - t0) / n), passos: jogo.tk - tk, alvo: document.getElementById('alvo').textContent, palco: [...'xywh'].length && (({ width, height }) => [Math.round(width), Math.round(height)])(document.getElementById('palco').getBoundingClientRect()) }); }; requestAnimationFrame(f); }));
    console.log(altura, 'x' + lento, nome, JSON.stringify(e), erros.splice(0).join(' | '));
  };
  const foto = async (nome) => { if (fotos++ > 7) return; const b = await p.screenshot({ type: 'jpeg', quality: 45, scale: 'css', timeout: 60000 }); console.log('FOTO', `${altura}-${lento}-${nome}`, b.toString('base64')); };
  try {
    await estado('menu'); if (lento === 1 && altura === 640) await foto('menu');
    await p.tap('#vercap', { timeout: 15000 }); await estado('capitulos'); if (altura === 640) await foto('capitulos');
    await p.tap('#cartoes button >> nth=0', { timeout: 15000 }); await estado('capitulo'); if (altura === 640) await foto('capitulo');
    await p.tap('#fases button >> nth=2', { timeout: 15000 }); await estado('fase'); await foto('fase');
    if (lento > 1) for (let k = 0; k < 4; k++) await estado('fase, depois');
  } catch (e) { console.log(altura, 'x' + lento, 'FALHOU', e.message.slice(0, 600)); await foto('falha').catch(() => {}); }
  await c.close();
}
await nav.close(); s.close();
