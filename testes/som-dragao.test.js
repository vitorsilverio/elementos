// A chama que o sopro leva tem som próprio, e só enquanto alguém sopra.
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
  return { toca, nivel };   // vencer aqui depende da sorte da chama, e outro teste já cuida disso
}

test('a chama vai com o sopro', () => { const { nivel } = ouve('vento', 'Dragão'); assert.ok(nivel.lufada > 0.2 && nivel.sopro > 0.2); });
test('sem sopro, não', () => { assert.ok(!ouve('fogo', 'Fogão').nivel.lufada); });
