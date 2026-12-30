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
  ['Curto', 'fio que não fecha a volta', (p) => { p.usa('Fio'); p.t([[52, 39], [70, 44], [100, 54]]); }],
  ['Atrito', 'só o motor', (p) => { p.usa('Motor'); p.peca(75, 68); }],
  ['Atrito', 'só a parede', (p) => { p.usa('Parede'); p.t([[67, 85], [84, 85]]); }],
  ['Sol', 'lupa alta demais', (p) => { p.usa('Lupa'); p.peca(104, 130); }],
  ['Tudo junto', 'faísca sem pavio', (p) => { p.usa('Fio'); p.t([[42, 35], [58, 35], [68, 41], [68, 50], [11, 50], [11, 35], [15, 35]]); }],
  ['Tudo junto', 'pavio sem faísca', (p) => { p.usa('Cipó'); p.t([[77, 61], [78, 89]]); }],
]);
