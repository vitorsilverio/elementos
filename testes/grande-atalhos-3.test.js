// O que não pode vencer: a metade do serviço e o caminho que parece mais curto.
import { atalhos } from './capitulos.js';
import { anda, cava } from './solucoes.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };
const berco = (p) => { for (let h = 72; h > 50; h -= 4) cava(p, [[78, h], [116, h]]); }, lava = (p) => anda(p, [[26, 154], [56, 134]], 1);
atalhos('grande', [
  ['Tudo reage', 'sem desenterrar o berço', (p) => { risca(p, 'Parede', [[159, 61], [139, 50]]); p.quadros(300); risca(p, 'Espelho', [[95, 167], [111, 183]]); lava(p); }],
  ['Tudo reage', 'sem a água na roda', (p) => { berco(p); risca(p, 'Espelho', [[95, 167], [111, 183]]); p.quadros(300); lava(p); }],
  ['Tudo reage', 'sem o espelho', (p) => { berco(p); risca(p, 'Parede', [[159, 61], [139, 50]]); p.quadros(300); lava(p); }],
  ['Tudo reage', 'sem a pedra', (p) => { berco(p); risca(p, 'Parede', [[159, 61], [139, 50]]); p.quadros(300); risca(p, 'Espelho', [[95, 167], [111, 183]]); }],
], [3, 3]);
