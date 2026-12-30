// Girar o celular no meio da partida: nada se perde, a cena aparece inteira e o dedo acerta o lugar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase, livre } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const EM_PE = [360, 418], DEITADO = [470, 360], COM_BARRA = [470, 250], DUAS_BARRAS = [380, 226], QUASE = [380, 212], BAIXO = [470, 200];
const gira = (p, [l, a]) => { p.area.largura = l; p.area.altura = a; p.jogo.mede(); p.quadros(2); };
const pausado = (p) => p.w.document.body.hasAttribute('data-apertado');
const tela = (p) => p.w.document.getElementById('tela').getBoundingClientRect();
// o desenho contado do chão, que é a parte que não pode mudar
const parado = (p, m) => { const { mat, H, W } = p.jogo, l = []; mat.forEach((v, i) => { if (v === m) l.push(`${i % W},${H - 1 - ((i / W) | 0)}`); }); return l.sort().join(' '); };

test('deitar e levantar no meio da fase não recomeça nem apaga nada', () => {
  const p = fase('agua', 'Rampa', { largura: 360, altura: 418 });
  p.usa('Parede'); p.t([[60, 92], [90, 82]]); p.quadros(20);
  const { J } = p.jogo, antes = parado(p, 1), cota = J.cota[4], t = J.t;
  for (const onde of [DEITADO, COM_BARRA, EM_PE, DUAS_BARRAS, QUASE, DEITADO, EM_PE]) {
    gira(p, onde);
    assert.equal(p.jogo.J, J); assert.ok(J.t >= t); assert.equal(J.cota[4], cota); assert.ok(!pausado(p));
    if (onde === EM_PE) assert.equal(parado(p, 1), antes);
    const r = tela(p); assert.ok(r.height <= onde[1] + 1 && r.width <= onde[0] + 1, `${r.width}x${r.height} em ${onde}`);
  }
  p.usa('Parede'); p.t([[88, 83], [130, 68]]);
  assert.equal(p.ate(3000), 'ganhou');
  assert.deepEqual(p.erros, []);
});

test('toda fase cabe inteira deitada e mostra as 200 linhas', () => {
  const p = fase('agua', 'Rampa');
  for (const c of p.jogo.CAPITULOS) for (const f of c.fases) for (const onde of [DEITADO, COM_BARRA, DUAS_BARRAS]) {
    p.jogo.vai('fase', f); gira(p, onde);
    const r = tela(p); assert.equal(p.jogo.H, 200); assert.ok(Math.abs(r.width / 176 - onde[1] / 200) < 0.02);
  }
});

test('uma solução dada com o celular deitado funciona', () => {
  for (const onde of [DEITADO, COM_BARRA, DUAS_BARRAS]) {
    const p = fase('fogo', 'Sol', { semente: 3 }); gira(p, onde);
    assert.equal(SOLUCOES.fogo.Sol(p), 'ganhou');
    const q = fase('fogo', 'Curto', { semente: 3 }); gira(q, onde);   // fio: o traço mais fino do jogo
    assert.equal(SOLUCOES.fogo.Curto(q), 'ganhou');
  }
});

test('a criação da caixa livre encolhe em vez de perder o topo', () => {
  const p = livre({ largura: 360, altura: 560 }), alto = p.jogo.H;
  p.usa('Parede'); p.traco([[20, 12], [150, 12]]); p.traco([[20, alto - 30], [150, alto - 30]]);
  const antes = parado(p, 1);
  gira(p, DEITADO); assert.equal(parado(p, 1), antes);
  const r = tela(p); assert.ok(r.width < DEITADO[1] * 0.88 && r.height <= DEITADO[1] + 1);
  gira(p, EM_PE); assert.equal(parado(p, 1), antes);
});

test('a peça que estava no dedo não some ao girar', () => {
  const p = fase('fogo', 'Sol', { semente: 3 }), Y = (h) => p.jogo.H - 1 - h;
  p.usa('Lupa'); p.peca(104, 120); assert.equal(p.jogo.J.cota[12], 0);
  p.ev('pointerdown', 104, Y(120)); p.ev('pointermove', 100, Y(110)); p.quadros(2);
  gira(p, DEITADO);
  assert.equal(p.jogo.J.cota[12] + p.jogo.comps.filter((c) => c && c.k === 3).length, 1);
});

test('baixo demais para o dedo: pausa, avisa e continua de onde estava', () => {
  const p = fase('agua', 'Rampa', { largura: 360, altura: 418 });
  p.segura(60, 90, 30); const { J } = p.jogo, t = J.t;
  gira(p, BAIXO); assert.ok(pausado(p)); p.quadros(200);
  assert.equal(J.t, t);
  gira(p, EM_PE); assert.ok(!pausado(p)); p.quadros(50);
  assert.ok(J.t > t); assert.equal(p.jogo.J, J);
  gira(p, BAIXO); p.jogo.vai('menu'); assert.ok(!pausado(p));
});

test('abrir o jogo sem espaço para a cena não quebra a página', () => {
  const p = abre({ largura: 390, altura: 10 }); p.quadros(3);
  assert.ok(p.jogo.H >= 200);
  gira(p, EM_PE); p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); p.quadros(3);
  assert.deepEqual(p.erros, []);
});
