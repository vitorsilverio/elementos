// Os encontros do capítulo Duplas: cada regra nova só vale nos desafios, e faz o que a fase promete.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const [GELO, VIDRO, LIMALHA] = [21, 16, 27];
const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };

test('o facho abre caminho no gelo aos poucos, e o que sobra não some sozinho', () => {
  const p = fase('duplas', 'Porta de gelo'); p.quadros(600); const cheio = p.conta(GELO); assert.ok(cheio > 700);
  SOLUCOES.duplas['Porta de gelo'](p); const resto = p.conta(GELO); assert.ok(resto < cheio * 0.9 && resto > cheio * 0.1, `${cheio} → ${resto}`);
});

test('só a pedra grande passa pelo vão e chega ao sino, e o vidro se parte', () => {
  const p = fase('duplas', 'Soprano'), vidro = p.conta(VIDRO); assert.ok(vidro > 100);
  p.quadros(1200); assert.equal(p.conta(VIDRO), vidro);
  SOLUCOES.duplas.Soprano(p); assert.ok(p.conta(VIDRO) < vidro / 2, `${p.conta(VIDRO)}`);
});

test('o vento só leva o barco para a frente quando pega no mastro', () => {
  const p = fase('duplas', 'Barca'), x = () => p.jogo.metal.pecas[0].x; p.quadros(600); const x0 = x();
  p.quadros(600); assert.ok(Math.abs(x() - x0) < 6, `${x0} → ${x()}`);
  risca(p, 'Parede', [[5, 82], [22, 104], [48, 104]]); p.quadros(700); assert.ok(x() > x0 + 12, `${x0} → ${x()}`);
});

test('a lava derrete o pó de ferro só nos desafios', () => {
  const p = fase('duplas', 'Fundição'), po = p.conta(LIMALHA); SOLUCOES.duplas['Fundição'](p); assert.ok(p.conta(LIMALHA) < po);
});

test('quase reto, o espelho fica reto', () => {
  for (const e of [-3, 3]) {
    const p = fase('duplas', 'Trepadeira'), { jogo } = p; risca(p, 'Espelho', [[14, 160], [34, 180 + e]]); p.quadros(6);
    const m = jogo.luz.espelhos.at(-1), a = Math.abs(Math.atan((m.y1 - m.y0) / (m.x1 - m.x0))); assert.ok(Math.abs(a - Math.PI / 4) < 0.03, `erro ${e}: ${a}`);
  }
});
