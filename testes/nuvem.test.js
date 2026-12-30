import test from 'node:test';
import assert from 'node:assert/strict';
import { fase, livre } from './pagina.js';

const AGUA = 3, VAPOR = 8;

function ferve() {
  const p = livre(), Y = p.jogo.H - 1;
  p.usa('Água'); for (let k = 0; k < 5; k++) p.traco([[10, Y - 20], [165, Y - 20]]);
  p.quadros(200);
  p.usa('Fogo'); for (let k = 0; k < 5; k++) p.traco([[60, Y - 26], [110, Y - 26]], 1, 3);
  return p;
}

test('a céu aberto o vapor sobe, junta-se em nuvem, chove e a nuvem some', () => {
  const p = ferve();
  p.quadros(30);
  assert.ok(p.conta(VAPOR) > 100);
  let maior = 0, choveu = false;
  for (let k = 0; k < 1500; k++) { p.quadros(1); for (const n of p.jogo.nuvens) { maior = Math.max(maior, n.m); choveu ||= !!n.chove; } }
  assert.ok(maior >= 46, `a maior nuvem juntou ${maior}`);
  assert.ok(choveu);
  assert.equal(p.jogo.nuvens.length, 0);
  assert.equal(p.conta(VAPOR), 0);
});

test('sob teto baixo a nuvem fica embaixo dele', () => {
  const p = livre(), Y = p.jogo.H - 1;
  p.usa('Parede'); p.traco([[2, Y - 60], [173, Y - 60]]);
  p.usa('Água'); for (let k = 0; k < 5; k++) p.traco([[10, Y - 20], [165, Y - 20]]);
  p.quadros(200);
  p.usa('Fogo'); for (let k = 0; k < 3; k++) p.traco([[60, Y - 26], [110, Y - 26]], 1, 3);
  let vistas = 0;
  for (let k = 0; k < 600; k++) { p.quadros(1); for (const n of p.jogo.nuvens) { vistas++; assert.ok(n.y > Y - 60, `nuvem em ${Y - n.y}`); } }
  assert.ok(vistas > 100);
});

test('na fase da chuva, a nuvem sobe pela rampa antes de regar a flor', () => {
  const p = fase(3, { semente: 2 });
  p.usa('Fogo'); p.segura(108, 69, 25); p.quadros(150);
  for (let k = 0; k < 4; k++) { p.t([[80, 25], [130, 25]], 2); p.quadros(60); }
  let choveu = false;
  for (let k = 0; k < 2500 && !p.jogo.J.fim; k++) { p.quadros(1); choveu ||= p.jogo.nuvens.some((n) => n.chove && n.x < 70); }
  assert.ok(choveu);
  assert.equal(p.jogo.J.fim, 'ganhou');
  assert.ok(p.conta(AGUA) > 0);
});
