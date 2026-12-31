import { novas } from './novas.js';

novas('vento', [
  ['Cachoeira', 'rampa deitada demais', (p) => { p.usa('Parede'); p.t([[24, 36], [40, 38], [56, 46]]); }, 2400],
  ['Dragão', 'soprar longe da tocha', (p) => { p.usa('Soprar'); for (let k = 0; k < 6; k++) { p.t([[90, 70], [130, 72]], 5); p.quadros(30); } }],
  ['Abrigo', 'muro baixo demais', (p) => { p.usa('Parede'); p.t([[74, 58], [74, 74]]); }, 2400],
  ['Fumaceira', 'parede só no vento de baixo', (p) => { p.usa('Parede'); p.t([[36, 98], [36, 122]]); }, 2400],
  ['Fumaceira', 'parede só no vento de cima', (p) => { p.usa('Parede'); p.t([[36, 136], [36, 160]]); }, 2400],
]);
