// O que não pode vencer: ficar parado, o lugar que parece certo e a metade do serviço.
import { atalhos } from './capitulos.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r, 6); };
atalhos('quase', [
  ['Um palmo', 'tampa no primeiro buraco', (p) => risca(p, 'Parede', [[82, 93], [98, 92]])],
  ['Um palmo', 'tampa no segundo buraco', (p) => risca(p, 'Parede', [[115, 90], [133, 89]])],
  ['Dois copos', 'só o tanque da esquerda', (p) => risca(p, 'Parede', [[93, 112], [60, 98]])],
  ['Uma tábua', 'tábua só no primeiro buraco', (p) => risca(p, 'Parede', [[29, 99], [53, 99]])],
  ['Fósforo', 'fogo na corda de baixo', (p) => risca(p, 'Fogo', [[60, 62], [62, 62]])],
  ['Fósforo', 'fogo na segunda corda', (p) => risca(p, 'Fogo', [[60, 82], [62, 82]])],
  ...[60, 124].map((x) => ['Um espelho', `facho para cima em ${x}`, (p) => risca(p, 'Espelho', [[x - 6, 94], [x + 6, 106]])]),
  ...[44, 76, 108].map((x) => ['Um espelho', `facho para baixo em ${x}`, (p) => risca(p, 'Espelho', [[x - 6, 106], [x + 6, 94]])]),
  ['Duas trincas', 'a pedra fria só na de cima', (p) => { p.usa('Pedra fria'); p.peca(83, 160); }],
  ['Duas trincas', 'a pedra fria só na de baixo', (p) => { p.usa('Pedra fria'); p.peca(137, 98); }],
  ['Luz emprestada', 'só a volta da luz', (p) => risca(p, 'Fio', [[58, 50], [40, 38]])],
  ['Luz emprestada', 'só a volta da lâmpada', (p) => risca(p, 'Fio', [[58, 50], [84, 62]])],
  ['Dois palmos', 'o caminho da direita, por cima', (p) => risca(p, 'Cavar', [[114, 152], [127, 152]], [[145, 126], [128, 126]], [[113, 126], [98, 126]])],
  ['Dois palmos', 'o caminho da direita, por baixo', (p) => risca(p, 'Cavar', [[114, 152], [127, 152]], [[145, 126], [128, 126]], [[114, 100], [97, 100]])],
  ['Uma semente', 'semente no vaso do meio', (p) => { p.usa('Semente'); p.segura(70, 40, 2); }],
  ['Mãos vazias', 'tirar a parede que protege a flor', (p) => { risca(p, 'Apagar', [[122, 106], [158, 88]], [[122, 108], [158, 90]]); risca(p, 'Parede', [[36, 122], [86, 88]]); }],
], [1, 2]);
