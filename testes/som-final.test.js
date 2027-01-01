// O que soa nos dois últimos capítulos: o pavio e a porta já conhecidos, e a música de cada um.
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

test('a corda que queima chia como o pavio', () => {
  for (const [c, n] of [['quase', 'Fósforo'], ['grande', 'Trio']]) { const { toca, nivel } = ouve(c, n); assert.ok(nivel.pavio > 0.5, n); assert.ok(!toca.calco, n); }
});
test('a porta que para no alto toca a tranca', () => { assert.equal(ouve('grande', 'Sexteto').toca.tranca, 1); });
test('Quase nada reveza as músicas dos desafios, e o Grande final fica com a dele em todas as fases', () => {
  const { jogo } = fase('quase', 'Um palmo'); let m = [];
  jogo.som.musica = (l) => { m = l; };
  for (const c of jogo.CAPITULOS.filter((o) => ['quase', 'grande'].includes(o.id))) for (const f of c.fases) {
    jogo.vai('fase', f); assert.deepEqual(m.includes('m-grande') && m.length === 1, c.id === 'grande', f.nome); assert.ok(!m.includes('m-corrida'), f.nome);
  }
  jogo.vai('fase', jogo.acha('planta', jogo.CAPITULOS.find((c) => c.id === 'planta').fases.find((f) => f.espera).nome)); assert.deepEqual([...m], ['m-corrida']);
});
