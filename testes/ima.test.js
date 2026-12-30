// O ímã tem que sair do jeito que uma pessoa enrola de verdade, e não sair de um fio qualquer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { sorte, dedo, risca, enrola } from './dedo.js';

const desenha = (alvo, r, semente) => { const p = fase('eletricidade', 'Prego', { semente }); p.usa('Fio'); risca(p, dedo(alvo, r)); p.quadros(120); return p.jogo.imas[0]; };

for (const jeito of ['onda', 'escada', 'mola']) {
  test(`enrolar em ${jeito}, torto e depressa, faz o ímã`, () => {
    const falhas = [];
    for (const n of [4, 6]) for (let s = 1; s <= 5; s++) {
      const r = sorte(s * 97 + n), o = desenha(enrola(jeito, n, { de: [50, 102], ate: [126, 102], x0: 72, x1: 106, h: 96 }, r), r, s);
      if (o.f < 0.5) falhas.push(`${n} voltas, semente ${s}: ${o.voltas}`);
    }
    assert.ok(falhas.length <= 1, falhas.join('; '));
  });
}

test('passar o fio reto, mesmo tremendo, ou dar uma volta só não faz o ímã', () => {
  for (let s = 1; s <= 5; s++) {
    const r = sorte(s);
    assert.ok(desenha([[50, 102], [70, 96], [108, 96], [126, 102]], r, s).f < 0.35, `reto, semente ${s}`);
    assert.ok(desenha([[50, 102], [70, 106], [80, 86], [110, 106], [126, 102]], r, s).f < 0.35, `uma volta, semente ${s}`);
  }
});
