import { novas } from './novas.js';

const fio = (p, ...l) => { p.usa('Fio'); for (const r of l) p.t(r); };
novas('eletricidade', [
  ['Bomba', 'ligar reto joga a água para o outro lado', (p) => fio(p, [[62, 44], [62, 50], [74, 58]], [[113, 44], [113, 50], [101, 58]])],
  ['Varal', 'uma lâmpada em fila com a outra', (p) => fio(p, [[70, 136], [70, 92], [76, 92]], [[99, 92], [130, 92]], [[155, 92], [162, 92], [162, 66]])],
  ['Contramão', 'pilha no vão de cima', (p) => { p.usa('Pilha'); p.peca(89, 145); fio(p, [[66, 32], [86, 32]]); }],
  ['Contramão', 'só fio nos dois vãos', (p) => fio(p, [[66, 32], [86, 32]], [[79, 144], [100, 144]])],
  ['Chaleira', 'fio que não chega à água', (p) => fio(p, [[64, 80], [74, 70], [74, 50]])],
  ['Ladrão', 'borracha só no lado de fora do monte', (p) => { p.usa('Borracha'); p.t([[58, 72], [74, 72]]); }],
]);
