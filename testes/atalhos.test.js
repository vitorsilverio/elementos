// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';

const naoVence = (nome, n, faz, quadros = 1800) => test(`fase ${n}: ${nome}`, () => {
  const p = fase(n, { semente: 7 });
  p.segura(5, 190, 2);                      // um toque fora da moldura, para a fase começar a contar
  faz(p);
  assert.notEqual(p.ate(quadros), 'ganhou');
});

for (let n = 1; n <= 8; n++) naoVence('não se resolve sozinha', n, () => {}, 2400);
naoVence('fechar só um vão', 1, (p) => { p.usa('Planta'); p.t([[51, 87], [34, 70], [20, 57]]); });
naoVence('linha reta até a fogueira', 1, (p) => { p.usa('Planta'); p.t([[131, 98], [20, 58]]); });
naoVence('acender sem cortar o caminho da flor', 2, (p) => { p.usa('Fogo'); p.segura(106, 60, 25); });
naoVence('acender perto da borracha', 2, (p) => { p.usa('Fogo'); p.segura(86, 111, 20); });
naoVence('ferver sem abrir a passagem', 3, (p) => { p.usa('Fogo'); for (let k = 0; k < 12; k++) { p.t([[50, 24], [80, 24]], 3); p.quadros(60); } });
naoVence('só abrir a passagem', 3, (p) => { p.usa('Fogo'); p.segura(108, 69, 25); });
naoVence('tapar só um furo', 4, (p) => { p.usa('Fogo'); for (let k = 0; k < 6; k++) p.segura(67, 124, 14); });
naoVence('fio que não fecha a volta', 5, (p) => { p.usa('Fio'); p.t([[52, 39], [70, 44], [100, 54]]); });
naoVence('só o motor', 6, (p) => { p.usa('Motor'); p.peca(75, 68); });
naoVence('só a parede', 6, (p) => { p.usa('Parede'); p.t([[67, 85], [84, 85]]); });
naoVence('lupa alta demais', 7, (p) => { p.usa('Lupa'); p.peca(104, 130); });
naoVence('faísca sem pavio', 8, (p) => { p.usa('Fio'); p.t([[42, 35], [58, 35], [68, 41], [68, 50], [11, 50], [11, 35], [15, 35]]); });
naoVence('pavio sem faísca', 8, (p) => { p.usa('Planta'); p.t([[77, 61], [78, 89]]); });
