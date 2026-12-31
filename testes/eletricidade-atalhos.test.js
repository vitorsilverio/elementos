// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('eletricidade', [
  ['Volta', 'fio que para no meio', (p) => { p.usa('Fio'); p.t([[70, 56], [84, 74]]); }],
  ['Giro', 'ligar reto gira para o lado errado', (p) => { p.usa('Fio'); p.t([[62, 44], [62, 50], [74, 58]]); p.t([[113, 44], [113, 50], [101, 58]]); }],
  ['Lago', 'água que não chega aos dois fios', (p) => { p.usa('Água'); p.segura(88, 100, 14); }],
  ['Brilho', 'uma lâmpada depois da outra', (p) => { p.usa('Fio'); p.t([[74, 34], [20, 34], [20, 92], [30, 92]]); p.t([[54, 92], [121, 92]]); p.t([[146, 92], [160, 92], [160, 34], [102, 34]]); }],
  ['Brilho', 'só uma lâmpada', (p) => { p.usa('Fio'); p.t([[74, 34], [20, 34], [20, 92], [30, 92]]); p.t([[54, 92], [104, 92], [104, 34]]); }],
  ['Dobro', 'uma pilha só', (p) => { p.usa('Fio'); p.t([[74, 32], [84, 32], [96, 32]]); }],
], [1, 2]);
