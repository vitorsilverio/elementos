// As músicas dos desafios: as cinco se revezam, o Grande final tem a dele, e fase contra o relógio segue com a agitada.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { abre } from './pagina.js';

const { w, jogo } = abre(), { som, vai } = jogo, cap = jogo.CAPITULOS.find((c) => c.desafio);
after(() => w.close());
const toca = (f) => { som.musica([]); vai('fase', f); return [...som.lista]; };

test('as cinco se revezam nos desafios', () => {
  const l = cap.fases.map(toca), pressa = (f) => f.espera || f.pressa, calmas = l.filter((_, i) => !pressa(cap.fases[i]));
  for (const x of calmas) assert.equal(new Set(x).size, 5);
  for (let i = 1; i < calmas.length; i++) assert.notEqual(calmas[i][0], calmas[i - 1][0]);
  assert.equal(new Set(calmas.map((x) => x[0])).size, 5);
  assert.ok(!toca(jogo.acha('agua', 'Rampa')).includes('m-ponta'));
});
test('Grande final e relógio', () => {
  const nome = cap.nome, f = cap.fases[0];
  cap.nome = 'Grande final'; assert.deepEqual(toca(f), ['m-grande']); cap.nome = nome;
  f.pressa = 1; assert.deepEqual(toca(f), ['m-corrida']); delete f.pressa;
});
