// O link de uma criação num navegador de verdade, no tamanho do celular em que mais se joga: o estragado não abre nem apaga nada, e o do Força vai e volta pelo QR code.
import { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { emPartes, liga, desliga, abre, assenta, livre, menuLivre, mede } from './pagina.js';
import { leQR } from '../qr.js';

const teste = emPartes(() => ({ timeout: 240000 })), CELULAR = [320, 551];
before(liga); after(desliga);

// uma criação da pessoa, feita com o dedo: água não serve, porque se mexe sozinha
const cria = async (p) => {
  await livre(p); await p.evaluate(() => { jogo.limpa(); jogo.livre.montaLivre(jogo.livre.gruposL().flatMap(([, l]) => l).find((a) => a.n === 'Parede').k); });
  const c = await p.locator('#tela').boundingBox();
  await p.mouse.move(c.x + 60, c.y + 120); await p.mouse.down(); await p.mouse.move(c.x + 200, c.y + 140, { steps: 8 }); await p.mouse.up(); await assenta(p);
};
const paredes = (p) => p.evaluate(() => jogo.conta(1));
const ruins = (p) => p.evaluate(() => {
  const l = jogo.livre, b = [...l.serializa({ linhas: 9, cel: new Uint8Array(jogo.W * 9).fill(2), coisas: [] })], bom = l.texto(Uint8Array.from(b));
  const soma = (b) => { let h = 2166136261 ^ b[0]; for (let k = 4; k < b.length; k++) h = Math.imul(h ^ b[k], 16777619); h ^= h >>> 15; h >>>= 8; b[1] = h & 255; b[2] = h >> 8 & 255; b[3] = h >> 16 & 255; return b; };
  const troca = (s, k) => s.slice(0, k) + (s[k] === 'A' ? 'B' : 'A') + s.slice(k + 1);
  return [['cortado', '#c=' + bom.slice(0, -3), 'estragado'], ['com uma letra trocada', '#c=' + troca(bom, 7), 'estragado'], ['vazio', '#c=', 'estragado'], ['com texto no lugar da criação', '#c=<img src=x onerror=alert(1)>', 'estragado'], ['com algarismos inventados', '#q=99999999999999999', 'estragado'],
    ['de uma versão que não existe ainda', '#c=' + l.texto(Uint8Array.from(soma([2, ...b.slice(1)]))), 'versão mais nova'], ['com um pedaço que esta versão não conhece', '#c=' + l.texto(Uint8Array.from(soma([...b, 9, 2, 7, 7]))), 'versão mais nova'],
    ['comprido demais', '#c=' + bom + 'A'.repeat(20000), 'estragado'], ['de um milhão de letras', '#c=' + 'A'.repeat(1e6), 'estragado']];
});

teste('link estragado, de versão desconhecida ou comprido demais: avisa, e a criação da pessoa fica como estava', async () => {
  const p = await abre(CELULAR);
  try {
    await cria(p); const tinha = await paredes(p); assert.ok(tinha > 100, `${tinha} de parede`);
    for (const [nome, elo, diz] of await ruins(p)) {
      await p.evaluate((e) => { document.getElementById('aviso').hidden = true; location.hash = e; }, elo); await p.waitForSelector('#aviso:not([hidden])', { timeout: 8000 });
      const r = await p.evaluate(() => { const a = document.getElementById('aviso'), c = a.getBoundingClientRect(); return { t: a.textContent, dentro: c.left >= 0 && c.right <= innerWidth && c.top >= 0 && c.bottom <= innerHeight, sobra: a.scrollWidth - a.clientWidth, tela: document.body.dataset.tela, elo: location.hash, troca: document.getElementById('troca').hidden }; });
      assert.ok(r.t.includes(diz), `${nome}: ${r.t}`); assert.deepEqual([r.dentro, r.sobra, r.tela, r.elo, r.troca], [true, 0, 'livre', '', true], nome); assert.equal(await paredes(p), tinha, nome);
    }
    // e continua lá depois de sair e voltar
    await p.evaluate(() => { jogo.vai('menu'); jogo.vai('livre'); }); await assenta(p); assert.equal(await paredes(p), tinha, 'saiu e voltou');
    assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

teste('o mesmo link ruim, no meio de uma fase, não interrompe a fase', async () => {
  const p = await abre(CELULAR);
  try {
    const l = await ruins(p); await p.evaluate(() => { jogo.vai('fase', jogo.acha('agua', 'Rampa')); jogo.J.tocou = true; });
    for (const [nome, elo] of l) { await p.evaluate((e) => { document.getElementById('aviso').hidden = true; location.hash = e; }, elo); await p.waitForSelector('#aviso:not([hidden])', { timeout: 8000 }); assert.deepEqual(await p.evaluate(() => [document.body.dataset.tela, jogo.J?.tocou, jogo.J?.def.nome]), ['fase', true, 'Rampa'], nome); }
    assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

teste('máquinas do Força vão no QR code e chegam ligáveis em outro aparelho', async () => {
  const p = await abre(CELULAR, { deviceScaleFactor: 3.39, isMobile: true }), o = await abre(CELULAR);
  try {
    await livre(p); await p.evaluate(() => { jogo.limpa(); for (const [k, x, y] of [[6, 20, 40], [7, 100, 40], [8, 20, 110], [9, 100, 110], [0, 60, 170]]) jogo.carimba(k, x, y); jogo.livre.compartilha(); }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const c = document.getElementById('qr'), n = c.width / 8 - 8, d = c.getContext('2d').getImageData(0, 0, c.width, c.width).data, m = [];
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (((y + 4) * 8 + 4) * c.width + (x + 4) * 8 + 4) * 4; m.push(d[i] + d[i + 1] + d[i + 2] < 384 ? 1 : 0); }
      return { n, m, pecas: jogo.comps.filter(Boolean).map((c) => [c.k, c.x, jogo.H - c.y]).sort((a, b) => a[0] - b[0]), fachos: jogo.luz.fachos.length, ventos: jogo.vento.respiros.length }; });
    assert.equal(r.pecas.length, 5); assert.deepEqual([r.fachos, r.ventos], [1, 1]);
    const lido = leQR(r.m, r.n).texto; assert.ok(lido.startsWith('https://elementos.vitorsilverio.dev/#q='), lido.slice(0, 60));
    await o.evaluate((e) => { location.hash = e; }, lido.slice(lido.indexOf('#'))); await o.waitForFunction(() => document.body.dataset.tela === 'livre'); await assenta(o);
    const c = await o.evaluate(() => ({ pecas: jogo.comps.filter(Boolean).map((c) => [c.k, c.x, jogo.H - c.y]).sort((a, b) => a[0] - b[0]), fachos: jogo.luz.fachos.length, ventos: jogo.vento.respiros.length }));
    assert.deepEqual(c, { pecas: r.pecas, fachos: r.fachos, ventos: r.ventos }); assert.deepEqual([...p.erros, ...o.erros], []);
  } finally { await p.fecha(); await o.fecha(); }
});

teste('no celular, todo grupo do menu cabe na largura, e cada botão tem tamanho de dedo', async () => {
  const p = await abre(CELULAR);
  try {
    await livre(p); await p.evaluate(() => jogo.placar.anota('e', jogo.BESTIARIO.e.map((e) => e.id)));
    const grupos = await p.evaluate(() => jogo.livre.gruposL().map(([c]) => c.id)); assert.ok(grupos.includes('forca'), grupos.join());
    for (const g of grupos) {
      await menuLivre(p, g); await assenta(p); const m = await mede(p);
      const r = await p.evaluate(() => { const e = document.getElementById('gaveta'), c = e.getBoundingClientRect(); return { fora: c.left < 0 || c.right > innerWidth + 0.5 || c.top < 0 || c.bottom > innerHeight + 0.5, sobra: e.scrollWidth - e.clientWidth, ruins: [...e.querySelectorAll('button')].map((b) => [b.textContent.trim(), b.getBoundingClientRect(), b.scrollWidth - b.clientWidth]).filter(([, q, s]) => q.width < 44 || q.height < 41.5 || s > 1 || q.left < c.left || q.right > c.right).map(([t, q, s]) => [t, q.width, q.height, s]) }; });
      assert.deepEqual(r, { fora: false, sobra: 0, ruins: [] }, g); assert.ok(m); await p.evaluate(() => document.querySelector('#gaveta .fecha').click());
    }
    assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});

teste('criar fase no celular: a folha cabe na largura, quem cria vence, e a fase chega jogável em outro aparelho, nos dois idiomas', async () => {
  const p = await abre(CELULAR, { deviceScaleFactor: 3.39, isMobile: true }), o = await abre(CELULAR);
  try {
    await livre(p); await p.evaluate(() => { const H = jogo.H; jogo.limpa(); for (let x = 0; x < jogo.W; x++) for (let h = 0; h < 5; h++) jogo.poe((H - 1 - h) * jogo.W + x, 1, 0); jogo.livre.poeObj({ t: 'flor', x: 90, y: H - 6 }); });
    await p.click('#abremenu'); await p.click('#abrecriar'); await assenta(p);
    const m = await p.evaluate(() => { const f = document.getElementById('criar'), b = [...f.querySelectorAll('button')].map((e) => { const c = e.getBoundingClientRect(); return [e.id || e.className, c.width, c.height, c.left, c.right]; }); return { sobra: f.scrollWidth - f.clientWidth, b }; });
    assert.equal(m.sobra, 0); for (const [id, w, h, a, d] of m.b) assert.ok(w >= 44 && h >= 44 && a >= 0 && d <= 320, `${id}: ${[w, h, a, d]}`);
    await p.click('#u-1'); await p.click('#testar'); await assenta(p); assert.equal(await p.evaluate(() => document.body.dataset.feita), 'teste');
    const c = await p.locator('#tela').boundingBox(), v = await p.evaluate(() => jogo.H), X = c.x + 92 * c.width / 176, Z = c.y + (v - 40) * c.height / v;
    await p.mouse.click(X, Z); for (let k = 0; k < 40 && !(await p.evaluate(() => jogo.J.fim)); k++) { await p.mouse.move(X, Z); await p.mouse.down(); await p.waitForTimeout(160); await p.mouse.up(); await p.waitForTimeout(80); }
    await p.waitForSelector('#fim:not([hidden])', { timeout: 30000 }); assert.equal(await p.textContent('#fimt'), 'Você venceu a sua fase!'); await p.click('#proxima'); await p.waitForSelector('#envio:not([hidden])');
    const elo = await p.evaluate(() => jogo.livre.elo); await o.evaluate((e) => { location.hash = e; }, elo.slice(elo.indexOf('#'))); await o.waitForFunction(() => document.body.dataset.feita === 'veio'); assert.equal(await o.textContent('#alvo'), 'Regue a flor');
    assert.deepEqual([...p.erros, ...o.erros], []);
  } finally { await p.fecha(); await o.fecha(); }
});
