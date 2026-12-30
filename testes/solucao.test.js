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

// Mão tremida: cada ponto do traço erra até 3 células (uns 7 px no celular) para qualquer lado.
for (const [n, resolve] of Object.entries(SOLUCOES)) {
  test(`fase ${n} aceita mão tremida`, () => {
    const p = fase(+n, { semente: 11 }), { t, segura, peca } = p;
    let q = 77;
    const erro = () => { q = (q * 1103515245 + 12345) & 0x7fffffff; return (q / 0x7fffffff) * 6 - 3; };
    p.t = (pts, passo) => t(pts.map(([x, h]) => [x + erro(), h + erro()]), passo);
    p.segura = (x, h, k) => segura(x + erro(), h + erro(), k);
    p.peca = (x, h) => peca(x + erro(), h + erro());
    assert.equal(resolve(p), 'ganhou', p.jogo.J.motivo);
  });
}
