// As máquinas que passam a força adiante e a surpresa do último capítulo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fase } from './pagina.js';
import { SOLUCOES, anda } from './solucoes.js';

const [PALHA, BASALTO, CARVAO, DIAMANTE] = [18, 39, 42, 43], [GERADOR, PAINEL, HOLOFOTE, VENTILADOR] = [6, 7, 8, 9];
const maq = (p, k) => p.jogo.comps.find((c) => c && c.k === k), joias = (p) => p.jogo.metal.pecas.filter((o) => o.joia);
const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };

test('o lado em que a água cai decide o lado do giro, os polos e o vento', () => {
  const p = fase('tudo', 'Leque'); p.quadros(500); const g = maq(p, GERADOR), v = maq(p, VENTILADOR), g0 = g.on, v0 = v.on, a0 = p.jogo.vento.respiros[0].a;
  assert.ok(Math.abs(g0) > 0.5, `${g0}`); assert.ok(Math.abs(v0) > 0.4, `${v0}`); assert.ok(a0 !== 0);
  risca(p, 'Parede', [[52, 152], [29, 136]]); p.quadros(500);
  assert.ok(g.on * g0 < 0, `giro ${g0} → ${g.on}`); assert.ok(v.on * v0 < 0, `vento ${v0} → ${v.on}`);
});

test('roda parada não empurra corrente, e sem corrente não há facho nem vento', () => {
  const p = fase('tudo', 'Tudo reage'); p.quadros(400);
  assert.ok(Math.abs(maq(p, GERADOR).v) < 0.5); assert.ok(maq(p, HOLOFOTE).on < 0.05); assert.ok(Math.abs(maq(p, VENTILADOR).on) < 0.05);
});

test('o painel só empurra corrente enquanto a luz chega, e o holofote acompanha', () => {
  const p = fase('tudo', 'Recado'); p.quadros(200); assert.equal(maq(p, HOLOFOTE).on < 0.05, true);
  risca(p, 'Espelho', [[32, 158], [48, 142]]); p.quadros(300); assert.ok(maq(p, PAINEL).on > 0.7, `${maq(p, PAINEL).on}`); assert.ok(maq(p, HOLOFOTE).on > 0.6, `${maq(p, HOLOFOTE).on}`);
  p.usa('Apagar'); p.t([[30, 160], [50, 140]], 1); p.quadros(400); assert.ok(maq(p, HOLOFOTE).on < 0.1, `${maq(p, HOLOFOTE).on}`);
});

test('quase na direção do painel, o espelho se ajeita', () => {
  for (const e of [-1.2, 1.2]) { const p = fase('tudo', 'Recado'); risca(p, 'Espelho', [[32, 158], [48 + e, 142 + e]]); p.quadros(300); assert.ok(maq(p, PAINEL).on > 0.7, `erro ${e}`); }
});

test('fogo queima a palha; lava a abafa; só o que fica preso na pedra muda', () => {
  const p = fase('tudo', 'Ninho'); p.quadros(300); const palha = p.conta(PALHA); assert.ok(palha > 100);
  p.quadros(900); assert.equal(p.conta(CARVAO), 0); assert.equal(p.conta(DIAMANTE), 0);
  let carvao = 0; for (let k = 0; k < 6 && !joias(p).length; k++) { anda(p, [[36, 136], [72, 114]], 1); for (let q = 0; q < 20 && !joias(p).length; q++) { p.quadros(20); carvao = Math.max(carvao, p.conta(CARVAO)); } }
  assert.ok(carvao > 40, `${carvao}`); assert.equal(joias(p).length, 1); assert.equal(p.jogo.J.acesa, false);
  const [o] = joias(p); assert.ok(o.m > 100 && o.m < 150, `${o.m}`); assert.ok(p.conta(DIAMANTE) > 100);
});

test('perdida fora do berço, ela some, e o ninho se refaz sempre', () => {
  const p = fase('tudo', 'Gruta'), palha = p.conta(PALHA); p.quadros(200);
  for (let vez = 0; vez < 2; vez++) {
    for (let k = 0; k < 8 && !joias(p).length; k++) { anda(p, [[28, 144], [60, 122]], 1); for (let q = 0; q < 12 && !joias(p).length; q++) p.quadros(40); }
    assert.equal(joias(p).length, 1, `volta ${vez}`); let n = 0; while (joias(p).length && n++ < 100) p.quadros(30);
    assert.equal(joias(p).length, 0, 'não sumiu'); let volta = 0; for (let q = 0; q < 60 && volta < palha * 0.3; q++) { p.quadros(10); volta = p.conta(PALHA) + p.conta(CARVAO); }
    assert.ok(volta >= palha * 0.3, `${volta} de ${palha}`);
  }
});

test('girar a tela no meio não perde máquina, facho nem pedra', () => {
  const p = fase('tudo', 'Tudo reage', { largura: 360, altura: 418 }), d = p.jogo.J.def;
  risca(p, 'Parede', [[159, 61], [139, 50]]); p.quadros(200); const n = p.jogo.comps.filter(Boolean).length, h = () => p.jogo.luz.fachos.map((f) => Math.round(p.jogo.H - f.y)).join(), antes = h();
  for (const [l, a] of [[470, 360], [320, 551], [360, 418]]) { p.area.largura = l; p.area.altura = a; p.jogo.mede(); p.quadros(3); }
  assert.equal(p.jogo.comps.filter(Boolean).length, n); assert.equal(h(), antes); assert.equal(p.jogo.J.def, d);
  assert.equal(SOLUCOES.tudo['Tudo reage'](p), 'ganhou'); assert.deepEqual(p.erros, []);
});

test('o fecho: a caverna floresce, o sino toca, e o cartão diz quantas fases faltam', () => {
  const p = fase('tudo', 'Tudo reage'), $ = (id) => p.w.document.getElementById(id); assert.equal(SOLUCOES.tudo['Tudo reage'](p), 'ganhou');
  const t0 = p.jogo.metal.sinos[0].tocou; p.quadros(200); assert.equal($('fim').hidden, true, 'o cartão espera a festa'); p.quadros(300);
  assert.ok(p.jogo.metal.sinos[0].tocou >= t0 + 3); assert.ok(p.jogo.abertas().length >= 5, `${p.jogo.abertas().length} flores`);
  assert.equal($('fim').hidden, false); assert.equal($('fimt').textContent, 'Tudo reagiu!'); assert.match($('fiml').textContent, /Faltam \d+ fases/); assert.equal($('proxima').textContent, 'Ver capítulos');
  $('proxima').click(); assert.equal(p.w.document.body.dataset.tela, 'capitulos'); assert.deepEqual(p.erros, []);
});

test('com o jogo inteiro resolvido, o fecho leva aos créditos', () => {
  const p = fase('tudo', 'Tudo reage'), $ = (id) => p.w.document.getElementById(id); p.jogo.placar.de = () => ({ tempo: 10, material: 10 });
  SOLUCOES.tudo['Tudo reage'](p); p.quadros(500); assert.match($('fiml').textContent, /completou o jogo inteiro/); assert.equal($('proxima').textContent, 'Créditos');
  $('proxima').click(); assert.equal(p.w.document.body.dataset.tela, 'creditos'); assert.deepEqual(p.erros, []);
});

test('o segredo não aparece em texto que o jogador ou o dono leem antes da hora', () => {
  const ler = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), p = fase('tudo', 'Moinho');
  for (const t of [ler('ELEMENTOS.md'), ler('README.md'), ...p.jogo.CAPITULOS.flatMap((c) => c.fases.map((f) => [f.nome, f.alvo, f.dica, f.licao, f.aviso].join(' ')))]) assert.doesNotMatch(t, /diamante|carv[ãa]o/i);
});
