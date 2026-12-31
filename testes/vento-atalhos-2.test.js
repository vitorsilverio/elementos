// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

const risca = (...l) => (p) => { p.usa('Parede'); for (const r of l) p.t(r); };
atalhos('vento', [
  ['Pluma', 'parede em pé, que só para o vento', risca([[70, 60], [70, 110]])],
  ['Duna', 'rampa para cima', risca([[38, 98], [58, 106], [74, 132]])],
  ['Duna', 'tapar o respiradouro', risca([[36, 90], [36, 134]])],
  ['Fagulha', 'parede de frente para a chama', risca([[70, 50], [70, 100]])],
  ['Maresia', 'vento para o alto', risca([[30, 106], [60, 112], [100, 140]])],
  ['Maresia', 'parede em volta da flor', risca([[112, 50], [112, 100]])],
], [2, 2]);
