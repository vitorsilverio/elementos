// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';
import { anda, frio } from './solucoes.js';

atalhos('lava', [
  ['Comporta', 'só o pedregulho', (p) => { frio(p, 32, 130, 260); p.quadros(300); }],
  ['Comporta', 'só a crosta', (p) => anda(p, [[82, 39], [142, 39]], 1)],
  ['Chaminés', 'só a mais baixa', (p) => frio(p, 44, 86, 260)],
  ['Canhão', 'frio ao lado da boca', (p) => frio(p, 66, 64, 200)],
  ['Jangada', 'língua curta', (p) => { p.quadros(300); anda(p, [[24, 110], [38, 105]], 1); }],
  ['Bica', 'língua curta', (p) => { p.quadros(300); anda(p, [[34, 116], [38, 114]], 1); }],
  ['Ilha', 'esfriar o meio da boca', (p) => { for (let k = 0; k < 4; k++) { frio(p, 60, 58, 120); p.quadros(200); } }],
], [2, 2]);
