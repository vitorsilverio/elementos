import test from 'node:test';
import assert from 'node:assert/strict';
import { fase, livre } from './pagina.js';

const FIO = 9;
const reta = (x0, y0, x1, y1, k = 60) => Array.from({ length: k + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / k, y0 + ((y1 - y0) * i) / k]);
function treme(pts, tanto) {
  let q = 7;
  const r = () => { q = (q * 1103515245 + 12345) & 0x7fffffff; return ((q / 0x7fffffff) * 2 - 1) * tanto; };
  return pts.map(([x, y]) => [x + r(), y + r()]);
}
const espessura = (p, x) => { let e = 0; for (let y = 0; y < p.jogo.H; y++) e += p.jogo.mat[y * p.jogo.W + x] === FIO; return e; };

test('o fio tem duas células de espessura', () => {
  const p = livre(); p.usa('Fio'); p.traco(reta(20, 60, 150, 60), 1, 2);
  for (let x = 25; x < 145; x++) assert.equal(espessura(p, x), 2);
});

test('repassar tremendo por cima não engrossa', () => {
  const p = livre(); p.usa('Fio'); p.traco(reta(20, 60, 150, 60), 1, 2); const antes = p.conta(FIO);
  for (let k = 0; k < 5; k++) p.traco(treme(reta(20, 60, 150, 60), 1.5), 1, 2);
  assert.ok(p.conta(FIO) - antes < 12, `${antes} para ${p.conta(FIO)}`);
});

test('repassar por cima não gasta material na fase', () => {
  const p = fase('fogo', 'Curto'); p.usa('Fio'); p.t(reta(30, 80, 100, 80), 2); const resta = p.jogo.J.cota[7];
  p.t(treme(reta(30, 80, 100, 80), 1.2), 2);
  assert.ok(resta - p.jogo.J.cota[7] < 12);
});

test('dedo parado tremendo não vira borrão', () => {
  const p = livre(); p.usa('Fio'); p.ev('pointerdown', 80, 120);
  for (let k = 0; k < 200; k++) { p.ev('pointermove', 80 + Math.sin(k) * 1.5, 120 + Math.cos(k * 1.7) * 1.5); p.quadros(1); }
  p.ev('pointerup', 80, 120);
  assert.ok(p.conta(FIO) <= 12, `${p.conta(FIO)} células`);
});

test('a espiral continua com voltas separadas', () => {
  const p = livre(), pts = []; p.usa('Fio');
  for (let t = 0; t <= 5 * 6.283; t += 0.12) { const r = 6 + t * 1.15; pts.push([60 + r * Math.cos(t), 80 + r * Math.sin(t)]); }
  p.traco(pts, 1, 2);
  let voltas = 0, antes = false;           // conta quantas vezes o fio aparece do centro para cima
  for (let y = 80; y > 30; y--) { const f = p.jogo.mat[y * p.jogo.W + 60] === FIO; if (f && !antes) voltas++; antes = f; }
  assert.equal(voltas, 5);
});

test('conduz só o que encosta', () => {
  const p = livre(); p.usa('Fio');
  p.traco(reta(20, 60, 150, 60), 1, 2); p.traco([[40, 80], [42, 65], [128, 65], [130, 80]], 1, 2); p.quadros(4);
  const nos = () => new Set([...p.jogo.net].filter((n) => n)).size;
  assert.equal(nos(), 2);
  p.traco(reta(80, 40, 80, 90), 1, 2); p.quadros(4);
  assert.equal(nos(), 1);
});
