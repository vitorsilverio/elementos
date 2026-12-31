import { novas } from './novas.js';

novas('fogo', [
  ['Degelo', 'derreter o gelo da esquerda', (p) => { p.usa('Fogo'); for (let k = 0; k < 6; k++) { p.segura(57, 103, 30); p.quadros(80); } }, 2400],
  ['Fogão', 'cipó que não chega à pedra', (p) => { p.usa('Cipó'); p.t([[50, 66], [90, 90], [124, 86], [146, 84]]); }, 1200],
  ['Fogão', 'só o telhado', (p) => { p.usa('Parede'); p.t([[64, 100], [100, 116]]); }],
  ['Esmeril', 'parede embaixo da roda', (p) => { p.usa('Parede'); p.t([[64, 84], [68, 84]]); }],
  ['Esmeril', 'parede longe da roda', (p) => { p.usa('Parede'); p.t([[72, 107], [90, 107]]); }],
]);
