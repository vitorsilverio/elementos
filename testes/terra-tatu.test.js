// O tatu à espera de um teto rachado não pode parecer travado, e a areia da Elevador não pode demorar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { cava, escora } from './solucoes.js';

test('diante do teto rachado, o tatu passeia em vez de ficar parado tremendo, e não entra debaixo dele', () => {
  const p = fase('terra', 'Escora', { semente: 3 }), t = p.jogo.terra.tatus[0]; p.quadros(24); cava(p, [[40, 49], [66, 49]]);
  let parado = 0, pior = 0, x = t.x, susto = 0, maisLonge = t.x;
  for (let k = 0; k < 420; k++) { p.quadros(1); parado = Math.abs(t.x - x) < 0.01 && !t.bola ? parado + 1 : 0; x = t.x; pior = Math.max(pior, parado); if (t.medo) susto++; maisLonge = Math.max(maisLonge, t.x); }
  assert.ok(susto > 60, 'levou o susto'); assert.ok(pior < 60, `parado por ${pior} quadros`); assert.ok(maisLonge < 60, `chegou a ${maisLonge | 0}`);
});
test('com a escora posta, ele segue até a toca', () => {
  const p = fase('terra', 'Escora', { semente: 3 }); p.quadros(24); cava(p, [[40, 49], [62, 49]]); p.quadros(200); escora(p, 53, 48); cava(p, [[62, 49], [90, 49]]); escora(p, 78, 48); cava(p, [[90, 49], [116, 49]]); escora(p, 103, 48); cava(p, [[116, 49], [140, 49]]);
  assert.equal(p.ate(3000), 'ganhou');
});
test('Elevador: a areia desce em poucos segundos depois do furo', () => {
  for (const furo of [[[88, 78], [88, 60]], [[86, 72], [86, 62]], [[85, 80], [90, 58]]]) {
    const p = fase('terra', 'Elevador', { semente: 2 }), t = p.jogo.terra.tatus[0]; p.quadros(24); cava(p, furo); const antes = p.jogo.J.t;
    while (p.jogo.H - 1 - t.y > 60 && p.jogo.J.t - antes < 2000) p.quadros(1);
    assert.ok(p.jogo.J.t - antes < 13 * 60, `${((p.jogo.J.t - antes) / 60) | 0} segundos até ele sair do funil`); assert.equal(p.ate(1500), 'ganhou'); assert.ok(p.jogo.J.t - antes < 22 * 60);
  }
});
