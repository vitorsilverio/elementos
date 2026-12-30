// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('agua', [
  ['Nuvem', 'parede longe da flor', (p) => { p.usa('Parede'); p.t([[150, 160], [150, 140]]); }],
  ['Dois furos', 'tapar um furo só', (p) => { p.usa('Pedra fria'); p.peca(62, 44); }, 3000],
  ['Trinca', 'só a água', (p) => { p.usa('Água'); p.segura(94, 140, 60); }],
  ['Trinca', 'só o frio', (p) => { p.usa('Pedra fria'); p.peca(94, 136); }],
  ['Ciclo', 'só a rampa', (p) => { p.usa('Parede'); p.t([[18, 76], [66, 32]]); }, 5000],
  ['Ciclo', 'só o frio', (p) => { p.usa('Pedra fria'); p.peca(134, 142); }, 3000],
], [2, 2]);
