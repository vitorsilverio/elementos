// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';
import { cava, chama, joga } from './solucoes.js';

atalhos('terra', [
  ['Forno', 'cavar sem fogo', (p) => cava(p, [[48, 50], [128, 50]])],
  ['Aqueduto', 'só a água', (p) => { p.usa('Água'); p.segura(30, 104, 900); }],
  ['Aqueduto', 'cozer só a metade', (p) => { chama(p, [[46, 99], [80, 91]]); p.quadros(200); p.usa('Água'); p.segura(30, 104, 900); }],
  ['Mina', 'cavar sem mudar as escoras', (p) => cava(p, [[94, 49], [160, 49]])],
  ['Aterro', 'só terra, sem a pedra', (p) => { joga(p, 104, 66, 200); joga(p, 70, 66, 200); }],
], [2, 2]);
