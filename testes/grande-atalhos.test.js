// O que não pode vencer: a metade do serviço e o caminho que parece mais curto.
import { atalhos } from './capitulos.js';
import { frio } from './solucoes.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };
const roda = (p) => risca(p, 'Parede', [[28, 66], [48, 50]]), lampada = (p) => risca(p, 'Fio', [[29, 115], [34, 120], [34, 146], [26, 149]]);
const primeiro = (p) => risca(p, 'Espelho', [[86, 186], [106, 166]]), segundo = (p) => risca(p, 'Espelho', [[86, 159], [106, 139]]), calha = (p) => risca(p, 'Parede', [[54, 88], [34, 72]]), semente = (p) => { p.usa('Semente'); p.segura(24, 50, 2); };
atalhos('grande', [
  ['Trio', 'só a volta do fogo', (p) => risca(p, 'Cipó', [[43, 70], [28, 64], [14, 60]])],
  ['Trio', 'só a volta da água', (p) => risca(p, 'Cipó', [[96, 46], [96, 90], [94, 120]])],
  ['Quarteto', 'só a água na brasa', roda],
  ['Quarteto', 'só o ventilador ligado', lampada],
  ['Quinteto', 'sem a semente', (p) => { primeiro(p); p.quadros(10); segundo(p); calha(p); }],
  ['Quinteto', 'sem a calha', (p) => { primeiro(p); p.quadros(10); segundo(p); semente(p); }],
  ['Quinteto', 'sem o segundo espelho', (p) => { primeiro(p); semente(p); calha(p); }],
  ['Sexteto', 'sem a rampa', (p) => { for (let k = 0; k < 6 && p.jogo.metal.pratos[0].d < 10; k++) { frio(p, 18, 120, 240); p.quadros(300); } }],
  ['Sexteto', 'só a rampa', (p) => risca(p, 'Parede', [[86, 138], [108, 122]])],
], [1, 3]);
