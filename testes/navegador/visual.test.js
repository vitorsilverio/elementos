import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { abre, assenta, desliga, liga } from './pagina.js';
before(liga); after(desliga);
for (const [nome, preparo] of [['com o Lume', null], ['sem placa', () => { HTMLCanvasElement.prototype.getContext = ((g) => function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); })(HTMLCanvasElement.prototype.getContext); }], ['com defeito', () => { WebGLRenderingContext.prototype.drawArrays = () => { throw Error('x'); }; }]]) test(`linha do visual, ${nome}`, async () => {
  const p = await abre([320, 551], { deviceScaleFactor: 3.375, hasTouch: true, ...(preparo ? { preparo } : {}) });
  try {
    const olha = async (q) => {
      await p.evaluate(() => document.getElementById('abreop').click()); await p.waitForFunction(() => document.body.dataset.tela === 'opcoes'); await assenta(p);
      const r = await p.evaluate(() => { const e = document.getElementById('visual'), r = e.getBoundingClientRect(), s = document.getElementById('opcoes'); return { t: e.textContent, c: r.top, b: r.bottom, e: r.left, d: r.right, h: innerHeight, rola: s.scrollHeight - s.clientHeight, letra: getComputedStyle(e).fontSize }; });
      console.log('LINHA', nome, q, JSON.stringify(r)); assert.ok(r.c > 0 && r.b < r.h && r.e >= 0 && r.d <= 320); return r.t;
    };
    await olha('antes'); await p.evaluate(() => jogo.vai('menu'));
    await p.evaluate(() => jogo.vai('fase', jogo.acha('agua', 1))); await p.waitForTimeout(10000); await p.evaluate(() => jogo.vai('menu'));
    const t = await olha('depois'); console.log('FOTO', nome, (await p.screenshot({ type: 'jpeg', quality: 55, scale: 'css' })).toString('base64'));
    if (!preparo) assert.match(t, /Lume, (\d+ quadros|ainda)|código Lume L/); else assert.match(t, /simples/);
    assert.deepEqual(p.erros, []);
  } finally { await p.fecha(); }
});
