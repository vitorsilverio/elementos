// Fase calma não tem pressa: quem olha, pensa ou erra antes ainda vence, e a cena não entope enquanto isso.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const { luz } = SOLUCOES;
const passa = (p, seg) => { for (let k = 0; k < seg * 60 && !p.jogo.J.fim; k++) p.jogo.passo(); };     // só a simulação, sem desenhar
const comeca = (n, semente) => { const p = fase('luz', n, { semente, altura: [570, 430, 720][semente % 3] }); p.segura(5, 190, 2); return p; };
const vence = (p, n) => assert.equal(luz[n](p), 'ganhou', p.jogo.J.motivo);

for (const n of Object.keys(luz)) for (const [seg, semente] of [[5, 1], [20, 2], [60, 3]]) test(`luz ${n}: a solução vale depois de ${seg} segundos`, () => { const p = comeca(n, semente); passa(p, seg); vence(p, n); });

for (const n of ['Concha', 'Cometa', 'Aurora']) test(`luz ${n}: o pó que chega é o pó que sai`, () => {
  const p = comeca(n, 4); passa(p, 60); const a = p.conta(31); passa(p, 120); const b = p.conta(31);
  assert.ok(b < a * 1.2 + 20 && b < 700, `${a} e depois ${b}`);
});

test('luz Aurora: prisma certo e espelho só um minuto depois', () => {
  const p = comeca('Aurora', 2), { t } = p; p.t = (...a) => { p.t = t; passa(p, 60); t(...a); }; vence(p, 'Aurora');
});

for (const [oQue, x] of [['perto demais da fresta', 40], ['longe demais', 86]]) test(`luz Aurora: prisma ${oQue}, corrigido depois`, () => {
  const p = comeca('Aurora', 5), { peca, usa } = p; usa('Prisma'); peca(x, 150); passa(p, 20);
  p.peca = (a, h) => peca(a, h, [x, 150]); vence(p, 'Aurora');
});

test('luz Aurora: a cor errada na gruta se conserta', () => {
  const p = comeca('Aurora', 6), aceso = (c) => [...p.jogo.mat].filter((m, i) => m === 31 && p.jogo.dat[i] > 47 && (p.jogo.dat[i] & 7) === c).length;
  p.usa('Espelho'); p.t([[64, 160], [82, 145]]); p.quadros(4);
  const e = p.jogo.luz.espelhos[0], Y = (h) => p.jogo.H - 1 - h, L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0), [x, y] = [e.x0, e.y0];
  p.ev('pointerdown', e.x1, e.y1); let a = 0.2; for (; a < 1.4 && p.jogo.luz.cores[Y(78) * p.jogo.W + 121] !== 7; a += 0.02) { p.ev('pointermove', x + Math.cos(a) * L, y + Math.sin(a) * L); p.quadros(3); } p.ev('pointerup', 0, 0);
  passa(p, 15); assert.ok(aceso(7) > 15, `${aceso(7)}`); assert.equal(p.jogo.luz.corolas[0].a, 0);
  p.usa('Apagar'); const m = p.jogo.luz.espelhos[0], cx = (m.x0 + m.x1) / 2, h = p.jogo.H - 1 - (m.y0 + m.y1) / 2; p.t([[cx - 6, h + 6], [cx + 6, h - 6]], 2); assert.equal(p.jogo.luz.espelhos.length, 0);
  vence(p, 'Aurora');
});

test('luz Eclipse: perder uma noite não acaba a fase; gastar o pó longe da flor, sim', () => {
  const p = comeca('Eclipse', 3); passa(p, 40); assert.equal(p.jogo.J.fim, ''); vence(p, 'Eclipse');
  const q = comeca('Eclipse', 3); q.usa('Pó de concha'); for (let k = 0; k < 8; k++) q.segura(82, 110, 60); passa(q, 45); assert.equal(q.jogo.J.fim, 'perdeu'); assert.equal(q.jogo.J.motivo, 'Acabou o material');
});
