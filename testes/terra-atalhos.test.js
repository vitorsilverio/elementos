// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';
import { acompanha, cava, chama, joga } from './solucoes.js';

atalhos('terra', [
  ['Escora', 'túnel comprido sem escora nenhuma', (p) => cava(p, [[40, 49], [136, 49]])],
  ['Monte', 'monte longe da parede', (p) => joga(p, 56, 100, 700)],
  ['Matacão', 'cavar do lado errado', (p) => { for (let h = 92; h > 34; h -= 7) cava(p, [[70 - (92 - h) * 0.55, h], [34, h]]); }],
  ['Desvio', 'soltar a pedra sem caminho', (p) => { for (let h = 104; h > 80; h -= 6) cava(p, [[38 + (104 - h) * 0.7, h], [64, h]]); }],
  ['Queda', 'cavar do lado da queda baixa', (p) => { for (let h = 131; h > 100; h -= 6) cava(p, [[88 - (131 - h) * 0.4, h], [47, h]]); }],
], [1, 2]);
