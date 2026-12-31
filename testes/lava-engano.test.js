// Errou, apagou, tentou de novo: um risco ruim no meio da moldura, tudo apagado, e a mesma solução ainda vence. E girar no meio não perde nada.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES, anda, frio } from './solucoes.js';

for (const [nome, faz] of Object.entries(SOLUCOES.lava)) {
  test(`lava ${nome}: um engano apagado não estraga a fase`, () => {
    const p = fase('lava', nome, { semente: 5 }), [x0, h0, x1, h1] = p.jogo.J.def.zona, m = (h0 + h1) / 2;
    p.quadros(120); anda(p, [[x0 + 3, m], [x1 - 3, m + 6]], 1); frio(p, (x0 + x1) / 2, h0 + 6, 120); p.quadros(400);
    assert.notEqual(p.jogo.J.fim, 'perdeu', p.jogo.J.motivo); if (p.jogo.J.fim) return;
    p.usa('Apagar'); for (let v = 0; v < 2; v++) for (let h = h0; h <= h1; h += 3) p.t([[x0, h], [x1, h]], 6);
    p.quadros(200); assert.equal(faz(p), 'ganhou', p.jogo.J.motivo);
  });
}

test('girar no meio da fase não muda a pedra, o risco nem a boca da lava', () => {
  const p = fase('lava', 'Cratera', { largura: 360, altura: 418 }); anda(p, [[57, 62], [57, 92]], 1); p.quadros(120);
  const pedra = () => p.conta(39), antes = pedra(), n = p.jogo.lava.geada.length;
  for (const [l, a] of [[470, 360], [470, 250], [360, 418]]) { p.area.largura = l; p.area.altura = a; p.jogo.mede(); p.quadros(2); }
  assert.ok(Math.abs(pedra() - antes) < 40); assert.ok(Math.abs(p.jogo.lava.geada.length - n) <= 3);
  assert.equal(SOLUCOES.lava.Cratera(p), 'ganhou'); assert.deepEqual(p.erros, []);
});
