// O facho: anda reto, volta no espelho com a mesma inclinação, passa ou não pelas cores e nunca atravessa pedra.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const cor = (p, x, h) => p.jogo.luz.cores[(p.jogo.H - 1 - h) * p.jogo.W + x];
const largura = (p, x, c) => { let n = 0; for (let h = 5; h < 195; h++) if (cor(p, x, h) === c) n++; return n; };
const espelho = (p, a, b) => { p.usa('Espelho'); p.t([a, b]); p.quadros(4); };
const cota = (p) => p.jogo.J.cota[20];

test('sem nada na frente, o facho vai reto e não alarga', () => {
  const p = fase('luz', 'Reflexo'); p.quadros(4);
  assert.ok(largura(p, 20, 7) >= 10); assert.equal(largura(p, 20, 7), largura(p, 160, 7)); assert.equal(cor(p, 100, 150), 7); assert.equal(cor(p, 100, 130), 0);
});

test('nenhum facho atravessa pedra', () => {
  for (const f of p0().fases) { const p = fase('luz', f.nome); p.quadros(30); assert.equal([...p.jogo.mat].filter((m, i) => m === 1 && p.jogo.luz.cores[i]).length, 0, f.nome); }
});
const p0 = () => fase('luz', 'Reflexo').jogo.CAPITULOS.find((c) => c.id === 'luz');

test('o espelho a 45 graus manda a luz para baixo, e o facho sai com a mesma largura', () => {
  const p = fase('luz', 'Reflexo'); espelho(p, [112, 160], [132, 140]);
  let n = 0; for (let x = 100; x < 145; x++) if (cor(p, x, 100) === 7) n++;
  assert.ok(Math.abs(n - largura(p, 60, 7)) <= 2, `${n}`); assert.equal(cor(p, 150, 150), 0);
});

test('a luz acompanha o espelho enquanto o dedo ainda o estica', () => {
  const p = fase('luz', 'Reflexo'), Y = (h) => p.jogo.H - 1 - h; p.usa('Espelho');
  p.ev('pointerdown', 108, Y(164)); p.ev('pointermove', 124, Y(148)); p.quadros(4); const meio = cor(p, 119, 110);
  p.ev('pointermove', 136, Y(136)); p.quadros(4); assert.equal(meio, 7); assert.equal(cor(p, 122, 110), 7); p.ev('pointerup', 136, Y(136));
});

test('pegar pela ponta gira, pelo meio muda de lugar, curto demais some, e o material volta', () => {
  const p = fase('luz', 'Esquina'), { luz } = p.jogo, cheia = cota(p), Y = (h) => p.jogo.H - 1 - h;
  p.usa('Espelho'); p.t([[30, 100], [60, 100]]); assert.equal(luz.espelhos.length, 1); assert.equal(cota(p), cheia - 30);
  p.t([[60, 100], [30, 130]]); assert.equal(p.jogo.luz.espelhos.length, 1); const e = p.jogo.luz.espelhos[0]; assert.ok(Math.abs(e.x1 - 30) < 2 && Math.abs(e.y1 - Y(130)) < 2);
  p.t([[30, 115], [50, 90]]); assert.ok(Math.abs(p.jogo.luz.espelhos[0].x0 - 50) < 2); assert.equal(cota(p), cheia - 30);
  p.t([[50, 105], [50, 76]]); assert.equal(p.jogo.luz.espelhos.length, 0); assert.equal(cota(p), cheia);
  p.t([[30, 100], [60, 100]]); p.usa('Apagar'); p.t([[45, 104], [45, 96]]); assert.equal(p.jogo.luz.espelhos.length, 0); assert.equal(cota(p), cheia); assert.equal(p.conta(30), 0);
});

test('dois dedos ao mesmo tempo, ou trocar de ferramenta no meio, não perdem material', () => {
  const p = fase('luz', 'Buquê'), Y = (h) => p.jogo.H - 1 - h, cheia = cota(p), postos = () => [...p.jogo.luz.espelhos].filter((e) => !e.fixo).reduce((s, e) => s + Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) - 0.01), 0);
  p.usa('Espelho'); p.ev('pointerdown', 100, Y(80), 1); p.ev('pointerdown', 140, Y(80), 2);
  for (let k = 1; k < 9; k++) { p.ev('pointermove', 100 + k * 3, Y(80), 1); p.ev('pointermove', 140 + k * 3, Y(82), 2); p.quadros(1); assert.equal(cota(p) + postos(), cheia); }
  p.usa('Apagar'); p.ev('pointermove', 110, Y(90), 1); assert.equal(cota(p) + postos(), cheia); p.ev('pointerup', 110, Y(90), 1); p.ev('pointerup', 160, Y(82), 2); assert.equal(cota(p) + postos(), cheia);
});

test('quase na direção da flor, o espelho se ajeita', () => {
  const p = fase('luz', 'Reflexo'); p.usa('Espelho'); p.t([[107, 164], [137, 138]]); p.quadros(6);
  assert.ok(p.jogo.luz.corolas[0].lit);
});

test('o vitral só passa a cor dele, e o prisma abre o branco em três', () => {
  const v = fase('luz', 'Vitral'); v.quadros(4); assert.equal(cor(v, 60, 89), 7); assert.equal(cor(v, 140, 89), 2);
  const p = fase('luz', 'Buquê'); p.quadros(4); for (const c of [1, 2, 4]) assert.ok(largura(p, 90, c) >= 5, `cor ${c}`); assert.equal(largura(p, 90, 7), 0);
});

test('a água parada devolve a luz, e o ponto muda com o nível', () => {
  const p = fase('luz', 'Lagoa'); SOLUCOES.luz.Lagoa(p); let sobe = 0; for (let x = 104; x < 132; x++) for (let h = 70; h < 110; h++) if (cor(p, x, h) === 7) sobe++;
  assert.ok(sobe > 60, `${sobe}`);
});

test('o girassol quer as três cores, e a tulipa só a dela', () => {
  const p = fase('luz', 'Reunião'); p.quadros(200); const [o] = p.jogo.luz.corolas; assert.equal(o.ve, 2); assert.equal(o.a, 0);
  const q = fase('luz', 'Buquê'); q.quadros(200); assert.deepEqual([...q.jogo.luz.corolas].map((o) => o.a > 0.9), [false, false, true]);
});

test('o pó guarda a cor que recebeu e vai se apagando', () => {
  const p = fase('luz', 'Aurora'); SOLUCOES.luz.Aurora(p); const { mat, dat } = p.jogo, aceso = (c) => [...mat].filter((m, i) => m === 31 && dat[i] > 7 && (dat[i] & 7) === c).length;
  assert.ok(aceso(4) > 20); assert.equal(aceso(7), 0);
  p.jogo.luz.fachos.length = 0; p.jogo.luz.jorros.length = 0; for (let k = 0; k < 6000; k++) p.jogo.passo(); assert.equal([...p.jogo.mat].filter((m, i) => m === 31 && p.jogo.dat[i] > 7).length, 0);
});

test('girar o celular mantém fachos, espelhos e flores no lugar, e o vitral continua colorido', () => {
  const p = fase('luz', 'Vitral', { altura: 430 }); espelho(p, [30, 80], [52, 98]);
  const alto = () => { const l = p.jogo.luz, { H } = p.jogo; return [...l.fachos, ...l.corolas].map((o) => H - o.y).concat(...[...l.espelhos].map((e) => [H - e.y0, H - e.y1])).map((v) => Math.round(v * 100)); }, antes = alto(), celulas = p.conta(30);
  p.area.altura = 700; p.jogo.mede(); p.quadros(6); assert.deepEqual(alto(), antes); assert.equal(p.conta(30), celulas); assert.equal([...p.jogo.mat].filter((m, i) => m === 16 && p.jogo.vel[i]).length > 100, true);
  p.usa('Apagar'); p.t([[41, 95], [41, 82]]); assert.equal(p.conta(30), 0); assert.deepEqual(p.erros, []);
});

test('nos outros capítulos não há facho', () => {
  for (const [c, n] of [['fogo', 'Sol'], ['planta', 'Janela'], ['vento', 'Brisa']]) { const p = fase(c, n); p.quadros(30); assert.equal(p.jogo.luz.pontos, 0, n); assert.equal(p.jogo.luz.espelhos.length, 0); }
});
