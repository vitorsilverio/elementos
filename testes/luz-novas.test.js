import { novas } from './novas.js';

novas('luz', [
  ['Meio-dia', 'um espelho só, no raio inteiro', (p) => { p.usa('Espelho'); p.t([[77, 124], [99, 102]]); }],
  ['Dois vitrais', 'só o primeiro espelho', (p) => { p.usa('Espelho'); p.t([[20, 97], [36, 103]]); }],
  ['Dois vitrais', 'espelho no facho verde', (p) => { p.usa('Espelho'); p.t([[80, 96], [96, 104]]); }],
]);
