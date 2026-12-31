// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';
import { anda, frio } from './solucoes.js';

atalhos('lava', [
  ['Língua', 'língua que não chega', (p) => { p.quadros(300); anda(p, [[48, 114], [88, 101]], 1); }],
  ['Represa', 'barragem baixa', (p) => anda(p, [[112, 56], [112, 70]], 1)],
  ['Crosta', 'crosta pela metade', (p) => anda(p, [[46, 58], [92, 58]], 1)],
  ['Pedregulho', 'pedra do outro lado do jorro', (p) => frio(p, 72, 130, 240)],
  ['Tampa', 'pedra pequena passa pelo buraco', (p) => { for (let k = 0; k < 3; k++) { p.quadros(120); frio(p, 88, 130, 22); } }],
  ['Cratera', 'só a borda da esquerda', (p) => anda(p, [[57, 62], [57, 92]], 1)],
  ['Cratera', 'só a borda da direita', (p) => anda(p, [[87, 62], [88, 80], [100, 80]], 1)],
], [1, 2]);
