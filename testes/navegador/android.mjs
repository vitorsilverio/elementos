import { _android } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const adb = (...a) => execFileSync(process.env.ANDROID_HOME + '/platform-tools/adb', a, { maxBuffer: 5e7 });
const s = createServer(async (q, r) => { if (q.url.startsWith('/sons')) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(await readFile(new URL(q.url.startsWith('/novo') ? '../../site/novo.html' : '../../site/index.html', import.meta.url))); });
await new Promise((ok) => s.listen(8123, '127.0.0.1', ok));
adb('reverse', 'tcp:8123', 'tcp:8123');
const [d] = await _android.devices(); console.log(d.model(), d.serial()); d.setDefaultTimeout(60000);
const foto = async (nome) => { const b = await d.screenshot(); const { execSync } = await import('node:child_process'); (await import('node:fs')).writeFileSync('/tmp/f.png', b); execSync('convert /tmp/f.png -resize 320x -quality 45 /tmp/f.jpg'); console.log('FOTO', nome, (await readFile('/tmp/f.jpg')).toString('base64')); };
console.log(String(adb("shell", "pm", "list", "packages")).split("\n").filter((x) => /chrom|webv/.test(x)).join(" "));
for (const caminho of ['/', '/novo']) {
  adb('shell', 'am', 'force-stop', 'org.chromium.webview_shell');
  adb('shell', 'am', 'start', '-n', 'org.chromium.webview_shell/.WebViewBrowserActivity', '-a', 'android.intent.action.VIEW', '-d', `http://127.0.0.1:8123${caminho}`);
  await new Promise((ok) => setTimeout(ok, 6000));
  const v = await d.webView({ pkg: 'org.chromium.webview_shell' }), p = await v.page(); const erros = [];
  p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && erros.push(m.text().slice(0, 160)));
  if (!p.url().includes('8123')) await p.goto(`http://127.0.0.1:8123${caminho}`);
  await p.waitForFunction(() => 'jogo' in window);
  console.log(caminho, await p.evaluate(() => [navigator.userAgent, innerWidth, innerHeight, devicePixelRatio].join(' ')));
  await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'), x = g && g.getExtension('WEBGL_debug_renderer_info'); return g ? [x && g.getParameter(x.UNMASKED_RENDERER_WEBGL), g.getParameter(g.MAX_TEXTURE_IMAGE_UNITS)].join(' ') : 'sem webgl'; }).then((x) => console.log(caminho, x));
  const estado = async (nome) => {
    const e = await p.evaluate(() => new Promise((ok) => { const t0 = performance.now(), tk = jogo.tk; let n = 0; const f = () => { n++; performance.now() - t0 < 2500 ? requestAnimationFrame(f) : ok({ tela: document.body.dataset.tela, lume: document.body.hasAttribute('data-lume'), escala: jogo.lume?.escala, codigo: jogo.lume?.codigo, apertado: 'apertado' in document.body.dataset, H: jogo.H, ms: Math.round((performance.now() - t0) / n), passos: jogo.tk - tk, alvo: document.getElementById('alvo').textContent }); }; requestAnimationFrame(f); }));
    console.log(caminho, nome, JSON.stringify(e), erros.splice(0).join(' | ').slice(0, 900));
  };
  try {
    await estado('menu'); await foto('menu');
    for (const [nome, q] of [['capitulos', '#vercap'], ['capitulo', '#cartoes button >> nth=0'], ['fase', '#fases button >> nth=2']]) {
      const r = await p.evaluate((s) => { const [a, b] = s.split(' >> nth='), e = document.querySelectorAll(a)[+b || 0].getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, q);
      await p.touchscreen.tap(...r).catch(async () => { await p.evaluate((s) => { const [a, b] = s.split(' >> nth='); document.querySelectorAll(a)[+b || 0].click(); }, q); console.log('clique por código'); });
      await estado(nome); await foto(nome);
    }
    for (let k = 0; k < 3; k++) await estado('fase, depois'); await foto('fase-depois');
  } catch (e) { console.log(caminho, 'FALHOU', e.message.slice(0, 500)); await foto('falha'); }
}
await d.close(); s.close(); process.exit(0);
