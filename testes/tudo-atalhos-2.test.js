import { atalhos } from './capitulos.js';
import { anda, frio } from './solucoes.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };
atalhos('tudo', [
  ['Eclusa', 'só a luz, sem enrolar o fio', (p) => risca(p, 'Espelho', [[138, 166], [154, 150]])],
  ['Ninho', 'língua que não chega à palha', (p) => { p.quadros(300); anda(p, [[36, 136], [50, 128]], 1); }],
  ['Ninho', 'frio só na palha', (p) => frio(p, 68, 110, 300)],
  ['Gruta', 'a pedra cai e ninguém a segura', (p) => { p.quadros(200); anda(p, [[28, 144], [60, 122]], 1); }],
  ['Tudo reage', 'sem a água na roda', (p) => { risca(p, 'Espelho', [[95, 167], [111, 183]]); p.quadros(300); anda(p, [[26, 154], [56, 134]], 1); }],
  ['Tudo reage', 'sem o espelho', (p) => { risca(p, 'Parede', [[159, 61], [139, 50]]); p.quadros(300); anda(p, [[26, 154], [56, 134]], 1); }],
  ['Tudo reage', 'sem a pedra', (p) => { risca(p, 'Parede', [[159, 61], [139, 50]]); p.quadros(300); risca(p, 'Espelho', [[95, 167], [111, 183]]); }],
], [2, 2]);
