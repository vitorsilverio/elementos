// Nenhuma fase com lava se resolve sozinha, por mais que se espere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';

const { fases } = abre().jogo.CAPITULOS.find((c) => c.id === 'lava');
for (const nome of [...fases].map((f) => f.nome)) test(`lava ${nome}: esperar um minuto e meio não vence`, () => { const p = fase('lava', nome, { semente: 2 }); assert.notEqual(p.ate(5400), 'ganhou'); assert.deepEqual(p.erros, []); });
