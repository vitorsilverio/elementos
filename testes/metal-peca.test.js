// A peça de metal: tem a forma do molde, conserva o que desloca, não entra em pedra, e tudo o que a pessoa gasta volta com Apagar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES, bloco, despeja, disco, entalha, molha } from './solucoes.js';

const [METAL, FUNDIDO, MOLDE, ACO] = [32, 33, 34, 35];
const cota = (p) => p.jogo.J.cota, pecas = (p) => p.jogo.metal.pecas;
const soltou = (p, max = 900) => { while (max-- > 0 && !(pecas(p)[0] && !pecas(p)[0].preso)) p.quadros(1); return pecas(p)[0]; };

test('nenhum material passa do tamanho das listas', () => {
  const { jogo } = fase('metal', 'Sino'); assert.ok(Math.max(...jogo.mat) < 64);
});

test('o metal enche o entalhe inteiro e vira uma peça só, do tamanho do que foi gasto', () => {
  const p = fase('metal', 'Ponte'); entalha(p, [[44, 112], [130, 112]], [[88, 130], [88, 112]]); const vazio = 900 - cota(p)[23];
  despeja(p, 88, 125); const gasto = 620 - cota(p)[24]; p.quadros(200);
  assert.equal(pecas(p).length, 1); assert.equal(p.conta(FUNDIDO), 0); assert.ok(Math.abs(pecas(p)[0].m - gasto) <= 14, `${pecas(p)[0].m} de ${gasto}`); assert.ok(gasto > vazio * 0.8, `${gasto} de ${vazio}`);
});

test('vasos que se comunicam: o metal sobe do outro lado do canal', () => {
  const p = fase('metal', 'Emenda'); SOLUCOES.metal.Emenda(p); const alto = (x) => { for (let h = 126; h > 70; h--) if ([METAL, FUNDIDO].includes(p.jogo.mat[(p.jogo.H - 1 - h) * p.jogo.W + x])) return h; };
  assert.ok(alto(108) >= 110, `${alto(108)}`);
});

test('o molde some quando a peça esfria e se refaz quando fica vazio', () => {
  const p = fase('metal', 'Sino'), cheio = p.conta(MOLDE); entalha(p, [[60, 130], [80, 130]]); despeja(p, 70, 130); soltou(p);
  assert.equal(p.conta(MOLDE), 0); p.quadros(300); assert.equal(p.conta(MOLDE), cheio); assert.equal(cota(p)[23], 700);
});

test('Apagar devolve o metal da peça, do metal derretido e o entalhe', () => {
  const p = fase('metal', 'Sino'), cheio = p.conta(MOLDE);
  entalha(p, [[60, 130], [80, 130]]); p.usa('Apagar'); p.t([[56, 130], [84, 130]], 2); p.t([[56, 133], [84, 133]], 2); p.t([[56, 127], [84, 127]], 2);
  assert.equal(p.conta(MOLDE), cheio); assert.equal(cota(p)[23], 700);
  entalha(p, [[60, 130], [80, 130]]); p.usa('Metal'); p.segura(70, 130, 30); p.usa('Apagar'); for (const h of [126, 129, 132, 134]) p.t([[54, h], [86, h]], 2); assert.equal(cota(p)[24] + p.conta(FUNDIDO), 520);
  entalha(p, [[60, 130], [80, 130]]); despeja(p, 70, 130); const o = soltou(p); p.quadros(200); assert.ok(cota(p)[24] < 520);
  p.usa('Apagar'); p.ev('pointerdown', o.x, o.y); p.quadros(2); p.ev('pointerup', o.x, o.y);
  assert.equal(pecas(p).length, 0, 'mesmo fora da moldura'); assert.equal(cota(p)[24], 520);
});

test('a água que a peça desloca não some', () => {
  const p = fase('metal', 'Barco'), antes = p.conta(3); entalha(p, bloco(66, 108, 110, 124)); despeja(p, 88, 116); soltou(p); p.quadros(600);
  assert.equal(p.jogo.J.fim, ''); assert.ok(Math.abs(p.conta(3) + p.jogo.np - antes) <= 3, `${p.conta(3)} de ${antes}`);
});

test('a peça não entra na pedra nem apaga o cenário', () => {
  for (const n of ['Roda', 'Boliche', 'Ponte', 'Contrapeso']) {
    const p = fase('metal', n), pedra = p.conta(1); SOLUCOES.metal[n](p); assert.equal(p.conta(1), pedra, n);
    for (const o of pecas(p)) assert.ok(o.c.length > o.m * 0.85, `${n}: ${o.c.length} de ${o.m}`);
  }
});

test('barra na rampa fica; disco rola', () => {
  const x = (tracos, furo) => { const p = fase('metal', 'Roda'); entalha(p, ...tracos); despeja(p, ...furo); const o = soltou(p); p.quadros(400); return o.x; };
  assert.ok(x([[[24, 142], [60, 142]]], [42, 142]) < 70); assert.ok(x([disco(42, 142, 10)], [42, 144]) > 100);
});

test('o calor atravessa a barra e só depois derrete o gelo', () => {
  const p = fase('metal', 'Cabo'), gelo = p.conta(21); entalha(p, [[22, 112], [126, 112]], [[70, 130], [70, 112]]); despeja(p, 70, 125); soltou(p); p.quadros(120);
  assert.equal(p.conta(21), gelo); p.quadros(1500); assert.ok(p.conta(21) < gelo - 40);
});

test('esfriar devagar não vira aço, e a peça comum não parte a rocha', () => {
  const p = fase('metal', 'Marreta'), rocha = p.conta(23); entalha(p, bloco(76, 112, 100, 126)); despeja(p, 88, 120); soltou(p); p.quadros(300);
  assert.equal(p.conta(ACO), 0); assert.equal(p.conta(23), rocha);
  molha(p, 88, 150); p.quadros(300); assert.equal(p.conta(ACO), 0, 'depois de fria, água não faz nada');
});

test('girar o celular mantém peça, molde, sino e prato no lugar', () => {
  const p = fase('metal', 'Contrapeso', { altura: 430 }); entalha(p, bloco(32, 112, 76, 134)); despeja(p, 54, 126); soltou(p); p.quadros(30);
  const alto = () => { const m = p.jogo.metal, { H } = p.jogo; return [m.pecas[0].x, H - m.pecas[0].y, H - m.pratos[0].y, H - m.formas[0].y0].map((v) => Math.round(v * 10)); }, antes = alto(), n = p.conta(METAL);
  p.area.altura = 700; p.jogo.mede(); const depois = alto(); assert.deepEqual(depois, antes); p.jogo.mede(); assert.ok(Math.abs(p.conta(METAL) - n) < 4);
  assert.equal(p.ate(3000), 'ganhou'); assert.deepEqual(p.erros, []);
});

test('nos outros capítulos não há metal', () => {
  for (const [c, n] of [['agua', 'Trinca'], ['eletricidade', 'Prego'], ['luz', 'Vitral']]) { const p = fase(c, n); p.quadros(30); assert.equal(pecas(p).length + p.jogo.metal.formas.length, 0, n); }
});

test('Apagar numa emenda tira só o que a pessoa pôs: as barras do cenário ficam', () => {
  const p = fase('metal', 'Emenda'), barras = p.conta(METAL); entalha(p, [[60, 114], [68, 112], [72, 86]], [[70, 126], [70, 112]]); despeja(p, 70, 122); p.quadros(300);
  assert.ok(p.conta(METAL) > barras + 100); p.usa('Apagar'); p.segura(71, 95, 2); assert.equal(p.conta(METAL), barras); assert.equal(cota(p)[24], 820); assert.equal(pecas(p).length, 2);
});
