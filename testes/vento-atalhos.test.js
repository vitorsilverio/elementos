// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

const risca = (...l) => (p) => { p.usa('Parede'); for (const r of l) p.t(r); };
atalhos('vento', [
  ['Brisa', 'rampa que aponta para o chão', risca([[70, 72], [90, 66], [104, 50], [110, 36]])],
  ['Sopro', 'soprar para cima, sem rumo', (p) => { p.usa('Soprar'); for (let k = 0; k < 6; k++) { p.t([[30, 84], [30, 120]], 4); p.quadros(200); } }],
  ['Rebanho', 'parede que só tapa o vento', risca([[58, 72], [58, 130]])],
  ['Partilha', 'rampa que manda tudo para cima', risca([[64, 86], [92, 92], [112, 106], [124, 126], [128, 144]])],
  ['Geleira', 'vento que passa por cima do mar', risca([[28, 160], [60, 148], [104, 132]])],
  ['Temporal', 'vento no teto, longe do mar', risca([[30, 126], [60, 132], [96, 150]])],
  ['Temporal', 'parede em pé na beira do túnel', risca([[90, 160], [90, 118]])],
  ['Temporal', 'parede em pé em cima do mar', risca([[56, 160], [56, 118]])],
], [1, 2]);
