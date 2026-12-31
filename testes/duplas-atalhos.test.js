// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase, que é o encontro de dois elementos.
import { atalhos } from './capitulos.js';
import { frio } from './solucoes.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };
atalhos('duplas', [
  ['Trepadeira', 'luz que não chega ao vaso', (p) => risca(p, 'Espelho', [[14, 160], [34, 180]], [[14, 120], [34, 100]])],
  ['Arco-íris', 'chuva que não cruza o facho no lugar certo', (p) => risca(p, 'Parede', [[50, 166], [76, 158]])],
  ['Guindaste', 'fio por cima do buraco', (p) => risca(p, 'Fio', [[54, 106], [122, 106]])],
  ['Guindaste', 'um fio em cima e outro embaixo, sem ímã', (p) => { risca(p, 'Fio', [[60, 148], [118, 148]]); risca(p, 'Fio', [[56, 110], [122, 110]]); }],
  ['Guindaste', 'um fio de cada lado', (p) => { risca(p, 'Fio', [[59, 149], [56, 108]]); risca(p, 'Fio', [[119, 150], [122, 108]]); }],
  ['Guindaste', 'fio por cima do buraco, bem rente', (p) => risca(p, 'Fio', [[51, 104], [127, 104]])],
  ['Soprano', 'pedra longe do sino', (p) => frio(p, 28, 118, 240)],
], [1, 2]);
