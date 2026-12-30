import test from 'node:test';
import assert from 'node:assert/strict';
import { livre, fase } from './pagina.js';

const PAREDE = 1, AGUA = 3, FOGO = 5, VAPOR = 8, GELO = 21, QUENTE = 22, RACHA = 23, FRIA = 4;
const bloco = (p, x0, y0, x1, y1, m, d = 200) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) p.jogo.poe(y * p.jogo.W + x, m, d); };

test('a pedra fria congela a água em volta, até certa distância, e o gelo fica sem ela', () => {
  const p = livre(), { jogo } = p, y = jogo.H - 1;
  bloco(p, 0, y - 40, 175, y, AGUA, 0);
  const c = jogo.carimba(FRIA, 80, y - 14); p.quadros(900);
  const n = p.conta(GELO);
  assert.ok(n > 250, `${n} de gelo`);
  jogo.mat.forEach((m, i) => { if (m === GELO) assert.ok(Math.abs((i % jogo.W) - c.x - 6) < 22, 'gelo longe demais'); });
  p.quadros(600);
  assert.ok(p.conta(GELO) < n * 1.6, 'o gelo não para de crescer');
});

test('fogo e pedra em brasa derretem o gelo, e a brasa ferve a água', () => {
  const p = livre(), { jogo } = p, y = jogo.H - 1;
  bloco(p, 60, y - 6, 100, y, QUENTE); bloco(p, 70, y - 12, 90, y - 7, GELO, 0);
  p.quadros(300);
  assert.ok(p.conta(GELO) < 70, `${p.conta(GELO)} de gelo`);
  assert.ok(p.conta(VAPOR) + jogo.nuvens.reduce((s, n) => s + n.m, 0) > 5);
  bloco(p, 20, y - 6, 40, y, GELO, 0); const antes = p.conta(GELO);
  for (let k = 0; k < 20; k++) { bloco(p, 20, y - 9, 40, y - 7, FOGO, 25); p.quadros(5); }
  assert.ok(p.conta(GELO) < antes - 25, `de ${antes} para ${p.conta(GELO)} de gelo`);
});

test('água na trinca não parte a rocha; água que congela na trinca, sim', () => {
  const p = livre(), { jogo } = p, y = jogo.H - 1;
  bloco(p, 60, y - 30, 90, y, RACHA); bloco(p, 74, y - 30, 76, y - 6, AGUA, 0);
  p.quadros(300);
  assert.equal(p.conta(RACHA), 31 * 31 - 3 * 25);
  jogo.carimba(FRIA, 69, y - 43); bloco(p, 58, y - 42, 59, y - 30, PAREDE); bloco(p, 91, y - 42, 92, y - 30, PAREDE); bloco(p, 60, y - 34, 90, y - 31, AGUA, 0);
  p.quadros(400);
  assert.equal(p.conta(RACHA), 0);
});

test('sem material e sem água avançando, a fase da Água avisa', () => {
  const p = fase('agua', 'Rampa');
  p.usa('Parede'); for (let k = 0; k < 6; k++) p.t([[58, 118 - k * 5], [130, 118 - k * 5]]);
  assert.equal(p.ate(2500), 'perdeu');
  assert.equal(p.jogo.J.motivo, 'Acabou o material');
});

test('cavar só tira terra', () => {
  const p = fase('agua', 'Canal'), { jogo } = p, antes = p.conta(PAREDE);
  p.usa('Cavar'); p.t([[60, 110], [120, 110]], 2);
  assert.equal(p.conta(PAREDE), antes);
});
