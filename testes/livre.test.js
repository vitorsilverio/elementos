import test from 'node:test';
import assert from 'node:assert/strict';
import { livre } from './pagina.js';

const AREIA = 2, AGUA = 3, PLANTA = 4, FOGO = 5, BRASA = 6;
const peca = (p, k) => p.jogo.comps.find((c) => c && c.k === k);
const linhaMedia = (p, m) => { let s = 0, n = 0; p.jogo.mat.forEach((v, i) => { if (v === m) { s += (i / p.jogo.W) | 0; n++; } }); return s / n; };

test('areia cai e forma monte', () => {
  const p = livre(); p.usa('Areia'); p.traco([[60, 40], [100, 40]]); p.quadros(200);
  const y = linhaMedia(p, AREIA);
  assert.ok(y > p.jogo.H - 13 && y < p.jogo.H - 1.5, `linha média ${y}`);
});

test('água escorre e nivela', () => {
  const p = livre(); p.usa('Água');
  for (let k = 0; k < 2; k++) { p.ev('pointerdown', 80, 150); p.quadros(40); p.ev('pointerup', 80, 150); p.quadros(300); }
  const colunas = new Set(); p.jogo.mat.forEach((v, i) => v === AGUA && colunas.add(i % p.jogo.W));
  assert.ok(colunas.size > p.jogo.W * 0.9, `${colunas.size} colunas`);
});

test('planta cresce com água', () => {
  const p = livre(), Y = p.jogo.H - 1;
  p.usa('Cipó'); p.traco([[80, Y], [90, Y]]); const antes = p.conta(PLANTA);
  p.usa('Água'); for (let k = 0; k < 5; k++) { p.ev('pointerdown', 70, Y - 10); p.quadros(8); p.ev('pointerup', 70, Y - 10); p.quadros(200); }
  assert.ok(p.conta(PLANTA) > antes * 2, `${antes} para ${p.conta(PLANTA)}`);
});

test('fogo queima planta, e água apaga fogo', () => {
  const p = livre(), { jogo } = p;
  p.usa('Cipó'); p.traco([[60, 240], [60, 150]]); const antes = p.conta(PLANTA);
  p.usa('Fogo'); p.traco([[56, 150], [64, 150]]); p.quadros(1500);
  assert.ok(p.conta(PLANTA) < antes * 0.35);
  for (let x = 60; x < 80; x++) jogo.poe((jogo.H - 1) * jogo.W + x, BRASA, 200);
  p.usa('Água'); p.traco([[60, 200], [80, 200], [60, 200]]); p.quadros(90);
  assert.ok(p.conta(FOGO) + p.conta(BRASA) < 8);
});

test('a lâmpada só acende com a volta fechada', () => {
  const p = livre();
  p.solta('Pilha', 88, 200); p.solta('Lâmpada', 88, 100);
  const pi = peca(p, 0), la = peca(p, 1), yp = pi.y + 4, yl = la.y + 19;
  p.usa('Fio'); p.traco([[pi.x - 1, yp], [40, yp], [40, yl], [la.x - 1, yl]]); p.quadros(60);
  assert.ok(la.on < 0.02);
  p.traco([[pi.x + 25, yp], [135, yp], [135, yl], [la.x + 21, yl]]); p.quadros(60);
  assert.ok(la.on > 0.9);
  p.usa('Apagar'); p.traco([[40, 150], [41, 150]]); p.quadros(60);
  assert.ok(la.on < 0.02);
  p.usa('Fio'); p.traco([[40, 140], [40, 160]]); p.quadros(60);
  assert.ok(la.on > 0.9);
});

test('em série a tensão se divide', () => {
  const p = livre();
  p.usa('Fio'); p.traco([[30, 90], [146, 90], [146, 220], [30, 220], [30, 90]]);
  p.solta('Pilha', 88, 223); p.solta('Lâmpada', 60, 86); p.solta('Motor', 115, 93); p.quadros(300);
  const soma = Math.abs(peca(p, 1).v) + Math.abs(peca(p, 2).v);
  assert.ok(Math.abs(soma - 8.53) < 0.1, `${soma} V`);
  assert.ok(Math.abs(peca(p, 2).on) > 0.3);
});

function lagoa(encapa) {                    // circuito com uma prateleira de água entre os dois polos
  const p = livre();
  p.jogo.placar.anota('e', ['surpresa-planta']);   // só entra no menu depois de descoberta
  p.usa('Fio'); p.traco([[30, 60], [146, 60], [146, 220], [30, 220], [30, 60]]);
  p.solta('Pilha', 88, 223); p.solta('Lâmpada', 60, 57);
  p.usa('Parede'); p.traco([[34, 200], [142, 200]]);
  if (encapa) { p.usa('Borracha'); p.traco([[30, 62], [30, 216]]); p.traco([[146, 62], [146, 216]]); }
  p.quadros(80); const seco = peca(p, 1).on; assert.ok(seco > 0.9);
  p.usa('Água'); p.ev('pointerdown', 88, 150);
  let curto = 0, menor = 9;
  for (let k = 0; k < 240; k++) { if (k === 70) p.ev('pointerup', 88, 150); p.quadros(1); curto += p.jogo.emCurto; menor = Math.min(menor, peca(p, 1).on); }
  return { p, seco, curto, menor };
}

test('água entre os polos dá curto, ferve, e a lâmpada volta', () => {
  const { p, seco, curto, menor } = lagoa(false);
  assert.ok(curto > 10 && menor < seco * 0.5);
  p.quadros(2400);
  assert.ok(peca(p, 1).on > 0.8, `brilho ${peca(p, 1).on}`);
});

test('borracha protege o fio da água', () => {
  const { curto, menor } = lagoa(true);
  assert.equal(curto, 0);
  assert.ok(menor > 0.9);
});

test('limpar esvazia e cena volta', () => {
  const p = livre();
  assert.ok(p.jogo.mat.every((v) => !v));
  p.botao('cena'); p.quadros(2);
  assert.equal(p.jogo.comps.length, 3);
  assert.deepEqual(p.erros, []);
});
