// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase, que é uma força virar outra.
import { atalhos } from './capitulos.js';
import { anda } from './solucoes.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };
atalhos('forca', [
  ['Moinho', 'água que cai antes da roda', (p) => risca(p, 'Parede', [[24, 126], [80, 104]])],
  ['Leque', 'água do lado que já era', (p) => risca(p, 'Parede', [[30, 150], [54, 136]])],
  ['Recado', 'luz que não chega ao painel', (p) => { risca(p, 'Espelho', [[54, 142], [66, 154]]); risca(p, 'Espelho', [[108, 158], [124, 142]]); }],
  ['Soma', 'as duas viradas', (p) => { risca(p, 'Parede', [[44, 170], [74, 158]]); risca(p, 'Parede', [[62, 104], [30, 92]]); }],
  ['Telefone sem fio', 'vento que passa por cima da roda', (p) => risca(p, 'Parede', [[52, 154], [29, 140]])],
  ['Telefone sem fio', 'rampa sem vento', (p) => risca(p, 'Parede', [[96, 118], [112, 108], [128, 92], [138, 74]])],
  ['Caldeira', 'língua que cai antes da caldeira', (p) => { p.quadros(300); anda(p, [[24, 102], [34, 88]], 1); }],
  ['Revezamento', 'só o vento de cima', (p) => risca(p, 'Parede', [[34, 164], [56, 158], [78, 142], [97, 122]])],
  ['Revezamento', 'só o vento de baixo', (p) => risca(p, 'Parede', [[34, 38], [58, 44], [78, 56], [97, 73]])],
], [1, 2]);
