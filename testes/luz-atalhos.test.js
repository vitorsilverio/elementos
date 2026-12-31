// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

const espelhos = (...l) => (p) => { p.usa('Espelho'); for (const e of l) p.t(e); };
const po = (x) => (p) => { p.usa('Pó de concha'); for (let k = 0; k < 6; k++) p.segura(x, 110, 60); };
atalhos('luz', [
  ['Reflexo', 'espelho deitado, que não desvia', espelhos([[100, 150], [140, 150]])],
  ['Reflexo', 'espelho virado para cima', espelhos([[114, 142], [130, 158]])],
  ['Metade', 'espelho que toma o facho inteiro', espelhos([[72, 134], [100, 106]])],
  ['Vitral', 'mandar o azul para a tulipa vermelha', espelhos([[30, 92], [52, 84]])],
  ['Buquê', 'só o vermelho', espelhos([[127, 127], [133, 142]])],
  ['Concha', 'facho no teto, longe do pó', espelhos([[24, 90], [44, 110]])],
  ['Concha', 'espelho que manda a luz para o chão', espelhos([[24, 110], [44, 90]])],
  ['Eclipse', 'pó longe da flor', po(76)],
], [1, 2]);
