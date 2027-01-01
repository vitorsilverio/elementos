// Cavar um palmo de cada vez, na frente do tatu, não dispensa a ideia da fase: o teto racha atrás dele, e ele corre para fora.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { acompanha, escora } from './solucoes.js';

const desce = (p) => { p.segura(88, 100, 1); for (let k = 0; k < 4000 && p.jogo.terra.tatus[0].x < 84; k++) p.quadros(1); };   // a Mina começa no andar de cima
for (const [n, de, ate, antes] of [['Escora', 38, 142], ['Arco', 48, 128], ['Forno', 50, 126], ['Mina', 96, 160, desce]]) for (const atras of [8, 14, 24]) test(`${n}: cavar aos poucos, com o tatu ${atras} atrás do dedo, não vence`, () => {
  const p = fase('terra', n, { semente: 3 }); antes?.(p);
  for (let v = 0; v < 2 && !p.jogo.J.fim; v++) { acompanha(p, de, ate, 49, atras, 1400); p.ate(700); }
  assert.notEqual(p.jogo.J.fim, 'ganhou'); assert.deepEqual(p.erros, []);
});

test('o tatu corre para fora quando o teto racha atrás dele, e volta quando a escora chega', () => {
  for (const semente of [1, 2, 3]) {
    const p = fase('terra', 'Escora', { semente }), t = p.jogo.terra.tatus[0]; acompanha(p, 38, 92, 49, 14, 460); let fora = false;
    for (let k = 0; k < 420 && !fora; k++) { p.quadros(1); fora = t.x < 46; } assert.ok(fora, `ficou em ${t.x}`); assert.equal(p.conta(44), 0, 'antes de o teto cair');
    escora(p, 66, 48); let longe = 0; for (let k = 0; k < 600; k++) { p.quadros(1); longe = Math.max(longe, t.x); } assert.equal(p.conta(44), 0, 'a escora segura'); assert.ok(longe > 76, `voltou só até ${longe}`);
  }
});

test('na Arco, o caminho em arco vence mesmo torto, e o teto reto perde', () => {
  for (const pontos of [[[48, 49], [87, 76], [126, 49]], [[48, 49], [80, 82], [96, 84], [126, 49]], [[46, 49], [62, 62], [88, 80], [112, 64], [128, 49]]]) { const p = fase('terra', 'Arco', { semente: 2 }); p.usa('Cavar'); p.t(pontos, 1); assert.equal(p.ate(2500), 'ganhou', pontos.join(' ')); }
  const p = fase('terra', 'Arco', { semente: 2 }); p.usa('Cavar'); p.t([[48, 49], [126, 49]], 1); assert.equal(p.ate(2500), 'perdeu');
});
