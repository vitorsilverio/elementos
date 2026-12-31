// O que não pode vencer: a metade do serviço e o caminho que parece mais curto.
import { atalhos } from './capitulos.js';
import { cava, despeja, entalha } from './solucoes.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };
const solo = (p) => { for (let h = 106; h > 72; h -= 5) cava(p, [[31, h], [49, h]]); }, facho = (p) => risca(p, 'Espelho', [[76, 162], [92, 178]]);
const dique = (p) => { for (let h = 162; h > 142; h -= 5) cava(p, [[32, h], [48, h]]); }, pavio = (p) => risca(p, 'Cipó', [[60, 122], [80, 110], [103, 114]]), mira = (p) => risca(p, 'Espelho', [[114, 30.2], [130, 37.8]]);
const barra = (p) => { entalha(p, [[135, 151], [161, 151]], [[148, 164], [148, 151]]); despeja(p, 148, 158); };
atalhos('grande', [
  ['Septeto', 'sem a parede, a água cai longe da roda', (p) => { facho(p); solo(p); }],
  ['Septeto', 'a parede que leva a água para o outro lado da roda', (p) => { facho(p); risca(p, 'Parede', [[106, 98], [150, 88]]); solo(p); }],
  ['Septeto', 'sem o espelho', (p) => { risca(p, 'Parede', [[106, 94], [131, 84]]); solo(p); }],
  ['Septeto', 'tudo pronto e a pedra ainda presa', (p) => { facho(p); risca(p, 'Parede', [[106, 94], [131, 84]]); }],
  ['Octeto', 'sem fechar o circuito', (p) => { mira(p); pavio(p); dique(p); }],
  ['Octeto', 'a peça que não alcança os dois lados', (p) => { entalha(p, [[148, 164], [148, 151]]); despeja(p, 148, 156); mira(p); pavio(p); dique(p); }],
  ['Octeto', 'sem o pavio', (p) => { mira(p); barra(p); dique(p); }],
  ['Octeto', 'com a lava ainda presa', (p) => { mira(p); barra(p); pavio(p); }],
], [2, 3]);
