// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

const espelhos = (...l) => (p) => { p.usa('Espelho'); for (const e of l) p.t(e); };
const prisma = (x, h) => (p) => { p.usa('Prisma'); p.peca(x, h); };
const po = (x) => (p) => { p.usa('Pó de concha'); for (let k = 0; k < 6; k++) p.segura(x, 110, 60); };
const e = (...f) => (p) => { for (const g of f) g(p); };
atalhos('luz', [
  ['Reflexo', 'espelho deitado, que não desvia', espelhos([[100, 150], [140, 150]])],
  ['Reflexo', 'espelho virado para cima', espelhos([[114, 142], [130, 158]])],
  ['Esquina', 'um espelho só', espelhos([[48, 43], [62, 57]])],
  ['Metade', 'espelho que toma o facho inteiro', espelhos([[72, 134], [100, 106]])],
  ['Lagoa', 'pouca água', (p) => { p.usa('Água'); p.segura(86, 100, 90); }],
  ['Vitral', 'mandar o azul para a tulipa vermelha', espelhos([[30, 92], [52, 84]])],
  ['Prisma', 'prisma longe demais', prisma(84, 150)],
  ['Prisma', 'prisma fora do facho', prisma(46, 130)],
  ['Buquê', 'só o vermelho', espelhos([[127, 127], [133, 142]])],
  ['Reunião', 'só o azul', espelhos([[67, 116], [85, 110]])],
  ['Concha', 'facho no teto, longe do pó', espelhos([[24, 90], [44, 110]])],
  ['Concha', 'espelho que manda a luz para o chão', espelhos([[24, 110], [44, 90]])],
  ['Cometa', 'facho para baixo, longe do vento', espelhos([[70, 68], [90, 48]])],
  ['Eclipse', 'pó longe da flor', po(84)],
  ['Eclipse', 'pó na sombra da flor', po(134)],
  ['Aurora', 'só o prisma', prisma(46, 150)],
  ['Aurora', 'luz branca no pó da gruta', espelhos([[38, 157], [54, 143]])],
]);
