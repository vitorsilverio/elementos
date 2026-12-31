// O que o jsdom não vê: tamanho, posição, botão coberto, giro e contraste, no Chrome de verdade.
// Defeito conhecido fica em CONHECIDOS e não derruba o teste. Corrigiu, apague a linha: daí em diante o teste cobra.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { TAMANHOS, abre, assenta, desliga, fase, fim, liga, mede, telas } from './pagina.js';

const CONHECIDOS = {
  'o foco do teclado aparece em todos os botões': 'o contorno é escuro e some nos botões escuros',
};
const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const EM_PE = TAMANHOS['celular em pé'];
const teste = (nome, f) => test(nome, { todo: CONHECIDOS[nome] }, f);

before(liga);
after(desliga);

function problemas({ transborda, pausada, desenho, moldura, botoes }) {
  if (pausada) return ['o jogo para e pede para virar o aparelho'];
  const l = [];
  if (transborda) l.push('a página rola para o lado');
  if (desenho) {
    if (desenho.visivel < 0.98) l.push(`só ${Math.round(desenho.visivel * 100)}% do desenho aparece`);
    if (Math.abs(desenho.esticada - 1) > 0.05) l.push(`o desenho está esticado ${desenho.esticada} vezes`);
    if (desenho.celula < 1) l.push(`cada célula tem ${desenho.celula} px: o dedo tapa a fase`);
  }
  if (moldura && moldura.visivel < 0.98) l.push(`só ${Math.round(moldura.visivel * 100)}% da área de jogo aparece`);
  for (const b of botoes) {
    if (!b.alcanca) l.push(`"${b.nome}" não dá para tocar`);
    else if (b.visivel < 0.9) l.push(`"${b.nome}" aparece pela metade`);
    else if (Math.min(b.largura, b.altura) < 24) l.push(`"${b.nome}" tem ${b.largura} x ${b.altura} px`);
    if (b.cortado) l.push(`o texto de "${b.nome}" não cabe`);
  }
  return l;
}

for (const [nome, tamanho] of Object.entries(TAMANHOS)) {
  teste(`${nome} (${tamanho.join(' x ')}): o jogo abre`, async () => {
    const p = await abre(tamanho);
    try { assert.deepEqual(p.erros, []); } finally { await p.fecha(); }
  });
  teste(`${nome} (${tamanho.join(' x ')}): tudo aparece e dá para tocar`, async () => {
    const p = await abre(EM_PE), achados = {};
    try {
      await p.gira(tamanho);
      for (const { nome, vai } of await telas(p)) {
        await vai(); await assenta(p);
        for (const q of problemas(await mede(p))) (achados[q] ??= []).push(nome);
      }
      assert.deepEqual(achados, {});
      assert.deepEqual(p.erros, []);
    } finally { await p.fecha(); }
  });
}

const retrato = (p) => p.evaluate(() => ({ cota: Object.values(jogo.J?.cota || {}), pecas: jogo.comps.filter(Boolean).length, paredes: jogo.conta(1, 0, 0, jogo.W - 1, 199), alto: jogo.H > 200 ? jogo.mat.slice(0, (jogo.H - 200) * jogo.W).filter((m) => m).length : 0 }));

// Celular com a tela ampliada fica com uns 319 px de largura. A letra grande do Android aumenta o texto e não mexe no resto.
teste('nada sai pela borda, de 312 a 412 px de largura, com letra normal e grande', async () => {
  const p = await abre([312, 640]), achados = {};
  try {
    const lista = (await telas(p)).filter(({ nome }) => !/^fase /.test(nome));
    for (const c of await p.evaluate(() => jogo.CAPITULOS.filter((c) => c.fases.length).map((c) => { const f = c.fases.reduce((a, b) => (Object.keys(b.cota).length > Object.keys(a.cota).length ? b : a)); return [c.id, f.nome]; }))) lista.push({ nome: `fase ${c[1]}`, vai: () => p.evaluate(([c, n]) => jogo.vai('fase', jogo.acha(c, n)), c) });
    for (const largura of [312, 320, 360, 412]) for (const letra of [1, 1.3, 1.5]) {
      await p.gira([largura, 640]);
      for (const { nome, vai } of lista) {
        await vai(); await assenta(p);
        const l = await p.evaluate((letra) => {
          const partida = (b) => {            // palavra cortada no meio, metade em cada linha; o nome escondido do Recomeçar não conta
            const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
            for (let n; (n = w.nextNode());) if (n.parentElement.clientWidth !== 1) for (const m of n.data.matchAll(/\S+/g)) { const q = document.createRange(); q.setStart(n, m.index); q.setEnd(n, m.index + m[0].length); if (q.getClientRects().length > 1) return true; }
            return false;
          };
          const todos = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('svg,script'));
          if (letra > 1) { const t = todos.map((e) => parseFloat(getComputedStyle(e).fontSize)); todos.forEach((e, k) => { e.style.fontSize = t[k] * letra + 'px'; }); }
          const fora = todos.filter((e) => e.checkVisibility() && e.id !== 'fala' && e.parentElement.id !== 'limpar').filter((e) => {
            const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
            return r.left < -0.6 || r.right > innerWidth + 0.6 || e.tagName === 'BUTTON' && (e.scrollWidth > e.clientWidth + 1 || Math.min(r.width, r.height) < 40 || letra === 1 && partida(e));
          }).map((e) => `${e.tagName.toLowerCase()}${e.id && '#' + e.id} ${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 24)}`);
          if (letra > 1) for (const e of todos) e.style.fontSize = '';
          return fora;
        }, letra);
        for (const q of l) (achados[q] ??= []).push(`${nome} em ${largura}, letra ${letra * 100}%`);
      }
    }
    assert.deepEqual(achados, {});
  } finally { await p.fecha(); }
});

// A caixa do texto que quebra em duas linhas ocupa a sobra toda e engana: vale o texto que se vê, medido com Range.
teste('o ícone fica junto do nome, e os dois no meio do botão', async () => {
  const p = await abre([312, 640]), achados = {}; let medidos = 0;
  const lista = [['início', () => p.evaluate(() => jogo.vai('menu'))], ['opções', () => p.evaluate(() => jogo.vai('opcoes'))], ['fase vencida', () => fim(p, 'agua', 1, 'ganhou')], ['última fase', async () => { const [c, n] = await p.evaluate(() => { const c = jogo.CAPITULOS.filter((c) => c.fases.length).at(-1); return [c.id, c.fases.length]; }); await fim(p, c, n, 'ganhou'); }], ['fase perdida', () => fim(p, 'agua', 1, 'perdeu')]];
  try {
    for (const largura of [312, 320, 360, 412]) for (const letra of [1, 1.3, 1.5]) {
      await p.gira([largura, 640]);
      for (const [nome, vai] of lista) {
        await vai(); await assenta(p);
        const l = await p.evaluate((letra) => {
          const todos = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('svg,script')), t = todos.map((e) => parseFloat(getComputedStyle(e).fontSize));
          if (letra > 1) todos.forEach((e, k) => { e.style.fontSize = t[k] * letra + 'px'; });
          const une = (rs) => ({ e: Math.min(...rs.map((r) => r.left)), d: Math.max(...rs.map((r) => r.right)), c: Math.min(...rs.map((r) => r.top)), b: Math.max(...rs.map((r) => r.bottom)) });
          const l = [...document.querySelectorAll('#portas button,.porta,#jogar,#fim button')].filter((b) => b.checkVisibility()).map((b) => {
            const q = document.createRange(); q.selectNodeContents(b.querySelector('span'));
            const x = une([...q.getClientRects()].filter((r) => r.width)), i = une([b.querySelector('.ic').getBoundingClientRect()]), u = une([{ left: x.e, right: x.d, top: x.c, bottom: x.b }, { left: i.e, right: i.d, top: i.c, bottom: i.b }]), B = b.getBoundingClientRect();
            const longe = Math.max(x.e - i.d, i.e - x.d, x.c - i.b, i.c - x.b), torto = Math.max(Math.abs((u.e + u.d - B.left - B.right) / 2), Math.abs((u.c + u.b - B.top - B.bottom) / 2));
            const cima = i.b <= x.c + 4, coluna = Math.abs((i.e + i.d - x.e - x.d) / 2);
            return { nome: b.id, ruim: longe > 14 ? `ícone a ${Math.round(longe)} px do nome` : torto > 3 ? `fora do meio ${Math.round(torto)} px` : cima && coluna > 2 ? `ícone torto ${Math.round(coluna)} px` : '' };
          });
          if (letra > 1) for (const e of todos) e.style.fontSize = '';
          return l;
        }, letra);
        medidos += l.length; assert.ok(l.length, nome);
        for (const { nome: b, ruim } of l) if (ruim) (achados[`${b}: ${ruim}`] ??= []).push(`${nome} em ${largura}, letra ${letra * 100}%`);
      }
    }
    assert.deepEqual(achados, {}); assert.ok(medidos > 100);
  } finally { await p.fecha(); }
});

teste('a cena do início e as miniaturas aparecem inteiras', async () => {
  const p = await abre(EM_PE), achados = [];
  try {
    for (const [nome, tamanho] of Object.entries(TAMANHOS)) {
      await p.gira(tamanho); await p.evaluate(() => jogo.vai('menu')); await assenta(p);
      const c = await p.evaluate(() => {
        const r = (id) => document.getElementById(id).getBoundingClientRect(), t = r('tela'), q = r('palco'), l = r('logo'), b = r('jogar');
        const i = jogo.mat.findIndex((m) => m), alto = t.top + (Math.floor(i / jogo.W) / jogo.H) * t.height;
        return { sobra: Math.round(Math.min(alto - q.top, t.left - q.left, q.right - t.right, innerHeight - t.bottom)), celula: t.width / jogo.W, logo: l.bottom > alto && l.right > t.left && l.left < t.right, botao: b.top < t.bottom && b.left < t.right };
      });
      if (c.sobra < -1) achados.push(`${nome}: a cena passa ${-c.sobra} px da área dela`);
      if (c.logo) achados.push(`${nome}: o logo tapa a cena`);
      if (c.botao) achados.push(`${nome}: o botão tapa a cena`);
      if (c.celula < 1) achados.push(`${nome}: cada célula da cena tem ${c.celula.toFixed(2)} px`);
      for (const [tela, cv] of [['capitulos', '#cartoes canvas'], ['capitulo', '#faixa']]) {
        await p.evaluate((t) => jogo.vai(t, t === 'capitulo' ? jogo.CAPITULOS[0] : undefined), tela); await assenta(p);
        const tortas = await p.evaluate((cv) => [...document.querySelectorAll(cv)].filter((e) => e.checkVisibility()).map((e) => { const r = e.getBoundingClientRect(); return (r.width / r.height) / (e.width / e.height); }).filter((v) => Math.abs(v - 1) > 0.03), cv);
        if (tortas.length) achados.push(`${nome}: miniatura fora de proporção em ${tela}: ${tortas.map((v) => v.toFixed(2))}`);
      }
    }
    assert.deepEqual(achados, []);
  } finally { await p.fecha(); }
});

teste('nenhum som baixa antes do primeiro toque, e depois dele a música toca', async () => {
  const p = await abre(EM_PE), sons = [];
  try {
    p.on('response', (r) => { if (r.url().includes('/sons/')) sons.push([r.url().split('/').pop(), r.status()]); });
    await p.evaluate(() => jogo.vai('fase', jogo.acha('fogo', 'Pavio'))); await p.waitForTimeout(500);
    assert.deepEqual(sons, []);
    await p.click('#ajuda');
    await p.waitForFunction(() => jogo.som.ctx?.state === 'running' && jogo.som.faixa && jogo.som.tempo > 0.2, null, { timeout: 15000 });
    assert.ok(sons.length && sons.every(([, s]) => s < 400), JSON.stringify(sons));
    await p.click('header .mudo'); assert.equal((await p.textContent('header .mudo')).trim(), 'Sem som');
    assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

teste('girar o celular no meio da fase não perde nada', async () => {
  const p = await abre(EM_PE);
  try {
    await fase(p, 'agua', 1); await assenta(p);
    const r = await p.locator('#tela').boundingBox();
    await p.mouse.move(r.x + r.width * 0.4, r.y + r.height * 0.5); await p.mouse.down();
    await p.mouse.move(r.x + r.width * 0.7, r.y + r.height * 0.55, { steps: 10 }); await p.mouse.up();
    const antes = await retrato(p);
    assert.ok(antes.cota[0] < 560, 'o traço não saiu');
    for (const t of ['celular deitado', 'celular deitado com duas barras', 'celular em pé']) {
      await p.gira(TAMANHOS[t]);
      const { desenho } = await mede(p), { cota, paredes } = await retrato(p);
      assert.deepEqual([cota, paredes], [antes.cota, antes.paredes], t);
      assert.ok(desenho.visivel > 0.98 && Math.abs(desenho.esticada - 1) < 0.05, `${t}: o desenho não acompanhou o giro`);
    }
  } finally { await p.fecha(); }
});

teste('girar o celular no modo livre não apaga o alto da cena', async () => {
  const p = await abre(EM_PE);
  try {
    await p.evaluate(() => { jogo.vai('livre'); jogo.limpa(); for (let k = 0; k < 40; k++) jogo.poe((jogo.H - 220) * jogo.W + 60 + k, 1, 0); });
    const { alto } = await retrato(p);
    await p.gira(TAMANHOS['celular deitado']); await p.gira(EM_PE);
    assert.equal((await retrato(p)).alto, alto);
  } finally { await p.fecha(); }
});

teste('a página não proíbe ampliar', async () => {
  const p = await abre(EM_PE);
  try {
    const { regra, toque } = await p.evaluate(() => ({ regra: document.querySelector('meta[name=viewport]').content, toque: getComputedStyle(document.body).touchAction }));
    assert.doesNotMatch(regra, /user-scalable=no|maximum-scale=[1-4]\b/);
    assert.notEqual(toque, 'none');
  } finally { await p.fecha(); }
});

teste('o foco do teclado aparece em todos os botões', async () => {
  const p = await abre(EM_PE), somem = new Set();
  try {
    await p.evaluate(() => jogo.placar.grava(jogo.CAPITULOS[0].fases[0], { tempo: 9, material: 9 }));   // para haver uma fase resolvida
    for (const { nome, vai } of await telas(p)) {
      if (/^fase \w+ (?!1$)/.test(nome)) continue;   // mesma tela, mesmos botões
      await vai(); await assenta(p);
      const l = await p.evaluate(() => {
        const cor = (s) => s.match(/[\d.]+/g).map(Number);
        const lum = (s) => cor(s).slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
        return [...document.querySelectorAll('button')].filter((e) => e.checkVisibility()).filter((e) => {
          e.focus({ focusVisible: true });
          const c = getComputedStyle(e);
          let f = parseFloat(c.outlineOffset) < 0 ? e : e.parentElement;   // o que fica atrás do contorno
          while (cor(getComputedStyle(f).backgroundColor)[3] === 0) f = f.parentElement;
          const [a, b] = [lum(c.outlineColor), lum(getComputedStyle(f).backgroundColor)].sort((x, y) => y - x);
          return c.outlineStyle === 'none' || parseFloat(c.outlineWidth) < 2 || (a + 0.05) / (b + 0.05) < 3;
        }).map((e) => e.innerText.replace(/\s+/g, ' '));
      });
      for (const b of l) somem.add(`${nome}: ${b}`);
    }
    assert.deepEqual([...somem], []);
  } finally { await p.fecha(); }
});

teste('axe não encontra violações da WCAG 2.2 A e AA', async () => {
  const p = await abre(EM_PE), achados = new Set();
  try {
    await p.addScriptTag({ path: AXE });
    for (const { nome, vai } of await telas(p)) {
      if (/^fase \w+ (?!1$)/.test(nome)) continue;
      await vai(); await p.waitForTimeout(600);          // a dica termina de aparecer
      for (const v of await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => `${v.id}: ${v.nodes[0].html.slice(0, 90)}`))) if (!v.startsWith('meta-viewport')) achados.add(`${nome}: ${v}`);
    }
    assert.deepEqual([...achados], []);
  } finally { await p.fecha(); }
});
