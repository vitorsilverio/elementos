// O que soa no capítulo da Terra: cada coisa com o som dela, e o desabamento sem o som de rocha que racha.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

function caderno(p) {            // um som de mentira, que anota o que tocou
  const { som } = p.jogo, toca = {}, nivel = {};
  Object.defineProperty(som, 'ctx', { value: { currentTime: 0, state: 'running' } });
  som.toca = (n, o = {}) => { const k = o.como || n; toca[k] = (toca[k] || 0) + 1; };
  som.nivel = (n, v) => { nivel[n] = Math.max(nivel[n] || 0, v); };
  return { toca, nivel };
}
function ouve(cap, nome) {        // resolve a fase e devolve o que tocou
  const p = fase(cap, nome), t = caderno(p); p.quadros(24); SOLUCOES[cap][nome](p); p.quadros(20);
  assert.equal(p.jogo.J.fim, 'ganhou'); return t;
}

test('a pedra rola, bate e parte a rocha', () => {
  const { toca, nivel } = ouve('terra', 'Queda');
  assert.ok(toca.matacao && toca.estronda && nivel.rola > 0.3); assert.ok(!toca.racha && !toca.bate);
});
test('o teto do túnel comprido só soa quando cai, a escora firma e o tatu chega', () => {
  const p = fase('terra', 'Escora', { semente: 5, largura: 320, altura: 390 }), c = caderno(p); p.usa('Cavar'); p.t([[40, 49], [90, 49]], 2); p.quadros(300); assert.ok(!c.toca.desaba, 'racha calado');
  p.quadros(600); assert.equal(c.toca.desaba, 1); assert.ok(c.nivel.terra > 0.2); assert.ok(!c.toca.racha && !c.toca.estronda);
  assert.equal(ouve('terra', 'Túnel').toca.passinhos, 1);
  assert.equal(ouve('terra', 'Escora').toca.escora, 3);
});
test('a lama escorre', () => { assert.ok(ouve('terra', 'Lama').nivel.lama > 0.3); });
