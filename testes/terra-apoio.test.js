// O peso: o que a terra aguenta, como ela cai, a escora, a lama, o tijolo e o tatu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES, cava, escora } from './solucoes.js';

const [TERRA, SOLTA, LAMA, TIJOLO] = [24, 44, 45, 46];
const retrato = (p) => [p.conta(TERRA), p.conta(SOLTA), ...p.jogo.metal.pecas.map((o) => `${o.x.toFixed(0)},${(p.jogo.H - o.y).toFixed(0)}`)].join(' ');
const fases = () => [...fase('terra', 1).jogo.CAPITULOS.find((c) => c.id === 'terra').fases].map((f) => f.nome);

for (const n of fases()) test(`${n}: nada desaba nem rola antes do primeiro toque`, () => {
  const p = fase('terra', n, { semente: 9 }); p.quadros(180); const antes = retrato(p), t = p.jogo.terra.tatus.map((o) => o.x).join();
  p.quadros(1800); assert.equal(retrato(p), antes); assert.equal(p.jogo.terra.tatus.map((o) => o.x).join(), t, 'o tatu dorme até o primeiro toque');
});

test('túnel curto fica; túnel comprido racha por segundos e só depois cai', () => {
  const p = fase('terra', 'Arco', { semente: 2 }); cava(p, [[48, 49], [70, 49]]); p.quadros(900); assert.equal(p.conta(SOLTA), 0, 'o curto fica');
  p.t([[70, 49], [102, 49]], 6); p.quadros(360); assert.equal(p.conta(SOLTA), 0, 'primeiro a racha, sem queda');
  p.quadros(300); assert.ok(p.conta(SOLTA) > 60, 'depois cai'); const s = p.conta(TERRA); p.quadros(900); assert.equal(p.conta(TERRA), s, 'e o que sobrou, em arco, fica');
});

test('nada some: a terra que cai vira terra solta, célula por célula', () => {
  const p = fase('terra', 'Arco', { semente: 3 }); cava(p, [[48, 49], [126, 49]]); const n = p.conta(TERRA) + p.conta(SOLTA); p.quadros(1200);
  assert.ok(p.conta(SOLTA) > 200); assert.equal(p.conta(TERRA) + p.conta(SOLTA), n);
});

test('escora: o toque impreciso serve, tocar de novo a tira, e o teto que ela segurava cai', () => {
  for (const [dx, dh] of [[0, 0], [-4, 6], [5, -4], [3, 9]]) { const p = fase('terra', 'Escora'); cava(p, [[40, 49], [66, 49]]); escora(p, 60 + dx, 49 + dh); assert.equal(p.jogo.terra.escoras.length, 1, `${dx},${dh}`); }
  const p = fase('terra', 'Escora', { semente: 4 }); cava(p, [[40, 49], [66, 49]]); escora(p, 60, 48); cava(p, [[64, 49], [84, 49]]); p.quadros(300); assert.ok(p.conta(SOLTA) < 40, 'segura');
  const antes = p.conta(SOLTA); p.usa('Escora'); p.peca(60, 100, [60, 49]); assert.equal(p.jogo.terra.escoras.length, 0); assert.equal(p.jogo.J.cota[30], 4, 'volta para a mão');
  p.quadros(300); assert.equal(p.conta(SOLTA), antes, 'com tempo de se arrepender'); p.quadros(300); assert.ok(p.conta(SOLTA) > antes + 60, 'cai');
});

test('escora fora do vão ou da moldura continua na mão', () => {
  const p = fase('terra', 'Escora'); for (const [x, h] of [[90, 80], [20, 60], [160, 60]]) escora(p, x, h);
  assert.equal(p.jogo.J.cota[30], 4); assert.equal(p.jogo.terra.escoras.length, 0); assert.deepEqual(p.erros, []);
});

test('a água faz lama, e só no capítulo da Terra', () => {
  const p = fase('terra', 'Lama', { semente: 2 }); p.usa('Água'); p.segura(60, 144, 120); p.quadros(300); assert.ok(p.conta(LAMA) > 40);
  const q = fase('agua', 'Canal', { semente: 2 }), n = q.conta(TERRA); q.quadros(1200); assert.equal(q.conta(LAMA), 0); assert.equal(q.conta(TERRA), n);
});

test('o fogo coze teto e chão, mas não a parede da frente: o dedo segue cavando', () => {
  const p = fase('terra', 'Forno', { semente: 2 }); cava(p, [[48, 50], [62, 50]]); p.usa('Fogo'); p.t([[50, 50], [62, 50]], 1); p.quadros(300);
  const em = (x, h) => p.jogo.mat[(p.jogo.H - 1 - h) * p.jogo.W + x]; assert.ok(p.conta(TIJOLO) > 30); let livre = 0; for (let h = 47; h < 53; h++) if (em(72, h) === TERRA) livre++; assert.ok(livre >= 5, `só ${livre} de terra na frente`);
});

test('o tatu passa na frente da escora, sobe a rampa, volta na beira do buraco fundo e nunca fica preso na terra', () => {
  const p = fase('terra', 'Aterro', { semente: 2 }); p.segura(60, 140, 2); for (let k = 0; k < 1500; k++) { p.quadros(1); const t = p.jogo.terra.tatus[0]; assert.ok(t.x < 72, 'ele parou na beira'); }
  const q = fase('terra', 'Escora', { semente: 6 }), t = q.jogo.terra.tatus[0]; cava(q, [[40, 49], [66, 49]]); for (let k = 0; k < 900 && t.x < 50; k++) q.quadros(1);
  cava(q, [[60, 49], [96, 49]]); q.quadros(900); const j = q.jogo, livre = (m) => ![TERRA, SOLTA, 1].includes(m); assert.ok(livre(j.mat[(t.y - 2) * j.W + Math.round(t.x)]), 'saiu de baixo da terra'); assert.deepEqual(q.erros, []);
});

test('girar no meio da fase não perde escora, tatu, toca nem capim', () => {
  const p = fase('terra', 'Mina', { largura: 360, altura: 418 }); p.segura(88, 100, 2); p.quadros(60);
  const foto = () => { const { terra, H } = p.jogo; return [terra.escoras.length, p.conta(47), H - terra.toca.y, Math.round(H - terra.tatus[0].y)].join(); }, antes = foto();
  for (const [l, a] of [[470, 360], [470, 250], [360, 418]]) { p.area.largura = l; p.area.altura = a; p.jogo.mede(); p.quadros(1); }
  assert.equal(foto(), antes); assert.equal(SOLUCOES.terra.Mina(p), 'ganhou'); assert.deepEqual(p.erros, []);
});

test('errar não fecha a fase: teto que caiu se cava de novo', () => {
  const p = fase('terra', 'Escora', { semente: 5 }); cava(p, [[40, 49], [84, 49]]); p.quadros(600); assert.ok(p.conta(SOLTA) > 20, 'caiu');
  cava(p, [[40, 49], [66, 49]], [[40, 49], [66, 49]]); assert.equal(SOLUCOES.terra.Escora(p), 'ganhou', p.jogo.J.motivo);
});
