// O capítulo da Terra no modo livre: o que ele trouxe se põe com o dedo, vai no link e volta igual.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nova, toque, risco, falhas, sabeTudo } from './criar.js';

const TERRA = 24, SOLTA = 44, LAMA = 45, TIJOLO = 46, ESCORA = 47, ROCHA = 48;
const copia = (v) => JSON.parse(JSON.stringify(v)), campos = (c) => copia(c.coisas.map((o) => [o.f.num, ...o.v]));
const leva = (p, semente = 3) => { const l = p.jogo.livre, e = l.texto(l.serializa(l.retrata())), q = nova(semente), r = q.jogo.livre.leElo('#c=' + e); assert.ok(r.cena, r.erro); q.jogo.livre.poeCena(r.cena); return [q, r.cena]; };
function mina(p) {
  const { H } = p.jogo; sabeTudo(p);
  risco(p, 'Parede', [[5, H - 3], [170, H - 3]]); risco(p, 'Parede', [[20, H - 40], [80, H - 40]]);
  toque(p, 'Escora', 50, H - 20); toque(p, 'Toca', 150, H - 10); toque(p, 'Tatu-bola', 100, H - 10); toque(p, 'Matacão', 12, H - 90);
  risco(p, 'Terra solta', [[30, H - 60], [70, H - 60]]); risco(p, 'Lama', [[30, H - 70], [70, H - 70]]); risco(p, 'Tijolo', [[90, H - 130], [150, H - 130]]); risco(p, 'Terra', [[90, H - 150], [150, H - 150]]);
}

test('escora, tatu, toca, matacão e os materiais da Terra vão no link e voltam iguais', () => {
  const p = nova(); mina(p); p.quadros(20);
  for (const m of [SOLTA, LAMA, TIJOLO, ESCORA, ROCHA]) assert.ok(p.conta(m) > 20, `material ${m}: ${p.conta(m)}`);
  const c = p.jogo.livre.retrata(), [q, r] = leva(p);
  assert.deepEqual(campos(r), campos(c)); assert.deepEqual([...r.cel], [...c.cel]); assert.deepEqual([64, 65, 66, 67].map((n) => campos(c).filter((v) => v[0] === n).length), [1, 1, 1, 1]);
  const d = q.jogo.livre.retrata(); assert.deepEqual(campos(d), campos(c), 'depois de aberta'); assert.deepEqual([SOLTA, LAMA, TIJOLO, ESCORA].map((m) => q.conta(m)), [SOLTA, LAMA, TIJOLO, ESCORA].map((m) => p.conta(m)));
  assert.ok(Math.abs(q.conta(ROCHA) - p.conta(ROCHA)) < 12); q.quadros(400); assert.deepEqual([...falhas(p), ...falhas(q)], []);
});

test('no modo livre o tatu anda e dorme na toca, a pedra cai e a terra segue parada', () => {
  const p = nova(); mina(p); const t = p.jogo.terra.tatus[0], x = t.x, y = p.jogo.metal.pecas.find((o) => o.rocha).y, terra = p.conta(TERRA); p.quadros(200); assert.ok(Math.abs(t.x - x) > 5, 'parado');
  p.quadros(2500); assert.ok(t.casa > 0, `o tatu está em ${t.x}`); assert.ok(p.jogo.metal.pecas.find((o) => o.rocha).y > y + 20); assert.equal(p.conta(TERRA), terra);
  assert.equal(p.jogo.livre.objs.filter((o) => o.t === 'escora').length, 1, 'a escora fica'); assert.deepEqual(falhas(p), []);
  p.usa('Apagar'); const { H } = p.jogo; for (let v = 0; v < 3; v++) for (let q = 2; q < H; q += 9) { p.ev('pointerdown', 0, q); p.ev('pointermove', 175, q); p.ev('pointerup', 175, q); }
  assert.equal(p.jogo.terra.tatus.length + p.jogo.livre.objs.length + p.jogo.metal.pecas.length, 0); assert.equal(p.jogo.terra.toca, null); assert.deepEqual(falhas(p), []);
});

test('a escora fica em pé no chão, se ajusta ao teto, e sai quando o chão some', () => {
  const p = nova(), { H } = p.jogo; sabeTudo(p); toque(p, 'Escora', 120, H - 20); const so = p.conta(ESCORA); assert.ok(so > 60, 'em pé, sem teto'); p.quadros(60); assert.equal(p.conta(ESCORA), so);
  risco(p, 'Parede', [[20, H - 40], [80, H - 40]]); risco(p, 'Parede', [[20, H - 10], [80, H - 10]]); toque(p, 'Escora', 50, H - 25); assert.ok(p.conta(ESCORA) > so + 20);
  p.usa('Apagar'); p.traco([[20, H - 6], [80, H - 6]]); p.quadros(20); assert.equal(p.conta(ESCORA), so); assert.deepEqual(falhas(p), []);
});

test('o segredo da Terra só aparece no menu de quem já o descobriu', () => {
  const p = nova(), nomes = () => [...p.jogo.livre.gruposL()].flatMap(([, l]) => [...l]).map((a) => a.e.id); assert.ok(nomes().includes('tatu')); assert.ok(!nomes().includes('surpresa-terra'));
  p.jogo.placar.anota('e', ['surpresa-terra']); assert.ok(nomes().includes('surpresa-terra'));
});
