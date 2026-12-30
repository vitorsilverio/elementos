// O ímã tem que sair do jeito que uma pessoa enrola de verdade, e não sair de um fio qualquer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { sorte, dedo, risca, enrola, serrinha } from './dedo.js';

const DE = [50, 102], ATE = [126, 102], FIO = 9, F_FIO = 7;
const comeca = (semente) => { const p = fase('eletricidade', 'Prego', { semente }); p.usa('Fio'); return p; };
const desenha = (tracos, r, semente, passo = r.entre(3, 11)) => {
  const p = comeca(semente); tracos.forEach((v, k) => risca(p, dedo(v, r, { passo, balanco: 1 }), k + 1)); p.quadros(110); p.o = p.jogo.imas[0]; return p;
};

// a serrinha: dentes por cima do prego, do jeito que quase todo mundo tenta
const SERRAS = {
  'larga': (r) => ({ alto: r.entre(7, 14), baixo: r.entre(7, 14), passo: r.entre(8, 12) }),
  'média': (r) => ({ alto: r.entre(6, 11), baixo: r.entre(6, 11), passo: r.entre(5, 8) }),
  'apertada, com os dentes encostados': (r) => ({ alto: r.entre(6, 12), baixo: r.entre(6, 12), passo: r.entre(2.5, 5) }),
  'baixa, que mal passa do prego': (r) => ({ alto: r.entre(4, 6.5), baixo: r.entre(4, 6.5), passo: r.entre(4, 9) }),
};
for (const [nome, f] of Object.entries(SERRAS)) test(`serrinha ${nome}, faz o ímã`, () => {
  const falhas = [];
  for (let s = 1; s <= 8; s++) {
    const r = sorte(s * 131 + nome.length), v = serrinha({ ...f(r), x0: 72, x1: 106, h: 95.5, incl: s % 2 ? 0.5 : 0.15 }, r);
    const p = desenha(s === 3 ? [[DE, ...v.slice(0, 5)], [...v.slice(4), ATE]] : s === 4 ? [v, [DE, v[0]], [v.at(-1), ATE]] : [[DE, ...v, ATE]], r, s);   // o terceiro em dois traços, o quarto enrola antes de ligar
    if (p.o.f < 0.5) falhas.push(`semente ${s}: ${p.o.voltas} voltas`);
  }
  assert.ok(falhas.length <= 1, falhas.join('; '));
});

test('enrolar em onda, em escada e em mola também faz', () => {
  for (const jeito of ['onda', 'escada', 'mola']) for (const n of [4, 6]) {
    const r = sorte(97 + n), p = desenha([enrola(jeito, n, { de: DE, ate: ATE, x0: 72, x1: 106, h: 96 }, r)], r, n);
    assert.ok(p.o.f > 0.5, `${jeito}, ${n} voltas: ${p.o.voltas}`);
  }
});

test('fio reto, mesmo tremendo ou rente ao prego, não enrola, e duas voltas não bastam', () => {
  for (let s = 1; s <= 3; s++) for (const [voltas, meio] of [[0, [[64, 95.5], [112, 95.5]]], [0, [[64, 100], [112, 100]]], [0, [[60, 91], [112, 91]]], [1, [[80, 106], [95, 84], [118, 86]]], [2, [[70, 106], [80, 86], [110, 106]]]]) {
    const r = sorte(s * 7), p = desenha([[DE, ...meio, ATE]], r, s);
    assert.equal(p.o.voltas, voltas, JSON.stringify(meio)); assert.ok(p.o.f < 0.35);
  }
});

test('o fio recolhido volta para o material, e Apagar solta o prego inteiro', () => {
  const p = comeca(2), antes = p.conta(FIO), prego = p.conta(28), r = sorte(5);
  risca(p, dedo([DE, ...serrinha({ alto: 10, baixo: 10, passo: 6, x0: 72, x1: 106, h: 95.5, incl: 0.5 }, r), ATE], r)); p.quadros(5);
  const { J, imas: [o] } = p.jogo;
  assert.equal(900 - J.cota[F_FIO], p.conta(FIO) - antes, 'o gasto é o fio que está na cena');
  p.usa('Apagar'); p.segura(o.a + 4, p.jogo.H - 1 - o.y - 2, 3);
  assert.equal(o.voltas, 0); assert.equal(900 - J.cota[F_FIO], p.conta(FIO) - antes);
  p.t([[48, 104], [128, 104], [128, 96], [48, 96], [48, 88], [128, 88], [128, 80], [48, 80]], 2); p.quadros(2);
  assert.ok(p.conta(28) >= prego - 4, 'o prego volta a ser prego'); assert.ok(J.cota[F_FIO] >= 850, `sobrou ${J.cota[F_FIO]}`);
});

test('a cena distingue falta de corrente de falta de voltas', () => {
  const r = sorte(4), solta = desenha([serrinha({ alto: 9, baixo: 9, passo: 6, x0: 74, x1: 104, h: 95.5, incl: 0.5 }, r)], r, 1);
  assert.ok(solta.o.voltas >= 3 && solta.o.vivo === 0 && solta.o.f < 0.1); assert.equal(solta.jogo.pontas.length, 4, 'piscam as duas pontas da fase e as duas do fio enrolado');
  const pouca = desenha([[DE, [80, 106], [95, 84], [118, 86], ATE]], r, 1);
  assert.ok(pouca.o.voltas < 3 && pouca.o.vivo === 1); assert.equal(pouca.jogo.pontas.length, 0);
});

test('o gesto só aparece para quem já tentou, e some quando o prego puxa', () => {
  const p = comeca(1), { jogo } = p;
  p.quadros(3000); assert.ok(!jogo.gesto(), 'só o tempo não basta');
  for (let k = 0; k < 2; k++) p.t([[60, 84 + k * 3], [70, 84 + k * 3]]);
  p.quadros(10); assert.ok(!jogo.gesto());
  p.t([[100, 84], [110, 84]]); p.quadros(2500); assert.ok(jogo.gesto());
  const r = sorte(9); risca(p, dedo([DE, ...serrinha({ alto: 9, baixo: 9, passo: 6, x0: 74, x1: 104, h: 95.5, incl: 0.5 }, r), ATE], r)); p.quadros(10);
  assert.ok(!jogo.gesto());
});
