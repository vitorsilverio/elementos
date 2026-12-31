import { atalhos } from './capitulos.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };
atalhos('duplas', [
  ['Dique', 'rampa que joga a lava para a esquerda', (p) => risca(p, 'Parede', [[104, 166], [85, 138]])],
  ['Dique', 'rampa que joga o vento para cima', (p) => risca(p, 'Parede', [[116, 184], [142, 150]])],
  ['Salmoura', 'água sem sal', (p) => risca(p, 'Parede', [[62, 150], [82, 112]])],
  ['Barca', 'vento que passa por cima do mastro', (p) => risca(p, 'Parede', [[7, 80], [31, 104]])],
  ['Porta de gelo', 'um espelho só', (p) => risca(p, 'Espelho', [[20, 158], [40, 178]])],
  ['Florada', 'um espelho só', (p) => risca(p, 'Espelho', [[149, 102], [169, 122]])],
], [2, 2]);
