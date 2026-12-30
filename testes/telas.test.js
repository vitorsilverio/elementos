import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const texto = (p, id) => p.w.document.getElementById(id).textContent;

test('perder, recomeçar, vencer, guardar recorde e seguir', () => {
  const p = fase(7, { semente: 1 });
  p.usa('Lupa'); p.peca(76, 111);
  assert.equal(p.ate(1500), 'perdeu');
  p.quadros(60);
  assert.equal(texto(p, 'fimt'), 'A flor queimou');
  p.botao('denovo'); p.quadros(2);
  assert.equal(p.jogo.J.fim, '');
  assert.equal(SOLUCOES[7](p), 'ganhou');
  p.quadros(130);
  assert.equal(texto(p, 'fimt'), 'Fase resolvida!');
  assert.ok(JSON.parse(p.w.localStorage.getItem('elementos:fogo')).Sol.tempo >= 0);
  p.botao('proxima'); p.quadros(2);
  assert.match(texto(p, 'alvo'), /^8\./);
  p.botao('voltar'); p.quadros(2);
  assert.equal(p.w.document.querySelectorAll('#fases .ok').length, 1);
});

test('o recorde fica com o melhor de cada partida', () => {
  const { jogo } = fase(1);
  jogo.placar.grava(0, { tempo: 20, material: 50 });
  jogo.placar.grava(0, { tempo: 30, material: 40 });
  const { tempo, material } = jogo.placar.de(0);
  assert.deepEqual([tempo, material], [20, 40]);
});

test('a lupa posta pode ser pega de volta', () => {
  const p = fase(7, { semente: 3 });
  p.usa('Lupa'); p.peca(104, 130); p.quadros(60); p.peca(104, 80, [104, 130]);
  assert.equal(p.ate(2000), 'ganhou');
});

test('mudar a altura da tela no meio da fase não a quebra', () => {
  const p = fase(6, { semente: 5 });
  p.quadros(30); p.area.altura = 480; p.jogo.mede(); p.quadros(30);
  assert.equal(SOLUCOES[6](p), 'ganhou');
});

test('recordes salvos antes de o jogo se chamar Elementos continuam valendo', () => {
  const { w, jogo } = fase(1);
  w.localStorage.removeItem('elementos:fogo');
  w.localStorage.setItem('caixa-viva:fogo', JSON.stringify({ Pavio: { tempo: 9, material: 88 } }));
  jogo.placar.ler();
  assert.equal(jogo.placar.de(0).tempo, 9);
  jogo.placar.grava(6, { tempo: 2, material: 100 });
  jogo.placar.ler();
  assert.equal(jogo.placar.de(0).tempo, 9);
});
