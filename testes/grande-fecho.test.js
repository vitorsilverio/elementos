// O fecho do jogo: a festa, o cartão, os créditos e a tela que gira.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };

test('grande final: girar a tela no meio não perde máquina, facho nem pedra', () => {
  const p = fase('grande', 'Tudo reage', { largura: 360, altura: 418 }), d = p.jogo.J.def;
  risca(p, 'Parede', [[159, 61], [139, 50]]); p.quadros(200); const n = p.jogo.comps.filter(Boolean).length, h = () => p.jogo.luz.fachos.map((f) => Math.round(p.jogo.H - f.y)).join(), antes = h();
  for (const [l, a] of [[470, 360], [320, 551], [360, 418]]) { p.area.largura = l; p.area.altura = a; p.jogo.mede(); p.quadros(3); }
  assert.equal(p.jogo.comps.filter(Boolean).length, n); assert.equal(h(), antes); assert.equal(p.jogo.J.def, d);
  assert.equal(SOLUCOES.grande['Tudo reage'](p), 'ganhou'); assert.deepEqual(p.erros, []);
});

test('grande final: o fecho: a caverna floresce, o sino toca, e o cartão diz quantas fases faltam', () => {
  const p = fase('grande', 'Tudo reage'), $ = (id) => p.w.document.getElementById(id); assert.equal(SOLUCOES.grande['Tudo reage'](p), 'ganhou');
  p.quadros(200); assert.equal($('fim').hidden, true, 'o cartão espera a festa'); p.quadros(300);
  assert.ok(p.jogo.metal.sinos[0].tocou >= 3); assert.ok(p.jogo.abertas().length >= 5, `${p.jogo.abertas().length} flores`);
  assert.equal($('fim').hidden, false); assert.equal($('fimt').textContent, 'Tudo reagiu!'); assert.match($('fiml').textContent, /Faltam \d+ fases/); assert.equal($('proxima').textContent, 'Ver capítulos');
  $('proxima').click(); assert.equal(p.w.document.body.dataset.tela, 'capitulos'); assert.deepEqual(p.erros, []);
});

test('grande final: com o jogo inteiro resolvido, o fecho leva aos créditos', () => {
  const p = fase('grande', 'Tudo reage'), $ = (id) => p.w.document.getElementById(id); p.jogo.placar.de = () => ({ tempo: 10, material: 10 });
  SOLUCOES.grande['Tudo reage'](p); p.quadros(500); assert.match($('fiml').textContent, /venceu todas as \d+ fases.*fases novas/); assert.equal($('proxima').textContent, 'Créditos');
  $('proxima').click(); assert.equal(p.w.document.body.dataset.tela, 'creditos'); assert.deepEqual(p.erros, []);
});


test('grande final: a imagem do capítulo cabe em qualquer largura e altura', () => {
  const p = abre(), j = p.jogo, v = (j.vai('capitulo', j.CAPITULOS.find((c) => c.id === 'grande')), j.surpresas.imagem);
  for (const [w, h] of [[90, 20], [176, 56], [320, 160], [420, 40]]) { const o = { ...v, w, h, t: 0, u: new Uint32Array(w * h), partes: undefined, feitas: undefined }; for (let k = 0; k < 60; k++) v.f(o); assert.ok(o.u.every((c) => c >>> 24 === 255), `${w} x ${h}`); }
});
