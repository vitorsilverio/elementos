// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('planta', [
  ['Semente', 'semente na terra sem sol', (p) => { p.usa('Semente'); p.segura(26, 60, 2); }],
  ['Semente', 'semente na terra seca', (p) => { p.usa('Semente'); p.segura(129, 60, 2); }],
  ['Janela', 'sombra que não cobre a janela toda', (p) => { p.usa('Parede'); p.t([[16, 130], [36, 130]]); }],
  ['Boia', 'só a água, sem fechar o lado baixo', (p) => { p.usa('Água'); for (let k = 0; k < 9; k++) { p.segura(38, 90, 40); p.quadros(80); } }],
  ['Tronco', 'plantar do lado da janela', (p) => { p.usa('Semente'); p.segura(24, 50, 2); p.quadros(100); p.usa('Água'); for (let k = 0; k < 6; k++) { p.segura(24, 60, 24); p.quadros(200); } }],
], [1, 2]);
