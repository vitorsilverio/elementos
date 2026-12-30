import test from 'node:test';
import assert from 'node:assert/strict';
import { fase, livre } from './pagina.js';
import { sorte, dedo, risca } from './dedo.js';

const TRACOS = {
  'em dois traços, levantando o dedo no meio': [[[52, 39], [62, 39], [70, 52], [98, 52]], [[98, 52], [98, 62], [20, 62], [20, 39], [25, 39]]],
  'raspando na borda da moldura': [[[52, 39], [62, 39], [70, 52], [98, 52], [98, 66], [13, 66], [13, 39], [25, 39]]],
};
for (const [jeito, tracos] of Object.entries(TRACOS)) {
  test(`dedo de verdade liga a pilha ${jeito}`, () => {
    for (let s = 1; s <= 4; s++) for (const erro of [2.5, 4]) {
      const r = sorte(s * 7 + erro * 10), p = fase('fogo', 'Curto', { semente: s }); p.usa('Fio');
      for (const t of tracos) risca(p, dedo(t, r, { erro }));
      assert.equal(p.ate(2500), 'ganhou', `semente ${s}, erro ${erro}`);
    }
  });
}

test('o fio que sai da moldura e volta não se parte', () => {
  const p = fase('fogo', 'Curto'), FIO = 9; p.usa('Fio');
  risca(p, [[30, 100], [50, 106], [60, 118], [70, 119], [80, 117], [90, 104], [100, 100]]); p.quadros(4);
  const nos = new Set(); for (let i = 0; i < p.jogo.mat.length; i++) if (p.jogo.mat[i] === FIO) nos.add(p.jogo.net[i]);
  assert.equal(nos.size, 1);
});

test('no meio da folha, longe de tudo, o fio começa e acaba onde o dedo foi', () => {
  const p = livre(), Y = p.jogo.H - 1; p.usa('Fio');
  p.traco([[40, Y - 60], [90, Y - 60]], 1, 2); p.traco([[40, Y - 80], [90, Y - 80]], 1, 2); p.quadros(4);
  assert.equal(new Set([...p.jogo.net].filter(Boolean)).size, 2);
});
