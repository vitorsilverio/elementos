// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';
import { bloco, despeja, disco, entalha } from './solucoes.js';

const peca = (furo, ...tracos) => (p) => { entalha(p, ...tracos); despeja(p, ...furo); };
atalhos('metal', [
  ['Sino', 'peça longe do sino', peca([64, 134], [[54, 130], [76, 130]])],
  ['Ponte', 'barra curta', peca([88, 112], [[64, 112], [108, 112]])],
  ['Ponte', 'peça em pé', peca([88, 112], [[88, 104], [88, 134]])],
  ['Contrapeso', 'peça leve', peca([54, 116], [[34, 114], [74, 114]])],
  ['Contrapeso', 'barra em pé', peca([54, 120], [[54, 108], [54, 138]])],
  ['Cabo', 'barra que só chega ao gelo', peca([100, 112], [[70, 112], [132, 112]])],
  ['Marreta', 'metal que esfria devagar', peca([88, 124], bloco(76, 112, 100, 126), [[88, 146], [88, 120]])],
  ['Gancho', 'barra deitada fora do meio', peca([52, 126], bloco(30, 118, 62, 136))],
  ['Boliche', 'roda que esfria devagar', peca([40, 148], disco(40, 144, 11))],
  ['Carrilhão', 'só a roda', peca([56, 146], disco(56, 142, 11))],
], [1, 2]);
