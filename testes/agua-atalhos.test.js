// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('agua', [
  [1, 'rampa que não alcança a pedra', (p) => { p.usa('Parede'); p.t([[60, 92], [96, 80]]); }],
  [2, 'cavar pelo lado do buraco', (p) => { p.usa('Cavar'); p.t([[108, 136], [126, 124], [128, 98]], 3); }],
  [3, 'areia no poço largo', (p) => { p.usa('Areia'); for (let k = 0; k < 12 && !p.jogo.J.fim; k++) { p.segura(36, 112, 30); p.quadros(60); } }],
  [4, 'rampa que passa da pedra em brasa', (p) => { p.usa('Parede'); p.t([[22, 62], [66, 40]]); }],
  [5, 'parede longe da flor', (p) => { p.usa('Parede'); p.t([[150, 160], [150, 140]]); }],
  [6, 'tapar um furo só', (p) => { p.usa('Pedra fria'); p.peca(62, 44); }, 3000],
  [7, 'só a água', (p) => { p.usa('Água'); p.segura(94, 140, 60); }],
  [7, 'só o frio', (p) => { p.usa('Pedra fria'); p.peca(94, 136); }],
  [8, 'só a rampa', (p) => { p.usa('Parede'); p.t([[18, 76], [66, 32]]); }, 5000],
  [8, 'só o frio', (p) => { p.usa('Pedra fria'); p.peca(134, 142); }, 3000],
]);
