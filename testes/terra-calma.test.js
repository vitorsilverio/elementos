// Quem joga a Escora pela primeira vez, sem saber o truque e sem correr: num celular, com o dedo devagar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { escora } from './solucoes.js';

const abre = (semente) => fase('terra', 'Escora', { semente, largura: 320, altura: 360 });
const cava = (p, a, b) => { p.usa('Cavar'); p.t([[a, 49], [b, 49]], 1); };
const caiu = (p) => p.conta(44);

test('o teto não solta nada atrás do dedo: nem um pedaço cai nos primeiros 6 segundos', () => {
  for (const s of [1, 2, 3]) { const p = abre(s); cava(p, 38, 136); p.quadros(360); assert.equal(caiu(p), 0); p.quadros(240); assert.ok(caiu(p) > 200, 'mas teto largo cai'); }
});

test('trecho curto fica de pé sem escora, por um minuto', () => {
  const p = abre(2); cava(p, 40, 64); p.quadros(3600); assert.equal(caiu(p), 0);
});

test('a escora faz a racha sumir, e o tatu espera por ela em vez de entrar debaixo do teto rachado', () => {
  const p = abre(3); cava(p, 40, 88); p.quadros(300); const t = p.jogo.terra.tatus[0]; assert.ok(t.x < 60, `ele parou em ${t.x}`);
  escora(p, 66, 48); let longe = 0; for (let k = 0; k < 1200; k++) { p.quadros(1); longe = Math.max(longe, t.x); }
  assert.equal(caiu(p), 0); assert.ok(longe > 75, `e volta a andar: ${longe}`);
});

const JOGADAS = {
  'cava tudo de uma vez e escora depois': (p) => { cava(p, 38, 136); for (const x of [62, 88, 114]) { p.quadros(90); escora(p, x, 48); } },
  'trechos longos, 5 segundos para trocar de ferramenta': (p) => { for (const [a, b, x] of [[40, 80, 64], [76, 116, 96], [112, 136, 122]]) { cava(p, a, b); p.quadros(300); escora(p, x, 48); p.quadros(300); } },
  'trechos curtos, com pausa de 4 segundos': (p) => { for (let x = 44; x < 132; x += 18) { cava(p, x - 4, Math.min(136, x + 18)); p.quadros(240); if (p.jogo.J.cota[30] && x % 36 === 8) escora(p, x + 9, 48); p.quadros(240); } },
  'escoras fora do lugar': (p) => { for (const [a, b, x] of [[40, 66, 51], [62, 92, 83], [88, 136, 105]]) { cava(p, a, b); p.quadros(120); escora(p, x, 53); p.quadros(120); } },
};
for (const [nome, faz] of Object.entries(JOGADAS)) test(`Escora, ${nome}`, () => {
  for (const s of [1, 2, 3, 4]) { const p = abre(s); faz(p); assert.equal(p.ate(2500), 'ganhou', `semente ${s}, ${p.jogo.J.motivo}`); }
});
