// Abre o jogo num navegador de verdade (o Chrome que já está na máquina) e mede o que ele desenhou.
// O jsdom dos outros testes não calcula posição nem tamanho: tudo o que é de tela mora aqui.
import { test } from 'node:test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium, webkit, firefox } from 'playwright-core';

const SITE = process.env.SITE || new URL('../../site/index.html', import.meta.url);
const NAVEGADOR = process.env.NAVEGADOR || 'chrome';

// Largura e altura da página em px de CSS, já sem as barras do navegador.
export const TAMANHOS = {
  'celular em pé com as barras do navegador': [320, 551],   // o aparelho em que o jogo mais é jogado: é a tela principal
  'celular estreito em pé': [320, 568],       // também é um celular grande com a tela ampliada nas configurações
  'celular em pé': [360, 640],
  'celular alto em pé': [412, 780],
  'celular estreito deitado': [568, 256],
  'celular deitado': [740, 300],
  'celular deitado com duas barras': [616, 226],   // a página dentro de outro aplicativo
  'tablet em pé': [768, 954],
  'tablet deitado': [1024, 698],
  computador: [1366, 650],
  monitor: [1920, 950],
};

export const TIPOS = { mp3: 'audio/mpeg', png: 'image/png', js: 'text/javascript', webmanifest: 'application/manifest+json' };
let servidor, navegador;
export async function liga() {
  servidor = createServer(async (q, r) => {
    const arquivo = q.url.match(/^\/(sons|icones)\/[a-z0-9-]+\.(mp3|png)$|^\/(manifest\.webmanifest|sw\.js)$/)?.[0];
    r.setHeader('content-type', TIPOS[arquivo?.split('.').pop()] || 'text/html; charset=utf-8'); r.end(await readFile(arquivo ? new URL(`../../site${arquivo}`, import.meta.url) : SITE));
  });
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  navegador = await ({ webkit, firefox }[NAVEGADOR] || chromium).launch(NAVEGADOR === 'chrome' ? { channel: 'chrome' } : {});
}
export const novoContexto = (o) => navegador.newContext(o);
export async function desliga() { await navegador?.close(); servidor?.close(); }

export async function abre([width, height], { preparo, firme, ...opcoes } = {}) {   // preparo: roda na página antes do jogo
  const contexto = await navegador.newContext({ viewport: { width, height }, hasTouch: width < 1200, locale: 'pt-BR', serviceWorkers: 'block', ...opcoes });
  const p = await contexto.newPage(), erros = [];
  if (preparo) await p.addInitScript(preparo);
  if (firme) await p.addInitScript(() => { let t = 0; const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => r(() => f(t += 16.7)); performance.now = () => t; });   // relógio de 60 quadros: a máquina de teste, lenta, faria o Lume sair
  p.on('pageerror', (e) => erros.push(e.message));
  await p.goto(`http://127.0.0.1:${servidor.address().port}/`);
  await p.evaluate(() => document.fonts.ready);
  p.erros = erros;
  p.morta = !(await p.evaluate(() => 'jogo' in window));   // a página quebrou antes de começar
  p.fecha = () => contexto.close();
  p.gira = async (tamanho) => { await p.setViewportSize({ width: tamanho[0], height: tamanho[1] }); await assenta(p); };
  return p;
}
// No GitHub os testes de tela se dividem em máquinas ao mesmo tempo: PARTE=2/3 roda um teste em cada três, a partir do segundo.
const [PARTE, PARTES] = (process.env.PARTE || '1/1').split('/').map(Number);
export const emPartes = (opcoes, vez = 0) => (nome, f) => { if (vez++ % PARTES === PARTE - 1) test(nome, opcoes(nome), f); };

// Dois quadros desenhados: o observador de tamanho e a primeira pintura já rodaram.
export const assenta = (p) => p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 30)))));

// Todas as telas do jogo, montadas direto, sem jogar. As fases vêm da própria página: capítulo novo entra sozinho.
export async function telas(p) {
  const fases = await p.evaluate(() => jogo.CAPITULOS.filter((c) => c.fases.length).map((c) => [c.id, c.fases.length]));
  const [cap] = fases[0];
  return [
    { nome: 'início', vai: () => p.evaluate(() => jogo.vai('menu')) },
    ...[['capítulos', 'capitulos'], ['opções', 'opcoes'], ['créditos', 'creditos'], ['apoio', 'apoio'], ['conquistas', 'conquistas']].map(([nome, id]) => ({ nome, vai: () => p.evaluate((id) => jogo.vai(id), id) })),
    ...fases.map(([c]) => ({ nome: `capítulo ${c}`, vai: () => p.evaluate((c) => jogo.vai('capitulo', jogo.CAPITULOS.find((k) => k.id === c)), c) })),
    ...fases.flatMap(([c, n]) => Array.from({ length: n }, (_, k) => ({ nome: `fase ${c} ${k + 1}`, jogavel: true, vai: () => fase(p, c, k + 1) }))),
    { nome: 'modo livre', jogavel: true, vai: () => livre(p) },
    ...['agua', 'luz'].map((g) => ({ nome: `menu do modo livre, ${g}`, vai: () => menuLivre(p, g) })),
    { nome: 'compartilhar', vai: async () => { await livre(p); await p.evaluate(() => { jogo.limpa(); jogo.livre.poeObj({ t: 'sino', x: 60, y: 80 }); jogo.livre.compartilha(); }); } },
    { nome: 'trocar de criação', vai: async () => { await fase(p, cap, 1); await p.evaluate(() => { jogo.J.tocou = true; const l = jogo.livre; location.hash = '#c=' + l.texto(l.serializa({ linhas: 1, cel: new Uint8Array(jogo.W).fill(1), coisas: [] })); }); await p.waitForSelector('#troca:not([hidden])', { state: 'attached' }); } },
    { nome: 'bestiário', vai: () => p.evaluate(() => jogo.vai('bestiario')) },
    { nome: 'bestiário, ficha aberta', vai: () => p.evaluate(() => { jogo.placar.anota('e', ['agua']); jogo.vai('bestiario'); document.getElementById('b-agua').click(); }) },
    { nome: 'conquistas, com tudo achado', vai: () => p.evaluate(() => { const s = jogo.surpresas; s.ganhas.s.push(...s.segredos().map((k) => k[0])); s.ganhas.c.push(...jogo.CAPITULOS.map((c) => c.id), 'tudo'); jogo.vai('conquistas'); }) },
    { nome: 'dica', vai: async () => { await fase(p, cap, 1); await p.evaluate(() => document.getElementById('ajuda').click()); } },
    { nome: 'vitória', vai: () => fim(p, cap, 1, 'ganhou') },
    { nome: 'derrota', vai: () => fim(p, cap, 1, 'perdeu') },
  ];
}
export async function livre(p) {            // como o jogador: só se chega nela pelo início, e o histórico precisa acompanhar
  await p.evaluate(() => jogo.vai('menu')); await p.waitForFunction(() => !history.state?.nivel);
  await p.evaluate(() => jogo.vai('livre'));
}
export async function menuLivre(p, grupo) {
  await livre(p); await p.evaluate((g) => { document.getElementById('abremenu').click(); document.getElementById('g-' + g).click(); }, grupo);
}
export const fase = (p, cap, n) => p.evaluate(([c, n]) => jogo.vai('fase', jogo.acha(c, n)), [cap, n]);
// Tela pequena demais para o dedo: o jogo para e pede para virar o aparelho.
const pausada = (p) => p.evaluate(() => 'apertado' in document.body.dataset);
export async function fim(p, cap, n, qual) {
  await fase(p, cap, n);
  await p.evaluate((qual) => {
    const { J, placar } = jogo;
    if (qual === 'ganhou') placar.grava(J.def, { tempo: 12, material: 40 });
    J.fim = qual; J.motivo = 'Acabou o material'; J.depois = 200;
  }, qual);
  if (!(await pausada(p))) await p.waitForSelector('#fim:not([hidden])', { state: 'attached' });
}

// Mede a tela atual. Tudo em px de CSS.
export const mede = (p) => p.evaluate(() => {
  const L = innerWidth, A = innerHeight, r1 = (v) => Math.round(v * 10) / 10;
  const corta = (e) => {                      // o pedaço do elemento que sobra depois do que o esconde
    const r = e.getBoundingClientRect(); let [x0, y0, x1, y1] = [r.left, r.top, r.right, r.bottom];
    for (let f = e, q = e.parentElement; q && getComputedStyle(f).position !== 'fixed'; f = q, q = q.parentElement) if (getComputedStyle(q).overflow !== 'visible') { const c = q.getBoundingClientRect(); x0 = Math.max(x0, c.left); y0 = Math.max(y0, c.top); x1 = Math.min(x1, c.right); y1 = Math.min(y1, c.bottom); }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(L, x1); y1 = Math.min(A, y1);
    return { x0, y0, x1, y1, l: Math.max(0, x1 - x0), a: Math.max(0, y1 - y0) };
  };
  const m = { tela: document.body.dataset.tela, pausada: 'apertado' in document.body.dataset, janela: [L, A], transborda: document.documentElement.scrollWidth > L || document.body.scrollWidth > L };
  const tela = document.getElementById('tela'), t = tela.getBoundingClientRect(), v = corta(tela);
  if (t.width && ['fase', 'livre'].includes(m.tela)) {   // no início e no pé dos menus a cena é enfeite, e aparece só um pedaço
    m.desenho = { largura: r1(t.width), altura: r1(t.height), visivel: r1(v.l * v.a / (t.width * t.height)), celula: r1(t.width / jogo.W * 100) / 100, esticada: r1(t.height / jogo.H / (t.width / jogo.W) * 100) / 100 };
    const z = jogo.J?.def.zona;
    if (z) {                                  // a moldura onde o dedo alcança: quanto dela aparece e quantos px tem
      const X = (x) => t.left + x / jogo.W * t.width, Y = (h) => t.top + (jogo.H - 1 - h) / jogo.H * t.height;
      const a = [X(z[0]), Y(z[3]), X(z[2] + 1), Y(z[1] - 1)], c = Math.max(0, Math.min(a[2], v.x1) - Math.max(a[0], v.x0)) * Math.max(0, Math.min(a[3], v.y1) - Math.max(a[1], v.y0));
      m.moldura = { largura: r1(a[2] - a[0]), altura: r1(a[3] - a[1]), visivel: r1(c / ((a[2] - a[0]) * (a[3] - a[1])) * 100) / 100 };
    }
  }
  m.botoes = [...document.querySelectorAll('button')].filter((b) => b.checkVisibility() && !b.closest('[inert]')).map((b) => {   // o que está embaixo de um menu aberto não recebe toque
    b.scrollIntoView({ block: 'nearest' });   // o que só precisa de rolagem conta como alcançável
    const r = b.getBoundingClientRect(), v = corta(b), alvo = document.elementFromPoint((v.x0 + v.x1) / 2, (v.y0 + v.y1) / 2);
    return { nome: b.getAttribute('aria-label') || b.innerText.replace(/\s+/g, ' ').trim(), largura: r1(r.width), altura: r1(r.height), visivel: r1(v.l * v.a / (r.width * r.height) * 100) / 100, alcanca: v.l > 0 && v.a > 0 && b.contains(alvo), cortado: b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1 };
  });
  m.textos = [...document.querySelectorAll('h1,h2,p,small,span,b')].filter((e) => e.checkVisibility({ opacityProperty: true }) && e.innerText.trim()).map((e) => { e.scrollIntoView({ block: 'nearest' }); const v = corta(e), r = e.getBoundingClientRect(); return { texto: e.innerText.trim().slice(0, 60), visivel: r1(v.l * v.a / (r.width * r.height || 1) * 100) / 100, cortado: e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' }; }).filter((e) => e.visivel < 1 || e.cortado);
  return m;
});
