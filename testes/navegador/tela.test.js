// O que o jsdom não vê: tamanho, posição, botão coberto, giro e contraste, no Chrome de verdade.
// Defeito conhecido fica em CONHECIDOS e não derruba o teste. Corrigiu, apague a linha: daí em diante o teste cobra.
import { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { emPartes, TAMANHOS, abre, assenta, desliga, fase, fim, liga, mede, telas } from './pagina.js';

const CONHECIDOS = {
};
const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const EM_PE = TAMANHOS['celular em pé'];
const EM_INGLES = ['celular em pé com as barras do navegador', 'celular estreito deitado', 'computador'];   // os textos têm outro tamanho: confere no menor em pé, no menor deitado e no computador
const teste = emPartes((nome) => ({ todo: CONHECIDOS[nome] }));

before(liga);
after(desliga);

const OUTRO = () => localStorage.setItem('elementos:visual', '{"achado":true,"cordel":true}');   // já abre no outro visual do jogo
const VISUAIS = { '': null, ', no outro visual': OUTRO };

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
  for (const ingles of EM_INGLES.includes(nome) ? [false, true] : [false]) teste(`${nome} (${tamanho.join(' x ')}): tudo aparece e dá para tocar${ingles ? ', em inglês' : ''}`, async () => {
    const p = await abre(EM_PE, ingles ? { locale: 'en-US' } : {}), achados = {};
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
for (const [sufixo, preparo] of Object.entries(VISUAIS)) teste('nada sai pela borda, de 312 a 412 px de largura, com letra normal e grande' + sufixo, async () => {
  const p = await abre([312, 640], { preparo }), achados = {};
  try {
    const lista = (await telas(p)).filter(({ nome }) => !/^fase /.test(nome));
    assert.equal(await p.evaluate(() => jogo.cordel), !!preparo);
    for (const c of await p.evaluate(() => jogo.CAPITULOS.filter((c) => c.fases.length).map((c) => { const f = c.fases.reduce((a, b) => (Object.keys(b.cota).length > Object.keys(a.cota).length ? b : a)); return [c.id, f.nome]; }))) lista.push({ nome: `fase ${c[1]}`, vai: () => p.evaluate(([c, n]) => jogo.vai('fase', jogo.acha(c, n)), c) });
    for (const largura of preparo ? [312, 412] : [312, 320, 360, 412]) for (const letra of preparo ? [1, 1.5] : [1, 1.3, 1.5]) {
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

// Num celular de 551 px de altura, o pé dos menus sumia, e com ele a caverna.
teste('em pé, o pedaço vivo da caverna aparece no pé de todo menu, sem cobrir nada', async () => {
  const p = await abre([320, 551]), menus = (await telas(p)).filter(({ nome }) => !/^(fase|livre|modo livre)/i.test(nome)), achados = [];
  try {
    for (const alto of [480, 520, 551, 568, 620]) {
      await p.gira([320, alto]);
      for (const { nome, vai } of menus) {
        await vai(); await assenta(p); if (await p.evaluate(() => ['fase', 'livre'].includes(document.body.dataset.tela))) continue;
        const r = await p.evaluate(() => {
          const c = document.getElementById('palco').getBoundingClientRect(), L = document.body.hasAttribute('data-lume'), cobre = (e) => { const r = e.getBoundingClientRect(); return Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top); };
          const tela = document.getElementById(document.body.dataset.tela), t = tela?.getBoundingClientRect();
          return { altura: c.height, fora: c.bottom - innerHeight, sobre: document.body.dataset.tela === 'menu' ? 0 : t ? Math.min(t.bottom, c.bottom) - Math.max(t.top, c.top) : 0, resta: t?.height, L };
        });
        if (r.altura < 60 || nome !== 'início' && (r.fora > 1 || r.sobre > 1 || r.resta < 200)) achados.push(`${nome} em ${alto}: ${JSON.stringify(r)}`);
      }
    }
    assert.deepEqual(achados, []); assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

// A imagem do capítulo é um botão que não pode roubar a rolagem, e a prateleira precisa caber no celular.
teste('no celular, a imagem do capítulo reage ao toque, deixa rolar, e a prateleira dos créditos aparece inteira', async () => {
  const p = await abre([320, 551], { isMobile: true, firme: true });
  try {
    for (const id of ['agua', 'planta', 'fogo', 'eletricidade', 'vento', 'luz', 'metal', 'lava', 'terra']) {
      await p.evaluate((id) => jogo.vai('capitulo', jogo.CAPITULOS.find((c) => c.id === id)), id); await assenta(p);
      const f = await p.locator('#cenario').boundingBox(); assert.ok(f.width > 250 && f.height > 60, JSON.stringify(f));
      await p.touchscreen.tap(f.x + f.width / 2, f.y + f.height / 2);
      assert.ok(await p.evaluate(() => { const v = jogo.surpresas.imagem; return v.po?.length || v.raio || v.tine || v.bolha || v.escuro; }), id); assert.equal(await p.evaluate(() => document.body.dataset.tela), 'capitulo');
      assert.notEqual(await p.evaluate(() => getComputedStyle(document.getElementById('cenario')).touchAction), 'none');
    }
    await p.evaluate(() => jogo.vai('creditos')); await assenta(p); await p.locator('#obj-muda').scrollIntoViewIfNeeded();
    const l = await p.evaluate(() => [...document.querySelectorAll('#prateleira button')].map((b) => { const r = b.getBoundingClientRect(), c = b.firstChild.getBoundingClientRect(); return [b.id, r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth, c.width > 50 && Math.abs(c.width / c.height - 44 / 30) < 0.05]; }));
    assert.equal(l.length, 8); assert.deepEqual(l.filter((x) => !x[1] || !x[2]), []);
    assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

// O quadro de prova já confundiu a tinta preta da pedra, no outro visual, com cor fora do lugar, e a fase caía na pintura simples.
teste('nenhuma fase reprova no quadro de prova, nos dois visuais', async () => {
  for (const preparo of Object.values(VISUAIS)) {
    const p = await abre([320, 640], { preparo, firme: true });
    try {
      const reprovadas = await p.evaluate(async () => {
        const l = [], quadro = () => new Promise(requestAnimationFrame);
        for (const c of jogo.CAPITULOS) for (const f of c.fases) {
          jogo.vai('fase', jogo.acha(c.id, f.nome)); await quadro(); await quadro();
          if (jogo.lume.codigo.startsWith('Visual C')) return [...l, `${c.id} ${f.nome}: ${jogo.lume.codigo}`];
        }
        return l;
      });
      assert.deepEqual(reprovadas, []);
    } finally { await p.fecha(); }
  }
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
          const l = [...document.querySelectorAll('#portas button,.porta,#jogar,#fim button')].filter((b) => b.checkVisibility() && !b.closest('#idiomas')).map((b) => {   // os de idioma não têm ícone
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

teste('no celular, os avisos de estreia cabem, ficam depois do toque e saem da frente do dedo', async () => {
  const p = await abre([320, 551], { isMobile: true, firme: true });
  const ve = () => p.evaluate(() => { const d = document.getElementById('dica'), r = d.getBoundingClientRect(), t = document.getElementById('tela').getBoundingClientRect(); return { texto: d.textContent, opaca: +getComputedStyle(d).opacity, cabe: r.left >= t.left && r.right <= t.right && r.height < 70, meio: [(r.left + r.right) / 2, (r.top + r.bottom) / 2], furo: [t.left + t.width * .36, t.bottom - t.height * .22] }; });
  const abreFase = async (n) => { await p.evaluate((n) => jogo.vai('fase', jogo.CAPITULOS.flatMap((c) => c.fases).find((f) => f.nome === n)), n); await p.waitForTimeout(700); return ve(); };
  try {
    for (const n of ['Dobro', 'Sol', 'Motor', 'Dois furos']) { const a = await abreFase(n); assert.equal(a.opaca, 1, n); assert.match(a.texto, /arrastar/); assert.ok(a.cabe, n); }
    const a = await ve(); await p.mouse.click(...a.furo); await p.waitForTimeout(800); const b = await ve(); assert.equal(b.opaca, 1); assert.match(b.texto, /arrastar|descobriu/);
    await p.waitForFunction(() => /arrastar/.test(document.getElementById('dica').textContent)); await p.waitForTimeout(700); assert.equal((await ve()).opaca, 1, 'a descoberta passa, e o aviso volta');
    await p.mouse.click(...a.meio); await p.waitForTimeout(800); const c = await ve(); assert.match(c.texto, /^Novo no bestiário/, 'a novidade vem no lugar, com o dedo já fora'); assert.equal(c.opaca, 1); assert.ok(c.cabe);
    const r = await p.evaluate(() => { const l = jogo.livre; jogo.vai('livre'); jogo.limpa(); l.montaLivre(l.gruposL().flatMap((g) => g[1]).find((a) => a.n === 'Sino').k); const t = document.getElementById('tela').getBoundingClientRect(); return [t.left, t.top, t.width, t.height, l.OBJ.sino.teto]; });
    for (let k = 0; k <= r[4]; k++) await p.mouse.click(r[0] + r[2] * (.12 + k * .76 / r[4]), r[1] + r[3] * .6); await p.waitForTimeout(800);
    const d = await ve(); assert.match(d.texto, /máximo/); assert.equal(d.opaca, 1, 'o recado de limite fica na tela');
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

// A cena em poucas tintas: o preto ocupa bastante, e o papel é uma cor só. Vale para a placa de vídeo e para a pintura simples.
teste('o outro visual pinta a fase, volta por Opções e fica guardado', async () => {
  const p = await abre([319, 612], { deviceScaleFactor: 3.39, isMobile: true, firme: true, reducedMotion: 'reduce' });
  const menus = async (...l) => { await p.evaluate(() => jogo.vai('menu')); await p.waitForFunction(() => !history.state?.nivel); for (const m of l) { await p.evaluate((m) => jogo.vai(m), m); await assenta(p); } };   // pelo início, como o jogador: o histórico precisa acompanhar
  const olha = () => p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => {
    const L = document.body.hasAttribute('data-lume'), e = document.getElementById(L ? 'lume' : 'tela'), c = document.createElement('canvas'); c.width = 80; c.height = 140; if (L) jogo.lume.desenha(0, 0);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(e, 0, 0, 80, 140); const d = g.getImageData(0, 0, 80, 140).data, n = {}; let preto = 0;
    for (let k = 0; k < d.length; k += 4) { preto += d[k] + d[k + 1] + d[k + 2] < 110; const v = `${d[k] >> 5},${d[k + 1] >> 5},${d[k + 2] >> 5}`; n[v] = (n[v] || 0) + 1; }
    ok({ L, preto: preto / 11200, ...(([v, q]) => ({ papel: q / 11200, cor: v.split(',').reduce((a, b) => a + +b, 0) }))(Object.entries(n).filter(([v]) => v !== '0,0,0').sort((a, b) => b[1] - a[1])[0]), codigo: jogo.lume.codigo });
  })));
  try {
    await p.evaluate(() => jogo.vai('fase', jogo.acha('agua', 'Rampa'))); await p.waitForTimeout(300); const antes = await olha();
    await menus('opcoes', 'creditos'); for (const o of ['#obj-tinta', '#obj-bloco']) { await p.locator(o).scrollIntoViewIfNeeded(); await p.tap(o); } await assenta(p);
    assert.ok(await p.evaluate(() => jogo.cordel));
    await p.evaluate(() => jogo.vai('fase', jogo.acha('agua', 'Rampa'))); await p.waitForTimeout(300); const depois = await olha();
    assert.ok(depois.L, `o Lume saiu: ${depois.codigo}`); assert.ok(depois.papel > 0.2 && depois.cor > antes.cor + 2 && depois.preto > antes.preto + 0.1, JSON.stringify([antes, depois]));   // o papel é claro, e a tinta é preta
    await p.evaluate(() => jogo.lume.desiste()); await p.waitForTimeout(200); const simples = await olha(); assert.ok(!simples.L && simples.papel > 0.2 && simples.cor > antes.cor + 2, JSON.stringify(simples));
    await p.reload(); await assenta(p); assert.ok(await p.evaluate(() => jogo.cordel), 'não ficou guardado');
    await menus('opcoes'); await p.tap('#vis-classico'); await assenta(p); assert.ok(!(await p.evaluate(() => jogo.cordel)));
    assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

teste('as surpresas dos menus não tomam o toque dos botões, e a página volta ao que era', async () => {
  const p = await abre([319, 612], { deviceScaleFactor: 3.39, isMobile: true, firme: true });
  const cobre = () => p.evaluate(() => [...document.querySelectorAll('#menu button')].filter((b) => { const r = b.getBoundingClientRect(); return !b.contains(document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2)); }).map((b) => b.id));
  try {
    const l = await p.locator('#logo').boundingBox(); for (let k = 0; k < 3; k++) await p.touchscreen.tap(l.x + l.width / 2, l.y + l.height / 2);
    assert.ok(await p.evaluate(() => jogo.surpresas.queda), 'o logo não se soltou');
    await p.waitForFunction(() => !jogo.surpresas.queda || jogo.surpresas.queda.passo > 200, null, { timeout: 60000 });
    const r = await p.evaluate(() => { const c = document.getElementById('solto'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, b = document.getElementById('jogar').getBoundingClientRect(), k = c.getBoundingClientRect(), z = k.width / c.width; let tudo = 0, dentro = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { tudo++; const X = k.left + (x + 0.5) * z, Y = (y + 0.5) * z; dentro += X > b.left + 30 && X < b.right - 30 && Y > b.top + 4 && Y < b.bottom - 4; } return { tudo, dentro, transborda: document.documentElement.scrollWidth > innerWidth }; });
    assert.ok(r.tudo > 1200, JSON.stringify(r)); assert.equal(r.dentro, 0); assert.ok(!r.transborda); assert.deepEqual(await cobre(), []);
    await p.waitForFunction(() => !jogo.surpresas.queda, null, { timeout: 90000 }); assert.equal(await p.evaluate(() => getComputedStyle(document.getElementById('solto')).display + getComputedStyle(document.getElementById('logo')).opacity), 'none1');
    assert.ok(await p.evaluate(() => { const l = jogo.surpresas.lugarDoCeu(); return l && Array.from({ length: 12 }, () => jogo.surpresas.tocaCeu((l.x0 + l.x1) / 2, l.y0)) && jogo.surpresas.ceu.pronto; }), 'não há céu neste tamanho'); assert.deepEqual(await cobre(), []);
    await p.evaluate(() => jogo.vai('opcoes')); await assenta(p); await p.evaluate(() => jogo.surpresas.adormece()); await p.waitForFunction(() => jogo.surpresas.sono === 1);
    await p.tap('#abrecred'); await assenta(p); assert.deepEqual(await p.evaluate(() => [jogo.surpresas.sono, document.body.dataset.tela]), [0, 'creditos']);
    assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

teste('o Lume liga no Chrome e pinta a cena, e a pintura simples também', async () => {
  const p = await abre(EM_PE);
  const cores = () => p.evaluate(() => new Promise((ok) => {   // lê o que está na tela logo depois de um quadro
    requestAnimationFrame(() => { const L = document.body.hasAttribute('data-lume'), c = document.createElement('canvas'), e = document.getElementById(L ? 'lume' : 'tela'); c.width = 60; c.height = 100; const g = c.getContext('2d'); if (L) jogo.lume.desenha(0, 0); g.drawImage(e, 0, 0, 60, 100); const d = g.getImageData(0, 0, 60, 100).data, s = new Set(); for (let k = 0; k < d.length; k += 4) s.add((d[k] >> 4) + ',' + (d[k + 1] >> 4) + ',' + (d[k + 2] >> 4)); ok({ L, n: s.size }); });
  }));
  try {
    await p.evaluate(() => jogo.vai('livre')); await p.waitForTimeout(400);
    const lume = await cores(); assert.ok(lume.L, 'o Lume não ligou'); assert.ok(lume.n > 60, `só ${lume.n} cores`);
    await p.evaluate(() => jogo.lume.desiste()); await p.waitForTimeout(200);
    const simples = await cores(); assert.ok(!simples.L && simples.n > 40, `simples: ${simples.n} cores`); assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

// Num celular, a fase abria vazia com o Lume. Aqui o dedo entra numa fase a partir do início, com a placa de vídeo quebrada de cada jeito.
const placas = {
  'placa boa': [null, null],
  // o defeito de verdade: a Mali-G78 deixa um resto na conta que devia dar zero, e com `longe>0.` a cena inteira virava pedra
  'placa que deixa um resto na conta': [null, () => { const P = WebGLRenderingContext.prototype, f = P.shaderSource; P.shaderSource = function (o, t) { const n = t.replace('length(c-k)', '(length(c-k)+.001)'); window.resto ||= n !== t; f.call(this, o, n); }; }],
  'placa com só oito texturas': [null, () => { const P = WebGLRenderingContext.prototype, a = P.activeTexture, e = P.getError; let ruim = 0; P.activeTexture = function (u) { if (u >= this.TEXTURE0 + 8) ruim = 1280; else a.call(this, u); }; P.getError = function () { const r = ruim || e.call(this); ruim = 0; return r; }; }],
  'o desenho dá erro': ['E', () => { WebGLRenderingContext.prototype.drawArrays = () => { throw Error('placa'); }; }],
  'o quadro sai vazio': ['C', () => { WebGLRenderingContext.prototype.drawArrays = () => {}; }],
  'as células não chegam à placa': ['C', () => { const P = WebGLRenderingContext.prototype, t = P.texImage2D, s = P.texSubImage2D; P.texImage2D = function (...q) { q[8] = q[8] && new Uint8Array(q[8].length); return t.apply(this, q); }; P.texSubImage2D = function (...q) { q[8] = new Uint8Array(q[8].length); return s.apply(this, q); }; }],
  'a placa se perde ao entrar na fase': ['P', null],
};
for (const [nome, [letra, quebra]] of Object.entries(placas)) teste(`entrar numa fase com o dedo, com o Lume: ${nome}`, async () => {
  const p = await abre([319, 612], { deviceScaleFactor: 3.39, isMobile: true, preparo: quebra, firme: true });
  try {
    await p.tap('#vercap'); await assenta(p); await p.tap('#cartoes button >> nth=0'); await assenta(p); await p.tap('#fases button >> nth=2'); await p.waitForTimeout(300);
    if (letra === 'P') { await p.evaluate(() => document.getElementById('lume').getContext('webgl').getExtension('WEBGL_lose_context').loseContext()); await p.waitForTimeout(400); }
    const r = await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => {   // as cores que estão mesmo na tela, no lugar da cena
      const L = document.body.hasAttribute('data-lume'), e = document.getElementById(L ? 'lume' : 'tela'), c = document.createElement('canvas'); c.width = 60; c.height = 100; if (L) jogo.lume.desenha(0, 0);
      const g = c.getContext('2d'); g.drawImage(e, 0, 0, 60, 100); const d = g.getImageData(0, 0, 60, 100).data, s = new Set(); let azul = 0;
      for (let k = 0; k < d.length; k += 4) { s.add(d[k] >> 3 << 10 | d[k + 1] >> 3 << 5 | d[k + 2] >> 3); azul += d[k + 2] > d[k] + 40 && d[k + 2] > 90; }
      ok({ tela: document.body.dataset.tela, L, cores: s.size, azul, codigo: jogo.lume.codigo, opaca: getComputedStyle(document.getElementById('tela')).opacity, aviso: !document.getElementById('codigo').hidden });
    })));
    if (/resto/.test(nome)) assert.ok(await p.evaluate(() => window.resto), 'a conta mudou de nome no programa, e o teste não imita mais o defeito');
    assert.equal(r.tela, 'fase'); assert.ok(r.cores > 40, `só ${r.cores} cores`); assert.ok(r.azul > 200, 'a água da fase não aparece');
    if (!letra) { assert.ok(r.L, `o Lume saiu: ${r.codigo}`); assert.equal(r.codigo, ''); }
    else { assert.ok(!r.L); assert.equal(r.opaca, '1'); if (letra !== 'P') { assert.match(r.codigo, RegExp(`^Visual ${letra}`)); assert.ok(r.aviso); } }
    assert.deepEqual(p.erros, []);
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

for (const [sufixo, preparo] of Object.entries(VISUAIS)) teste('o foco do teclado aparece em todos os botões' + sufixo, async () => {
  const p = await abre(EM_PE, { preparo }), somem = new Set();
  try {
    await p.evaluate(() => jogo.placar.grava(jogo.CAPITULOS[0].fases[0], { tempo: 9, material: 9 }));   // para haver uma fase resolvida
    for (const { nome, vai } of await telas(p)) {
      if (/^fase \w+ (?!1$)/.test(nome)) continue;   // mesma tela, mesmos botões
      await vai(); await assenta(p);
      const l = await p.evaluate(() => {
        const cor = (s) => s.match(/[\d.]+/g).map(Number);
        const lum = (s) => cor(s).slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
        return [...document.querySelectorAll('button')].filter((e) => e.checkVisibility() && !e.closest('[inert]')).filter((e) => {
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

for (const [sufixo, preparo] of Object.entries(VISUAIS)) teste('axe não encontra violações da WCAG 2.2 A e AA' + sufixo, async () => {
  const p = await abre(EM_PE, { preparo }), achados = new Set();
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
