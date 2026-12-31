// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase, que é uma força virar outra.
import { atalhos } from './capitulos.js';
import { anda, frio } from './solucoes.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };
atalhos('tudo', [
  ['Moinho', 'água no meio da roda', (p) => risca(p, 'Parede', [[24, 126], [106, 94]])],
  ['Leque', 'água do lado que já era', (p) => risca(p, 'Parede', [[30, 150], [54, 136]])],
  ['Recado', 'luz que não chega ao painel', (p) => { risca(p, 'Espelho', [[54, 142], [66, 154]]); risca(p, 'Espelho', [[108, 158], [124, 142]]); }],
  ['Caldeira', 'língua que cai antes da caldeira', (p) => { p.quadros(300); anda(p, [[24, 102], [34, 88]], 1); }],
  ['Revezamento', 'só o vento de cima', (p) => risca(p, 'Parede', [[34, 164], [56, 158], [78, 142], [97, 122]])],
  ['Revezamento', 'só o vento de baixo', (p) => risca(p, 'Parede', [[34, 38], [58, 44], [78, 56], [97, 73]])],
], [1, 2]);
