// O jogo instalado no aparelho: abre sem internet, pega a versão nova quando há rede, e guarda só o som que já tocou.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { desliga, emPartes, liga, novoContexto, TIPOS } from './pagina.js';

const SITE = new URL('../../site/', import.meta.url), test = emPartes(() => ({ timeout: 120000 }), 2);
let servidor, porta = 0, versao = 1, trava = false, pedidos = [];
const sobe = async () => {
  servidor = createServer(async (q, r) => {
    const nome = q.url.split('?')[0].slice(1) || 'index.html'; pedidos.push(nome);
    if (trava) return;   // sinal que não anda: a conexão abre e nada chega
    try {
      let d = await readFile(new URL(nome, SITE)); if (nome === 'index.html') d = d.toString().replace('<html ', `<html data-versao="${versao}" `);
      r.setHeader('content-type', TIPOS[nome.split('.').pop()] || 'text/html; charset=utf-8'); r.setHeader('cache-control', 'max-age=600'); r.end(d);   // como no GitHub Pages
    } catch { r.statusCode = 404; r.end(); }
  });
  await new Promise((ok) => servidor.listen(porta, '127.0.0.1', ok)); porta = servidor.address().port;
};
const cai = () => new Promise((ok) => { if (!servidor?.listening) return ok(); servidor.close(ok); servidor.closeAllConnections(); });

const estado = (p) => p.evaluate(() => ({ versao: document.documentElement.dataset.versao, jogo: 'jogo' in window, feitas: localStorage.getItem('elementos-teste') }));
const guardados = (p) => p.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((q) => new URL(q.url).pathname)))).flat().sort());

test('o jogo instalado abre sem internet e troca de versão com ela', async (t) => {
  // Liga aqui dentro: nas máquinas em que este teste não roda, um servidor aberto no começo do arquivo nunca fecharia.
  t.after(async () => { trava = false; await cai(); await desliga(); }); await liga(); await sobe();
  const c = await novoContexto({ viewport: { width: 320, height: 551 }, serviceWorkers: 'allow', locale: 'pt-BR' }), p = await c.newPage(), erros = [], casa = `http://127.0.0.1:${porta}/`;
  p.on('pageerror', (e) => erros.push(e.message));
  await p.goto(casa); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller);
  const cdp = await c.newCDPSession(p), { errors, url } = await cdp.send('Page.getAppManifest'); assert.match(url, /manifest\.webmanifest$/); assert.deepEqual(errors, []);
  const { installabilityErrors: falta } = await cdp.send('Page.getInstallabilityErrors'); assert.deepEqual(falta.map((e) => e.errorId).filter((e) => e !== 'in-incognito'), [], 'o Chrome aceita instalar');

  assert.deepEqual(await guardados(p), ['/', '/icones/192.png', '/icones/512.png', '/manifest.en.webmanifest', '/manifest.webmanifest'], 'nenhum som baixa sozinho');
  await p.evaluate(async () => { localStorage.setItem('elementos-teste', 'fica'); await fetch('sons/m-settlers.mp3'); });
  await p.waitForFunction(async () => !!(await caches.match('sons/m-settlers.mp3')));

  const toca = (de = 0) => p.evaluate((de) => new Promise((ok) => { const a = new Audio('sons/m-manha.mp3'); a.muted = true; a.onerror = () => ok('erro'); a.ontimeupdate = () => { if (a.currentTime > de + 0.3) { a.pause(); ok('tocou'); } }; a.onloadedmetadata = () => { if (de) a.currentTime = de; }; a.play(); }), de);
  assert.equal(await toca(), 'tocou', 'o tocador pede em pedaços, e mesmo assim a música inteira fica guardada'); await p.waitForFunction(async () => !!(await caches.match('sons/m-manha.mp3')));

  versao = 2; await p.reload(); assert.equal((await estado(p)).versao, '2', 'com rede, a versão nova vem na hora');
  await p.waitForFunction(async () => (await (await caches.match('./')).text()).includes('data-versao="2"'));

  await cai(); await p.reload(); assert.deepEqual(await estado(p), { versao: '2', jogo: true, feitas: 'fica' }, 'sem rede, abre a guardada, com o progresso');
  assert.deepEqual(await p.evaluate(async () => { const r = async (n) => { try { return (await fetch(n)).ok; } catch { return false; } }; return [await r('sons/m-settlers.mp3'), await r('sons/toque.mp3')]; }), [true, false], 'toca o som guardado; o outro falta sem quebrar');
  assert.equal(await toca(), 'tocou', 'música sem rede'); assert.equal(await toca(40), 'tocou', 'do meio em diante também');
  await p.goto('about:blank'); await p.goto(casa + '#c=estragado'); assert.equal((await estado(p)).jogo, true, 'o link também abre');

  await sobe(); trava = true; const inicio = Date.now(); await p.goto('about:blank'); await p.goto(casa); assert.equal((await estado(p)).versao, '2'); assert.ok(Date.now() - inicio < 20000, 'sinal que não anda: não espera para sempre');
  await cai(); trava = false; versao = 3; await sobe(); await p.reload(); assert.equal((await estado(p)).versao, '3');
  assert.deepEqual(erros, []); await c.close();
});
