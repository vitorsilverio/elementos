// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

const espelhos = (...l) => (p) => { p.usa('Espelho'); for (const e of l) p.t(e); };
const prisma = (x, h) => (p) => { p.usa('Prisma'); p.peca(x, h); };
atalhos('luz', [
  ['Esquina', 'um espelho só', espelhos([[48, 43], [62, 57]])],
  ['Lagoa', 'pouca água', (p) => { p.usa('Água'); p.segura(86, 100, 90); }],
  ['Prisma', 'prisma longe demais', prisma(84, 150)],
  ['Prisma', 'prisma fora do facho', prisma(46, 130)],
  ['Reunião', 'só o azul', espelhos([[67, 116], [85, 110]])],
  ['Cometa', 'facho para baixo, longe do vento', espelhos([[70, 68], [90, 48]])],
  ['Aurora', 'só o prisma', prisma(46, 150)],
  ['Aurora', 'luz branca no pó da gruta', espelhos([[38, 157], [54, 143]])],
], [2, 2]);
