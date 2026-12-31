import { novas } from './novas.js';

novas('agua', [
  ['Barragem', 'cavar por cima da laje', (p) => { p.usa('Cavar'); p.t([[46, 104], [112, 104]], 3); }, 2400],
  ['Duas águas', 'mandar o mar direto para a flor', (p) => { p.usa('Cavar'); p.t([[46, 98], [60, 92], [106, 82]], 3); }, 3000],
  ['Passarela', 'tapar só o primeiro vão', (p) => { p.usa('Pedra fria'); p.peca(65, 94); }, 3000],
  ['Passarela', 'tapar só o segundo vão', (p) => { p.usa('Pedra fria'); p.peca(117, 85); }, 3000],
]);
