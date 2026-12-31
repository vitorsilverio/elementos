// O que soa no capítulo Duplas: o arco-íris que se abre e o vidro que o sino parte.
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

test('a luz se abre na chuva', () => { assert.equal(ouve('duplas', 'Arco-íris').toca.leque, 1); });
test('o sino parte o vidro', () => { const { toca } = ouve('duplas', 'Soprano'); assert.ok(toca.sino); assert.equal(toca.trincado, 1); });
