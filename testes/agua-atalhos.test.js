// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('agua', [
  ['Rampa', 'rampa que não alcança a pedra', (p) => { p.usa('Parede'); p.t([[60, 92], [96, 80]]); }],
  ['Canal', 'cavar pelo lado do buraco', (p) => { p.usa('Cavar'); p.t([[108, 136], [126, 124], [128, 98]], 3); }],
  ['Poços', 'areia no poço largo', (p) => { p.usa('Areia'); for (let k = 0; k < 12 && !p.jogo.J.fim; k++) { p.segura(36, 112, 30); p.quadros(60); } }],
  ['Vapor', 'rampa que passa da pedra em brasa', (p) => { p.usa('Parede'); p.t([[22, 62], [66, 40]]); }],
  ['Duna', 'só um punhado de areia', (p) => { p.usa('Areia'); p.segura(56, 118, 14); }],
], [1, 2]);
