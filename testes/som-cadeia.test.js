// O que soa no capítulo Reação em cadeia: o calço ao Soltar, a porta que chega ao alto e o pavio que o fogo come.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

function ouve(cap, nome) {   // resolve a fase com um som de mentira e devolve o que tocou, e o que soou antes do Soltar
  const p = fase(cap, nome), { som } = p.jogo, toca = {}, nivel = {}, antes = {};
  Object.defineProperty(som, 'ctx', { value: { currentTime: 0, state: 'running' } });
  som.toca = (n, o = {}) => { const k = o.como || n; toca[k] = (toca[k] || 0) + 1; if (p.jogo.J.def.parte && !p.jogo.J.solto) antes[k] = 1; };
  som.nivel = (n, v) => { nivel[n] = Math.max(nivel[n] || 0, v); if (v > 0.05 && p.jogo.J.def.parte && !p.jogo.J.solto) antes[n] = 1; };
  p.quadros(24); SOLUCOES[cap][nome](p); p.quadros(20);
  assert.equal(p.jogo.J.fim, 'ganhou'); return { toca, nivel, antes };
}

test('Soltar toca o calço uma vez, e a pedra que rola não estala como casca de lava', () => {
  const { toca, nivel, antes } = ouve('cadeia', 'Três sinos');
  assert.equal(toca.calco, 1); assert.ok(!antes.calco); assert.ok(!toca.tranca); assert.ok(!toca.gela); assert.ok(nivel.rola > 0.3); assert.ok(!nivel.pavio);
});
test('a porta que para no alto toca a tranca uma vez, depois da corda', () => {
  for (const n of ['Partida', 'Passagem']) { const { toca, nivel } = ouve('cadeia', n); assert.equal(toca.tranca, 1, n); assert.ok(nivel.corda, n); }
});
test('o pavio chia enquanto queima, e só depois de Soltar', () => {
  const { nivel, antes } = ouve('cadeia', 'Estopim'); assert.ok(nivel.pavio > 0.5); assert.ok(!antes.pavio);
});
test('fora do capítulo nada disso toca', () => {
  for (const [c, n] of [['fogo', 'Pavio'], ['metal', 'Contrapeso']]) { const { toca, nivel } = ouve(c, n); assert.ok(!toca.calco && !toca.tranca && !nivel.pavio, n); }
});
