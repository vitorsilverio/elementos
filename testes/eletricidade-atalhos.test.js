// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('eletricidade', [
  [1, 'fio que para no meio', (p) => { p.usa('Fio'); p.t([[70, 56], [84, 74]]); }],
  [2, 'ligar reto gira para o lado errado', (p) => { p.usa('Fio'); p.t([[62, 44], [62, 50], [74, 58]]); p.t([[113, 44], [113, 50], [101, 58]]); }],
  [3, 'água que não chega aos dois fios', (p) => { p.usa('Água'); p.segura(88, 100, 14); }],
  [4, 'uma lâmpada depois da outra', (p) => { p.usa('Fio'); p.t([[74, 34], [20, 34], [20, 92], [30, 92]]); p.t([[54, 92], [121, 92]]); p.t([[146, 92], [160, 92], [160, 34], [102, 34]]); }],
  [4, 'só uma lâmpada', (p) => { p.usa('Fio'); p.t([[74, 34], [20, 34], [20, 92], [30, 92]]); p.t([[54, 92], [104, 92], [104, 34]]); }],
  [5, 'fio pelado pela água', (p) => { p.usa('Fio'); p.t([[43, 72], [60, 76], [66, 30], [110, 30], [114, 76], [133, 76]]); }],
  [5, 'duas pontas na água', (p) => { p.usa('Fio'); p.t([[43, 72], [60, 76], [66, 30], [78, 28]]); p.t([[98, 28], [110, 30], [114, 76], [133, 76]]); }],
  [6, 'pó de ferro sem apoio', (p) => { p.usa('Limalha'); for (let x = 64; x <= 112; x += 6) p.segura(x, 70, 16); }],
  [6, 'só o apoio', (p) => { p.usa('Parede'); p.t([[60, 46], [116, 46]]); }],
  [7, 'fio reto por cima do prego', (p) => { p.usa('Fio'); p.t([[50, 102], [60, 108], [110, 108], [126, 102]]); }],
  [7, 'duas voltas só', (p) => { p.usa('Fio'); p.t([[50, 102], [70, 104], [74, 88], [82, 88], [88, 104], [94, 88], [102, 88], [106, 104], [126, 102]], 14); }],
  [8, 'só a chave, sem ligar os postes', (p) => { p.usa('Fio'); const q = [[73, 82]]; for (let k = 0; k < 5; k++) { const x = 80 + k * 7.6; q.push([x, 85], [x + 2, 71], [x + 4.2, 71], [x + 6, 85]); } p.t([...q, [124, 86], [127, 82]], 14); }],
  [8, 'só os postes, sem a chave', (p) => { p.usa('Fio'); p.t([[47, 118], [54, 120], [54, 146], [169, 146], [169, 117]]); }],
]);
