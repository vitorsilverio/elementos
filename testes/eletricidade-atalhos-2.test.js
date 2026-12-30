// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('eletricidade', [
  ['Mergulho', 'fio pelado pela água', (p) => { p.usa('Fio'); p.t([[43, 72], [60, 76], [66, 30], [110, 30], [114, 76], [133, 76]]); }],
  ['Mergulho', 'duas pontas na água', (p) => { p.usa('Fio'); p.t([[43, 72], [60, 76], [66, 30], [78, 28]]); p.t([[98, 28], [110, 30], [114, 76], [133, 76]]); }],
  ['Pó de ferro', 'pó de ferro sem apoio', (p) => { p.usa('Pó de ferro'); for (let x = 64; x <= 112; x += 6) p.segura(x, 70, 16); }],
  ['Pó de ferro', 'só o apoio', (p) => { p.usa('Parede'); p.t([[60, 46], [116, 46]]); }],
  ['Prego', 'fio reto por cima do prego', (p) => { p.usa('Fio'); p.t([[50, 102], [60, 108], [110, 108], [126, 102]]); }],
  ['Prego', 'duas voltas só', (p) => { p.usa('Fio'); p.t([[50, 102], [70, 104], [74, 88], [82, 88], [88, 104], [94, 88], [102, 88], [106, 104], [126, 102]], 14); }],
  ['Cidade', 'só a chave, sem ligar os postes', (p) => { p.usa('Fio'); const q = [[73, 82]]; for (let k = 0; k < 5; k++) { const x = 80 + k * 7.6; q.push([x, 85], [x + 2, 71], [x + 4.2, 71], [x + 6, 85]); } p.t([...q, [124, 86], [127, 82]], 14); }],
  ['Cidade', 'só os postes, sem a chave', (p) => { p.usa('Fio'); p.t([[47, 118], [54, 120], [54, 146], [169, 146], [169, 117]]); }],
], [2, 2]);
