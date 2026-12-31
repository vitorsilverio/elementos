// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('fogo', [
  ['Pavio', 'fechar só um vão', (p) => { p.usa('Cipó'); p.t([[51, 87], [34, 70], [20, 57]]); }],
  ['Pavio', 'linha reta até a fogueira', (p) => { p.usa('Cipó'); p.t([[131, 98], [20, 58]]); }],
  ['Atalho', 'acender sem cortar o caminho da flor', (p) => { p.usa('Fogo'); p.segura(106, 60, 25); }],
  ['Atalho', 'acender perto da borracha', (p) => { p.usa('Fogo'); p.segura(86, 111, 20); }],
  ['Chuva', 'ferver sem abrir a passagem', (p) => { p.usa('Fogo'); for (let k = 0; k < 12; k++) { p.t([[50, 24], [80, 24]], 3); p.quadros(60); } }],
  ['Chuva', 'só abrir a passagem', (p) => { p.usa('Fogo'); p.segura(108, 69, 25); }],
  ['Ampulheta', 'tapar só um furo', (p) => { p.usa('Fogo'); for (let k = 0; k < 6; k++) p.segura(67, 124, 14); }],
], [1, 2]);
