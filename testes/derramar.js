// O truque mais fácil de tentar: esquecer a ideia da fase e despejar tudo num canto da moldura.
// Entra sozinha toda fase que dá um material de despejar, menos aquelas em que despejar é a ideia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';

const DESPEJA = { 0: 'Areia', 1: 'Água', 3: 'Fogo', 17: 'Pó de ferro', 22: 'Pó de concha', 24: 'Metal', 27: 'Terra' };
const E_A_IDEIA = ['Poços', 'Duna', 'Vidraça', 'Lago', 'Lagoa', 'Eclipse', 'Degelo', 'Lama', 'Monte', 'Fósforo'];

export function derramar(parte, partes) {
  const casos = abre().jogo.CAPITULOS.flatMap((c) => [...c.fases].flatMap((f) => Object.keys(f.cota)
    .filter((k) => DESPEJA[k] && !E_A_IDEIA.includes(f.nome)).map((k) => [c.id, f.nome, DESPEJA[k], f.zonaDe?.[k] || f.zona])));
  for (const [cap, nome, material, [x0, , x1, topo]] of casos.filter((_, i) => i % partes === parte - 1)) {
    test(`${cap} ${nome}: despejar ${material.toLowerCase()} num canto não vence`, () => {
      for (const x of [x0 + 2, x0 + (x1 - x0) * 0.25, (x0 + x1) / 2, x0 + (x1 - x0) * 0.75, x1 - 2]) {
        const p = fase(cap, nome, { semente: 3 }); p.usa(material);
        const Y = p.jogo.H - 1 - (topo - 3);
        p.ev('pointerdown', x, Y); for (let k = 0; k < 40 && !p.jogo.J.fim; k++) { p.ev('pointermove', x + (k % 2), Y); p.quadros(15); } p.ev('pointerup', x, Y);
        assert.notEqual(p.ate(900), 'ganhou', `em x = ${Math.round(x)}`);
      }
    });
  }
}
