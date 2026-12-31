// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('fogo', [
  ['Curto', 'fio que não fecha a volta', (p) => { p.usa('Fio'); p.t([[52, 39], [70, 44], [100, 54]]); }],
  ['Motor', 'motor fora do vão', (p) => { p.usa('Motor'); p.peca(75, 88); }],
  ['Vidraça', 'derreter longe da lupa', (p) => { p.usa('Fogo'); p.t([[106, 136], [116, 136], [106, 136]], 3); }],
  ['Atrito', 'só o motor', (p) => { p.usa('Motor'); p.peca(75, 68); }],
  ['Atrito', 'só a parede', (p) => { p.usa('Parede'); p.t([[67, 85], [84, 85]]); }],
  ['Sol', 'lupa alta demais', (p) => { p.usa('Lupa'); p.peca(104, 130); }],
  ['Tudo junto', 'faísca sem pavio', (p) => { p.usa('Fio'); p.t([[42, 35], [58, 35], [68, 41], [68, 50], [11, 50], [11, 35], [15, 35]]); }],
  ['Tudo junto', 'pavio sem faísca', (p) => { p.usa('Cipó'); p.t([[77, 61], [78, 89]]); }],
], [2, 2]);
