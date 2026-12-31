// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';
import { bloco, despeja, disco, entalha, molha } from './solucoes.js';

const peca = (furo, ...tracos) => (p) => { entalha(p, ...tracos); despeja(p, ...furo); };
const temperada = (furo, agua, ...tracos) => (p) => { entalha(p, ...tracos); despeja(p, ...furo); molha(p, ...agua); };
atalhos('metal', [
  ['Roda', 'barra deitada', peca([42, 142], [[22, 142], [62, 142]])],
  ['Roda', 'placa grossa', peca([42, 142], bloco(24, 134, 60, 146))],
  ['Emenda', 'canal que não chega ao outro lado', peca([70, 122], [[60, 114], [68, 112], [72, 86], [78, 78], [98, 78]], [[70, 130], [70, 112]])],
  ['Emenda', 'pouco metal', (p) => { entalha(p, [[60, 114], [68, 112], [72, 86], [78, 78], [98, 78], [104, 86], [108, 112], [116, 114]]); p.usa('Metal'); p.segura(70, 108, 10); }],
  ['Cabo', 'barra que só chega à brasa', peca([50, 112], [[22, 112], [84, 112]])],
  ['Barco', 'bloco cheio', peca([88, 116], bloco(66, 108, 110, 124))],
  ['Barco', 'barra comprida', peca([88, 112], [[44, 112], [132, 112]])],
  ['Marreta', 'só água', (p) => molha(p, 88, 150)],
  ['Boliche', 'barra de têmpera', temperada([40, 140], [40, 174], [[20, 140], [62, 140]], [[40, 168], [40, 142]])],
  ['Carrilhão', 'só a marreta', temperada([113, 142], [113, 172], bloco(100, 130, 126, 146), [[113, 164], [113, 146]])],
], [2, 2]);
