import { novas } from './novas.js';
import { bloco, despeja, disco, entalha } from './solucoes.js';

const peca = (furo, ...tracos) => (p) => { entalha(p, ...tracos); despeja(p, ...furo); };
novas('metal', [
  ['Moeda', 'moeda leve', peca([42, 142], disco(42, 142, 5))],
  ['Moeda', 'barra deitada', peca([42, 140], bloco(24, 134, 60, 146))],
  ['Moeda', 'roda que não passa na fresta', peca([42, 146], disco(42, 143, 19))],
  ['Calha', 'calha solta', peca([98, 78], [[78, 78], [118, 76]])],
  ['Calha', 'calha curta', peca([74, 81], [[62, 80], [84, 79]])],
  ['Espeto', 'barra deitada, sem perna', peca([80, 130], [[50, 130], [126, 130]])],
  ['Espeto', 'perna curta', peca([80, 148], [[50, 148], [126, 148]], [[88, 148], [88, 132]])],
]);
