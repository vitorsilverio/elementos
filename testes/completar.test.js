// Quem vence a última fase que faltava, seja qual for, fica sabendo que completou tudo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const quase = (faltam) => {   // tudo vencido, menos as fases dadas
  const p = fase('agua', 'Rampa'), { CAPITULOS, placar } = p.jogo;
  for (const c of CAPITULOS) for (const f of c.fases) if (!faltam.includes(f.nome)) placar.grava(f, { tempo: 5, material: 5 });
  return { ...p, $: (id) => p.w.document.getElementById(id), total: CAPITULOS.flatMap((c) => c.fases).length };
};
test('a última que faltava dá os parabéns, mesmo no meio do jogo, e avisa que vêm fases novas', () => {
  const p = quase(['Rampa']), { $ } = p; assert.equal(SOLUCOES.agua.Rampa(p), 'ganhou'); p.quadros(150);
  assert.equal($('fimt').textContent, 'Você completou tudo!'); assert.match($('fiml').textContent, new RegExp(`todas as ${p.total} fases.*fases novas`)); assert.doesNotMatch($('fim').textContent, /apoie|pix/i);
  assert.equal($('proxima').textContent, 'Ver capítulos'); $('proxima').click(); assert.equal(p.w.document.body.dataset.tela, 'capitulos'); assert.equal($('tudo').hidden, false);
  p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); p.quadros(24); SOLUCOES.agua.Rampa(p); p.quadros(150); assert.equal($('fimt').textContent, 'Fase resolvida!', 'jogar de novo não repete os parabéns');
});
test('faltando uma, o cartão é o de sempre', () => {
  const p = quase(['Rampa', 'Canal']), { $ } = p; SOLUCOES.agua.Rampa(p); p.quadros(150);
  assert.equal($('fimt').textContent, 'Fase resolvida!'); p.jogo.vai('capitulos'); assert.equal($('tudo').hidden, true);
});

// Os dois últimos capítulos chegaram depois: quem já tinha completado tudo volta a ter o que fazer, sem perder nada, e ganha os parabéns de novo
const ULTIMOS = ['quase', 'grande'], CONQ = 'elementos:conquistas';
const antes = (menos) => {
  const caps = abre().jogo.CAPITULOS, velhos = caps.filter((c) => !ULTIMOS.includes(c.id)), novas = caps.filter((c) => ULTIMOS.includes(c.id)).flatMap((c) => c.fases.map((f) => [c.id, f.nome]));
  const guardado = Object.fromEntries(velhos.map((c) => ['elementos:' + c.id, Object.fromEntries(c.fases.map((f) => [f.nome, { tempo: 5, material: 5 }]))])); guardado[CONQ] = { c: [...velhos.map((c) => c.id), 'tudo', 'leve'], s: [] };
  if (menos) for (const [c, n] of novas) if (n !== menos) (guardado['elementos:' + c] ??= {})[n] = { tempo: 5, material: 5 };
  return { guardado, novas, total: caps.flatMap((c) => c.fases).length };
};
test('quem tinha completado tudo antes dos capítulos novos: a conquista fica, e a tela diz quantas chegaram', () => {
  const { guardado, novas, total } = antes(), p = abre({ guardado }), $ = (id) => p.w.document.getElementById(id); assert.equal(novas.length, 17);
  p.jogo.vai('conquistas'); const l = $('ganhos').querySelector('.larga'); assert.ok(l.classList.contains('tem')); assert.match(l.textContent, /chegaram fases novas\. Faltam 17\./); const b = l.querySelector('progress'); assert.equal(b.max, total); assert.equal(b.value, total - 17);
  for (const c of ULTIMOS) { assert.ok($('q-' + c), c); assert.ok(!$('q-' + c).classList.contains('tem')); } p.jogo.vai('capitulos'); assert.ok($('tudo').hidden); p.jogo.vai('menu'); assert.match($('jogar').textContent, /Continuar/); assert.match($('jogar').textContent, /Quase nada/); assert.deepEqual(p.erros, []);
});
for (const [cap, n, botao] of [['quase', null, 'Ver capítulos'], ['grande', 'Tudo reage', 'Créditos']]) test(`e ao vencer a última das novas, em ${cap}, ganha os parabéns com a conta nova e a conquista do capítulo`, () => {
  const nome = n || Object.keys(SOLUCOES.quase)[0], { guardado, total } = antes(nome), p = fase(cap, nome, { guardado }), $ = (id) => p.w.document.getElementById(id);
  assert.equal(SOLUCOES[cap][nome](p), 'ganhou'); p.quadros(520); assert.equal($('fimt').textContent, 'Você completou tudo!'); assert.match($('fiml').textContent, new RegExp(`todas as ${total} fases`)); assert.match($('fimr').textContent, new RegExp(cap === 'quase' ? 'Capítulo Quase nada' : 'Capítulo Grande final')); assert.equal($('proxima').textContent, botao);
  const g = JSON.parse(p.w.localStorage.getItem(CONQ)); for (const c of [...ULTIMOS, 'tudo']) assert.equal(g.c.filter((x) => x === c).length, 1, c); p.jogo.vai('capitulos'); assert.ok(!$('tudo').hidden); assert.deepEqual(p.erros, []);
});
