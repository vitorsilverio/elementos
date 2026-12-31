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
  const p = fase('forca', 'Leque'); p.quadros(500); const g = maq(p, GERADOR), v = maq(p, VENTILADOR), g0 = g.on, v0 = v.on, a0 = p.jogo.vento.respiros[0].a;
  assert.ok(Math.abs(g0) > 0.5, `${g0}`); assert.ok(Math.abs(v0) > 0.4, `${v0}`); assert.ok(a0 !== 0);
  risca(p, 'Parede', [[52, 152], [29, 136]]); p.quadros(500);
  assert.ok(g.on * g0 < 0, `giro ${g0} → ${g.on}`); assert.ok(v.on * v0 < 0, `vento ${v0} → ${v.on}`);
});

test('roda parada não empurra corrente, e sem corrente não há vento', () => {
  const p = fase('forca', 'Telefone sem fio'); p.usa('Parede'); p.quadros(5); const v = maq(p, VENTILADOR); assert.ok(Math.abs(v.on) < 0.05); assert.ok(Math.abs(maq(p, GERADOR).v) < 0.5);
});

test('o painel só empurra corrente enquanto a luz chega, e o holofote acompanha', () => {
  const p = fase('forca', 'Recado'); p.quadros(200); assert.equal(maq(p, HOLOFOTE).on < 0.05, true);
  risca(p, 'Espelho', [[32, 158], [48, 142]]); p.quadros(300); assert.ok(maq(p, PAINEL).on > 0.7, `${maq(p, PAINEL).on}`); assert.ok(maq(p, HOLOFOTE).on > 0.6, `${maq(p, HOLOFOTE).on}`);
  p.usa('Apagar'); p.t([[30, 160], [50, 140]], 1); p.quadros(400); assert.ok(maq(p, HOLOFOTE).on < 0.1, `${maq(p, HOLOFOTE).on}`);
});

test('quase na direção do painel, o espelho se ajeita', () => {
  for (const e of [-1.2, 1.2]) { const p = fase('forca', 'Recado'); risca(p, 'Espelho', [[32, 158], [48 + e, 142 + e]]); p.quadros(300); assert.ok(maq(p, PAINEL).on > 0.7, `erro ${e}`); }
});

test('fogo queima a palha; lava a abafa; só o que fica preso na pedra muda', () => {
  const p = fase('forca', 'Ninho'); p.quadros(300); const palha = p.conta(PALHA); assert.ok(palha > 100);
  p.quadros(900); assert.equal(p.conta(CARVAO), 0); assert.equal(p.conta(DIAMANTE), 0);
  let carvao = 0; for (let k = 0; k < 6 && !joias(p).length; k++) { anda(p, [[36, 136], [72, 114]], 1); for (let q = 0; q < 20 && !joias(p).length; q++) { p.quadros(20); carvao = Math.max(carvao, p.conta(CARVAO)); } }
  assert.ok(carvao > 40, `${carvao}`); assert.equal(joias(p).length, 1); assert.equal(p.jogo.J.acesa, false);
  const [o] = joias(p); assert.ok(o.m > 100 && o.m < 150, `${o.m}`); assert.ok(p.conta(DIAMANTE) > 100);
});

test('perdida fora do berço, ela some, e o ninho se refaz sempre', () => {
  const p = fase('forca', 'Gruta'), palha = p.conta(PALHA); p.quadros(200);
  for (let vez = 0; vez < 2; vez++) {
    for (let k = 0; k < 8 && !joias(p).length; k++) { anda(p, [[28, 144], [60, 122]], 1); for (let q = 0; q < 12 && !joias(p).length; q++) p.quadros(40); }
    assert.equal(joias(p).length, 1, `volta ${vez}`); let n = 0; while (joias(p).length && n++ < 100) p.quadros(30);
    assert.equal(joias(p).length, 0, 'não sumiu'); let volta = 0; for (let q = 0; q < 60 && volta < palha * 0.3; q++) { p.quadros(10); volta = p.conta(PALHA) + p.conta(CARVAO); }
    assert.ok(volta >= palha * 0.3, `${volta} de ${palha}`);
  }
});

test('girar a tela no meio não perde máquina, facho nem pedra', () => {
  const p = fase('forca', 'Recado', { largura: 360, altura: 418 });
  risca(p, 'Espelho', [[32, 158], [48, 142]]); p.quadros(200); const n = p.jogo.comps.filter(Boolean).length, h = () => p.jogo.luz.fachos.map((f) => Math.round(p.jogo.H - f.y)).join(), antes = h();
  for (const [l, a] of [[470, 360], [320, 551], [360, 418]]) { p.area.largura = l; p.area.altura = a; p.jogo.mede(); p.quadros(3); }
  assert.equal(p.jogo.comps.filter(Boolean).length, n); assert.equal(h(), antes); p.quadros(200); assert.ok(maq(p, HOLOFOTE).on > 0.6); assert.deepEqual(p.erros, []);
  const q = fase('forca', 'Gruta', { largura: 360, altura: 418 }); q.quadros(200); q.area.largura = 320; q.area.altura = 551; q.jogo.mede(); assert.equal(SOLUCOES.forca.Gruta(q), 'ganhou');
});

test('duas rodas para o mesmo lado se somam, e para lados opostos se apagam', () => {
  const p = fase('forca', 'Soma'); p.quadros(500); const [a, b] = p.jogo.comps.filter((c) => c && c.k === GERADOR);
  assert.ok(a.on * b.on < 0, `${a.on} e ${b.on}`); assert.ok(p.jogo.comps.find((c) => c && c.k === 1).on < 0.2);
  assert.equal(SOLUCOES.forca.Soma(p), 'ganhou'); assert.ok(a.on * b.on > 0);
});

test('o segredo não aparece em texto que o jogador ou o dono leem antes da hora', () => {
  const ler = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), p = fase('forca', 'Moinho');
  for (const t of [ler('ELEMENTOS.md'), ler('README.md'), ...p.jogo.CAPITULOS.flatMap((c) => c.fases.map((f) => [f.nome, f.alvo, f.dica, f.licao, f.aviso].join(' ')))]) assert.doesNotMatch(t, /diamante|carv[ãa]o/i);
});
