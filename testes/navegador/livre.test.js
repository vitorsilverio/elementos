// O modo livre num navegador de verdade: o QR code como ele aparece na tela, o Voltar do aparelho e a barra que não muda de altura.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { liga, desliga, abre, assenta, livre } from './pagina.js';
import { leQR } from '../qr.js';

const teste = (nome, f) => test(nome, { timeout: 240000 }, f);
const V1 = JSON.parse(readFileSync(new URL('../criacoes/v1.json', import.meta.url), 'utf8'));
before(liga); after(desliga);

teste('o QR code desenhado na tela se lê, com o ícone do jogo no meio e quadradinhos que uma câmera distingue', async () => {
  const p = await abre([320, 551], { deviceScaleFactor: 3.39, isMobile: true });
  try {
    for (const { nome, elo } of [V1[0], V1[2]]) {
      await livre(p); await p.evaluate((e) => { jogo.livre.poeCena(jogo.livre.leElo(e).cena); jogo.livre.compartilha(); }, elo); await p.waitForTimeout(300);
      const r = await p.evaluate(() => { const c = document.getElementById('qr'), n = c.width / 8 - 8, g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.width).data, m = []; const cores = new Set();
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (((y + 4) * 8 + 4) * c.width + (x + 4) * 8 + 4) * 4; m.push(d[i] + d[i + 1] + d[i + 2] < 384 ? 1 : 0); cores.add(d[i] >> 6 << 4 | d[i + 1] >> 6 << 2 | d[i + 2] >> 6); }
        return { n, m, cores: cores.size, px: c.getBoundingClientRect().width / (n + 8), elo: jogo.livre.elo, digitos: jogo.livre.digitos(jogo.livre.deTexto(jogo.livre.elo.split('=')[1])) }; });
      assert.equal(leQR(r.m, r.n).texto, 'https://elementos.vitorsilverio.dev/#q=' + r.digitos, nome); assert.ok(r.cores > 4, 'o ícone não apareceu no meio'); assert.ok(r.px > 2.3, `${nome}: cada quadradinho tem ${r.px.toFixed(2)} px`);
    }
    assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

teste('o Voltar do aparelho fecha o menu e fica no modo livre, e outro Voltar sai', async () => {
  const p = await abre([320, 551]), tela = () => p.evaluate(() => [document.body.dataset.tela, document.getElementById('gaveta').hidden]);
  try {
    await livre(p); await p.click('#abremenu'); assert.deepEqual(await tela(), ['livre', false]);
    await p.goBack({ waitUntil: 'commit' }).catch(() => {}); await assenta(p); assert.deepEqual(await tela(), ['livre', true]);
    await p.click('#abremenu'); await p.click('#gaveta .fecha'); await assenta(p); await p.waitForTimeout(200); await p.click('#abremenu'); await p.click('#acoes button'); await assenta(p); await p.waitForTimeout(200);
    await p.goBack({ waitUntil: 'commit' }).catch(() => {}); await assenta(p); assert.deepEqual(await tela(), ['menu', true]); assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

teste('escolher qualquer coisa do menu não muda a altura da cena, nem apaga o que está nela', async () => {
  const p = await abre([320, 551]);
  try {
    for (const largura of [312, 320, 412]) {
      await p.gira([largura, 551]); await livre(p); await assenta(p);
      const r = await p.evaluate(async () => {
        const l = [], quadro = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); jogo.placar.anota('e', jogo.BESTIARIO.e.map((e) => e.id)); const nav = document.getElementById('paleta'), H = jogo.H, a = nav.offsetHeight;
        for (const { k, n } of jogo.livre.gruposL().flatMap(([, l]) => l)) { jogo.livre.montaLivre(k); await quadro(); const b = [...nav.children]; if (jogo.H !== H || Math.abs(nav.offsetHeight - a) > 2 || nav.scrollWidth > nav.clientWidth + 1 || b.at(-1).offsetTop !== b[0].offsetTop || b.length < 4 || jogo.livre.ferr !== k) l.push([n, jogo.H - H, nav.offsetHeight - a, nav.scrollWidth - nav.clientWidth, b.length]); }
        return l; });
      assert.deepEqual(r, [], `em ${largura}`);
    }
  } finally { await p.fecha(); }
});

teste('uma criação alta abre inteira num celular baixo, e o link chega por endereço', async () => {
  const p = await abre([740, 300]);
  try {
    const elo = await p.evaluate(() => { const l = jogo.livre, cel = new Uint8Array(jogo.W * 330); for (let x = 0; x < jogo.W; x++) cel[329 * jogo.W + x] = 1; return '#c=' + l.texto(l.serializa({ linhas: 330, cel, coisas: [] })); });
    await p.evaluate((e) => { location.hash = e; }, elo); await assenta(p);
    assert.deepEqual(await p.evaluate(() => [document.body.dataset.tela, location.hash, jogo.H >= 330, jogo.conta(1)]), ['livre', '', true, 176]); assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

teste('colar outro link com a página aberta pergunta antes, e o Voltar continua certo', async () => {
  const p = await abre([320, 551]), tela = () => p.evaluate(() => document.body.dataset.tela), volta = async () => { await p.goBack({ waitUntil: 'commit' }).catch(() => {}); await assenta(p); await p.waitForTimeout(150); };
  try {
    await p.evaluate(() => { jogo.vai('fase', jogo.acha('agua', 'Rampa')); jogo.J.tocou = true; }); await p.evaluate((e) => { location.hash = e; }, V1[0].elo); await p.waitForSelector('#troca:not([hidden])', { timeout: 5000 });
    await p.click('#ficatroca'); assert.equal(await tela(), 'fase'); assert.ok(await p.evaluate(() => jogo.J.tocou));
    await p.evaluate((e) => { location.hash = e; }, V1[0].elo); await p.waitForSelector('#troca:not([hidden])', { timeout: 5000 }); await p.click('#abretroca'); await assenta(p); await p.waitForTimeout(300); assert.equal(await tela(), 'livre');
    assert.equal(await p.evaluate(() => jogo.livre.objs.length), V1[0].coisas.filter((c) => c[0] > 29 && c[0] < 45 && c[0] !== 39).length); await volta(); assert.equal(await tela(), 'menu'); assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});
