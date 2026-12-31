// O equivalente a despejar tudo num canto: segurar o dedo frio parado em cinco lugares do alto da moldura e em dois do meio dela.
// Ficam de fora as fases em que segurar é a ideia: Pedregulho, Tampa, Comporta, Chaminés e Canhão.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';

const { fases } = abre().jogo.CAPITULOS.find((c) => c.id === 'lava');
for (const nome of ['Língua', 'Represa', 'Crosta', 'Cratera', 'Jangada', 'Bica', 'Ilha']) {
  test(`lava ${nome}: segurar o frio num lugar só não vence`, () => {
    const [x0, h0, x1, h1] = [...fases].find((f) => f.nome === nome).zona;
    const alto = h1 - 3, meio = (h0 + h1) / 2, em = (q) => x0 + 2 + (x1 - x0 - 4) * q;
    for (const [x, h] of [[em(0), alto], [em(0.25), alto], [em(0.5), alto], [em(0.75), alto], [em(1), alto], [em(0.35), meio], [em(0.65), meio]]) {
      const p = fase('lava', nome, { semente: 3 }); p.usa('Esfriar'); p.segura(x, h, 400);
      assert.notEqual(p.ate(500), 'ganhou', `em x = ${Math.round(x)}, h = ${Math.round(h)}`);
    }
  });
}
