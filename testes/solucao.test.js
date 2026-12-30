import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

for (const [n, resolve] of Object.entries(SOLUCOES)) {
  for (const semente of [1, 2, 3]) {
    test(`fase ${n} tem solução (semente ${semente})`, () => {
      const p = fase(+n, { semente, altura: [570, 430, 720][semente - 1] });
      assert.equal(resolve(p), 'ganhou', p.jogo.J.motivo);
      assert.deepEqual(p.erros, []);
    });
  }
}
