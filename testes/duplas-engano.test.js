// Errou, apagou, tentou de novo: um risco ruim no meio de cada moldura, com cada ferramenta, tudo apagado, e a mesma solução ainda vence.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

for (const [nome, faz] of Object.entries(SOLUCOES.duplas)) {
  test(`duplas ${nome}: um engano apagado não estraga a fase`, () => {
    const p = fase('duplas', nome, { semente: 5 }), d = p.jogo.J.def, zonas = [d.zona, d.zona2].filter(Boolean);
    const nomes = [...p.w.document.querySelectorAll('#paleta button')].map((b) => b.textContent).filter((n) => n !== 'Apagar');
    p.quadros(120);
    for (const [x0, h0, x1, h1] of zonas) for (const n of nomes) { p.usa(n); p.t([[x0 + 3, (h0 + h1) / 2 - 4], [(x0 + x1) / 2, (h0 + h1) / 2 + 4]], n === 'Esfriar' ? 1 : 2); }
    p.quadros(300); assert.notEqual(p.jogo.J.fim, 'perdeu', p.jogo.J.motivo); if (p.jogo.J.fim) return;
    p.usa('Apagar'); for (let v = 0; v < 2; v++) for (const [x0, h0, x1, h1] of zonas) for (let h = h0; h <= h1; h += 3) p.t([[x0, h], [x1, h]], 6);
    p.quadros(200); assert.equal(faz(p), 'ganhou', p.jogo.J.motivo);
  });
}
