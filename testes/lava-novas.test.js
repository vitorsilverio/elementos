import { novas } from './novas.js';
import { anda, frio } from './solucoes.js';

novas('lava', [
  ['Duas saídas', 'só a barragem', (p) => anda(p, [[110, 45], [110, 84]], 1), 3000],
  ['Duas saídas', 'só a ponte', (p) => anda(p, [[56, 58], [28, 51]], 1), 3000],
  ['Rojão', 'esfriar só a encosta', (p) => anda(p, [[96, 62], [114, 60]], 1), 2400],
  ['Rojão', 'pedra na boca, cedo demais', (p) => frio(p, 72, 90, 60), 2400],
]);
