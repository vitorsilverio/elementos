// A lava é grossa, mas é líquida: escorre igual para os dois lados e se nivela.
import test from 'node:test';
import assert from 'node:assert/strict';
import { livre } from './pagina.js';

const LAVA = 38;
const colunas = (p) => { const { mat, W } = p.jogo, h = new Array(W).fill(0); mat.forEach((m, i) => { if (m === LAVA) h[i % W]++; }); return h; };
const media = (h, a, b) => h.slice(a, b).reduce((s, v) => s + v, 0) / (b - a);

test('um bloco de lava desmancha igual para a esquerda e para a direita', () => {
  let esq = 0, dir = 0;
  for (const semente of [1, 2, 3, 4]) {
    const p = livre({ semente }), { mat, dat, W, H } = p.jogo; for (let y = H - 60; y < H; y++) for (let x = 78; x < 98; x++) { mat[y * W + x] = LAVA; dat[y * W + x] = (x * 5 + y * 3) & 255; }
    p.quadros(150); const h = colunas(p); esq += media(h, 0, 78) * 78; dir += media(h, 98, 176) * 78; assert.ok(Math.max(...h) < 32, `ainda há um paredão de ${Math.max(...h)}`); assert.deepEqual(p.erros, []);
  }
  assert.ok(esq > 800 && dir > 800, `${esq} e ${dir}`); assert.ok(Math.abs(esq - dir) < (esq + dir) * 0.1, `esquerda ${Math.round(esq)}, direita ${Math.round(dir)}`);
});

test('debaixo da goteira o monte é baixo e tem os dois lados iguais, e depois a lava fica no nível', () => {
  const p = livre({ semente: 2 }), H = p.jogo.H; p.jogo.livre.poeObj({ t: 'goteira', x: 88, y: H - 160 }); p.quadros(500);
  let h = colunas(p); const e = media(h, 40, 64), d = media(h, 112, 136); assert.ok(e > 5 && Math.abs(e - d) < 5, `${e.toFixed(1)} e ${d.toFixed(1)}`);
  p.jogo.livre.tiraObj([...p.jogo.livre.objs][0]); p.quadros(1500); h = colunas(p); const m = media(h, 2, 174); assert.ok(Math.max(...h.slice(2, 174)) < m + 9 && Math.min(...h.slice(2, 174)) > m - 9, `média ${m.toFixed(1)}, de ${Math.min(...h.slice(2, 174))} a ${Math.max(...h)}`);
});
