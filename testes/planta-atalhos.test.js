// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('planta', [
  [1, 'semente na terra sem sol', (p) => { p.usa('Semente'); p.segura(26, 60, 2); }],
  [1, 'semente na terra seca', (p) => { p.usa('Semente'); p.segura(129, 60, 2); }],
  [2, 'sombra que não cobre a janela toda', (p) => { p.usa('Parede'); p.t([[16, 130], [36, 130]]); }],
  [3, 'só a água, sem fechar o lado baixo', (p) => { p.usa('Água'); for (let k = 0; k < 9; k++) { p.segura(38, 90, 40); p.quadros(80); } }],
  [4, 'plantar do lado da janela', (p) => { p.usa('Semente'); p.segura(24, 50, 2); p.quadros(100); p.usa('Água'); for (let k = 0; k < 6; k++) { p.segura(24, 60, 24); p.quadros(200); } }],
  [6, 'laje que segura a semente no caminho', (p) => { p.usa('Parede'); p.t([[50, 56], [90, 56]]); }],
  [7, 'corte longe do furo', (p) => { p.usa('Cortar'); p.t([[62, 78], [62, 120]], 3); }, 3000],
  [8, 'só a planta da lâmpada', (p) => { p.usa('Semente'); p.segura(135, 60, 2); }, 3000],
  [8, 'as duas plantas, sem corte', (p) => { p.usa('Semente'); p.segura(20, 110, 2); p.segura(135, 60, 2); }, 3600],
]);
