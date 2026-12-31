// A lava e a pedra dela: quem encosta em algo firme fica, quem se forma no ar cai, quem boia na lava não afunda, e a pressão arranca a tampa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { anda, frio } from './solucoes.js';

const [AGUA, LAVA, BASALTO, POMES] = [3, 38, 39, 40], ESFRIAR = 25;
const cota = (p) => p.jogo.J.cota[ESFRIAR], pedras = (p) => p.jogo.metal.pecas;
const topo = (p, m) => { const i = p.jogo.mat.indexOf(m); return i < 0 ? 0 : p.jogo.H - 1 - ((i / p.jogo.W) | 0); };
const fases = ['Língua', 'Represa', 'Crosta', 'Pedregulho', 'Tampa', 'Cratera', 'Comporta', 'Chaminés', 'Canhão', 'Jangada', 'Bica', 'Ilha'];

test('a lava não vira pedra sozinha, e a boca não seca nem inunda a fase', () => {
  for (const n of ['Língua', 'Represa', 'Pedregulho', 'Chaminés', 'Cratera']) {
    const p = fase('lava', n); p.quadros(2400);
    assert.equal(p.conta(BASALTO), 0, n); assert.ok(p.conta(LAVA) > 20, n); assert.ok(p.conta(LAVA) < p.jogo.mat.length * 0.14, `${n}: ${p.conta(LAVA)}`); assert.equal(p.jogo.J.fim, '', n);
  }
});

test('esfriada na beirada, a lava fica: é chão, e nada dela cai', () => {
  const p = fase('lava', 'Língua'), cheia = cota(p); p.quadros(300); anda(p, [[48, 114], [80, 104]], 1); p.quadros(900);
  const n = p.conta(BASALTO); assert.ok(n > 60, `${n}`); assert.equal(pedras(p).length, 0);
  assert.ok(Math.abs(cheia - cota(p) - n) <= 12, 'cada célula de pedra gasta uma de material'); p.quadros(900); assert.ok(Math.abs(p.conta(BASALTO) - n) <= 2);
});

test('esfriada no ar, espera o dedo soltar e cai inteira', () => {
  const p = fase('lava', 'Pedregulho'); p.quadros(120); p.usa('Esfriar'); p.ev('pointerdown', 88, 130); p.quadros(200);
  assert.equal(pedras(p).length, 0, 'presa enquanto o dedo segura'); assert.ok(p.conta(BASALTO) > 40);
  p.ev('pointerup', 88, 130); p.quadros(3); assert.equal(pedras(p).length, 1); const h = pedras(p)[0].y; p.quadros(20); assert.ok(pedras(p)[0].y > h + 3);
});

test('o risco de frio espera a lava e depois derrete', () => {
  const p = fase('lava', 'Cratera'); anda(p, [[57, 78], [57, 92]], 1); assert.ok(p.jogo.lava.geada.length > 3); p.quadros(600); assert.ok(p.jogo.lava.geada.length > 0, 'dez segundos depois ainda está lá');
  const q = fase('lava', 'Língua'); anda(q, [[100, 118], [120, 118]], 1); const cheia = cota(q); q.quadros(1000); assert.equal(q.jogo.lava.geada.length, 0); assert.equal(cota(q), cheia, 'risco que nada tocou não gasta');
});

test('a crosta boia no lago de lava', () => {
  const p = fase('lava', 'Crosta'); anda(p, [[60, 58], [110, 58]], 1); p.quadros(30); const n = p.conta(BASALTO), h = topo(p, BASALTO); assert.ok(n > 40, `${n}`);
  p.quadros(900); assert.ok(topo(p, BASALTO) >= h - 2, `${topo(p, BASALTO)} de ${h}`); assert.ok(p.conta(BASALTO) > n * 0.7);
});

test('tampada, a boca acumula pressão e arranca a tampa', () => {
  const p = fase('lava', 'Canhão'); frio(p, 88, 68, 160); let maior = 0, voou = false;
  for (let k = 0; k < 500 && !voou; k++) { p.quadros(1); maior = Math.max(maior, ...p.jogo.lava.bocas.map((b) => b.press || 0)); voou = pedras(p).some((o) => o.vy < -1); }
  assert.ok(maior > 20, `${maior}`); assert.ok(voou);
});

test('Apagar devolve a pedra, a fixa e a que caiu', () => {
  const p = fase('lava', 'Língua'), cheia = cota(p); p.quadros(300); anda(p, [[48, 114], [70, 107]], 1); p.quadros(1000); assert.ok(cota(p) < cheia);
  p.usa('Apagar'); for (let h = 90; h <= 124; h += 3) p.t([[44, h], [96, h]], 2); p.quadros(60); assert.equal(p.conta(BASALTO), 0); assert.ok(cota(p) >= cheia - 14, `${cota(p)} de ${cheia}`);
});

test('na água, muita água vence a lava, e pouca água ferve', () => {
  const p = fase('lava', 'Ilha'); p.quadros(1200); assert.ok(p.conta(POMES) > 10);
  for (const n of ['Crosta', 'Comporta']) { const q = fase('lava', n); q.quadros(1200); assert.equal(q.conta(POMES), 0, n); }
});

// A ilha parte a água em duas. O nível é um só dos dois lados, e nada abaixo dele fica descoberto ao lado da água.
test('na Ilha, o mar tem o mesmo nível dos dois lados e cobre o que está abaixo dele', () => {
  for (const [semente, riscos] of [[1, []], [2, [[[45, 54], [45, 86]]]], [3, [[[45, 54], [45, 66]], [[75, 54], [75, 66]]]]]) {
    const p = fase('lava', 'Ilha', { semente }), { W, H, mat } = p.jogo, [, , mar] = p.jogo.J.def.mar;
    p.usa('Esfriar'); for (const r of riscos) p.t(r, 1);
    for (let k = 0; k < 8; k++) {
      p.quadros(300); const topo = (x, quais) => { for (let h = 110; h > 0; h--) if (quais.includes(mat[(H - 1 - h) * W + x])) return h; return 0; };
      const meio = (a, b) => { const l = []; for (let x = a; x <= b; x++) l.push(topo(x, [AGUA])); return l.sort((c, d) => c - d)[l.length >> 1]; };
      for (const [lado, a, b] of [['esquerda', 6, 34], ['direita', 90, 118]]) assert.ok(Math.abs(meio(a, b) - mar) <= 2, `sorteio ${semente}, ${lado}: água em ${meio(a, b)}, mar em ${mar}`);
      let secas = 0; for (let x = 36; x <= 84; x++) if (topo(x, [1, LAVA, BASALTO, POMES, AGUA]) < mar - 3) secas++;
      assert.ok(secas < 6, `sorteio ${semente}: ${secas} colunas abaixo do mar sem água`);
    }
  }
});

test('nenhum material passa do tamanho das listas, e nenhuma fase dá erro', () => {
  for (const n of fases) { const p = fase('lava', n); p.quadros(200); assert.ok(Math.max(...p.jogo.mat) < 64, n); assert.deepEqual(p.erros, [], n); }
});

test('os outros capítulos ficam sem lava', () => {

  const q = fase('metal', 'Sino'); q.quadros(300); assert.equal(q.conta(LAVA), 0); assert.equal(q.jogo.lava.bocas.length, 0); assert.equal(q.jogo.lava.geada.length, 0);
});
