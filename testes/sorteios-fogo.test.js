// Fases que falhavam em alguns sorteios e em outros não. Um sorteio só não mostrava o defeito.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { sorteios } from './capitulos.js';

sorteios('fogo', 'Vidraça', 12);

test('o fogo do dedo derrete a areia mesmo passando um pouco acima dela', () => {
  for (const h of [134, 138, 142]) {
    for (const semente of [1, 2]) {
      const p = fase('fogo', 'Vidraça', { semente }), antes = p.conta(2);
      p.usa('Fogo'); p.t([[70, h], [112, h]], 3); p.quadros(300);
      assert.ok(p.conta(2) < antes / 2, `altura ${h}: ${antes} para ${p.conta(2)}`);
    }
  }
});
