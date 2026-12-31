// O que soa no capítulo da Terra: cada coisa com o som dela, e o desabamento sem o som de rocha que racha.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

function ouve(cap, nome) {   // resolve a fase com um som de mentira e devolve o que tocou
  const p = fase(cap, nome), { som } = p.jogo, toca = {}, nivel = {};
  Object.defineProperty(som, 'ctx', { value: { currentTime: 0, state: 'running' } });
  som.toca = (n, o = {}) => { const k = o.como || n; toca[k] = (toca[k] || 0) + 1; };
  som.nivel = (n, v) => { nivel[n] = Math.max(nivel[n] || 0, v); };
  p.quadros(24); SOLUCOES[cap][nome](p); p.quadros(20);
  assert.equal(p.jogo.J.fim, 'ganhou'); return { toca, nivel };
}

test('a pedra rola, bate e parte a rocha', () => {
  const { toca, nivel } = ouve('terra', 'Queda');
  assert.ok(toca.matacao && toca.estronda && nivel.rola > 0.3); assert.ok(!toca.racha && !toca.bate);
});
test('o teto cai, a escora firma e o tatu chega', () => {
  const t = ouve('terra', 'Túnel'); assert.ok(t.toca.desaba && t.nivel.terra > 0.2); assert.equal(t.toca.passinhos, 1); assert.ok(!t.toca.racha && !t.toca.estronda);
  assert.equal(ouve('terra', 'Escora').toca.escora, 3);
});
test('a lama escorre', () => { assert.ok(ouve('terra', 'Lama').nivel.lama > 0.3); });
