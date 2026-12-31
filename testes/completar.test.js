// Quem vence a última fase que faltava, seja qual for, fica sabendo que completou tudo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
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
