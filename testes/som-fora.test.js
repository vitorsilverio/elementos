// Tocar fora da moldura tem de responder com qualquer ferramenta na mão, também com a água correndo, e um som curto nunca espera o outro acabar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

// troca o som por um caderno: guarda o que a cena pediu, sem mexer nos intervalos do jogo
function escuta(p) {
  const S = p.jogo.som, pedidos = [], niveis = {};
  Object.defineProperty(S, 'ctx', { value: { currentTime: 0, state: 'running' }, configurable: true });
  S.toca = (n) => pedidos.push(n); S.nivel = (n, v) => { niveis[n] = v; };
  return { pedidos, niveis };
}
const fora = (p) => {                      // um ponto da tela longe das duas molduras
  const Z = [p.jogo.J.def.zona, p.jogo.J.def.zona2].filter(Boolean);
  return [[88, 14], [8, 14], [168, 14], [88, 190], [8, 190], [168, 190]].find(([x, h]) => !Z.some((z) => x > z[0] - 26 && x < z[2] + 26 && h > z[1] - 26 && h < z[3] + 26));
};
const toque = (p, x, h) => { const y = p.jogo.H - 1 - h; p.ev('pointerdown', x, y); p.quadros(4); p.ev('pointerup', x, y); p.quadros(30); };

test('com a água correndo e a pedra fria na mão, o toque fora da moldura responde', () => {
  const p = fase('agua', 'Dois furos'), { pedidos, niveis } = escuta(p); p.usa('Pedra fria');
  for (let k = 0; k < 400 && !(niveis.agua > 0.3); k++) p.quadros(1);
  assert.ok(niveis.agua > 0.3, 'a água tem de estar soando');
  toque(p, ...fora(p));
  assert.ok(pedidos.includes('nao'), `pediu só: ${pedidos}`); assert.equal(p.jogo.J.cota[14], 1, 'a pedra continua na mão');
});

test('toda ferramenta de fase responde ao toque fora da moldura', () => {
  const vistas = new Set(), mudas = [], lista = abre();
  for (const c of lista.jogo.CAPITULOS) for (const f of c.fases) {
    if (Object.keys(f.cota).every((k) => vistas.has(k))) continue;
    const p = fase(c.id, f.nome), { pedidos } = escuta(p), q = fora(p); p.quadros(30);
    if (q) for (const b of [...p.w.document.querySelectorAll('#paleta button')]) {
      b.click(); if (p.jogo.J.fim) break;
      pedidos.length = 0; toque(p, ...q); if (!pedidos.includes('nao')) mudas.push(`${c.id} ${f.nome}: ${b.textContent}`);
      const { cota } = p.jogo.J, tinha = { ...cota }; for (const k in cota) if (cota[k] !== undefined) cota[k] = 0;   // e também com o material acabado
      p.quadros(20); pedidos.length = 0; toque(p, ...q); if (!pedidos.includes('nao')) mudas.push(`${c.id} ${f.nome}: ${b.textContent}, sem material`);
      Object.assign(cota, tinha); p.quadros(20);
    }
    if (q) Object.keys(f.cota).forEach((k) => vistas.add(k));
    p.w.close();
  }
  lista.w.close(); assert.deepEqual(mudas, []); assert.ok(vistas.size > 12, `só ${vistas.size} ferramentas vistas`);
});

test('peça solta em cima da pedra, onde não cabe, responde', () => {
  const p = fase('fogo', 'Atrito'), { pedidos } = escuta(p), z = p.jogo.J.def.zona, x = (z[0] + z[2]) >> 1, h = (z[1] + z[3]) >> 1; p.quadros(12);
  p.usa('Parede'); p.t([[x - 14, h], [x + 14, h]]); p.quadros(20); p.usa('Motor'); pedidos.length = 0; p.jogo.J.fora = 0;
  p.peca(x, h); p.quadros(12);
  assert.equal(p.jogo.J.cota[9], 1, 'o motor continua na mão'); assert.ok(pedidos.includes('nao'), `pediu só: ${pedidos}`);
});

test('guardar uma peça que já estava na cena não soa como erro', () => {
  const p = fase('agua', 'Dois furos'), { pedidos } = escuta(p), z = p.jogo.J.def.zona; p.quadros(12); p.usa('Pedra fria');
  let posta; for (let h = z[1] + 12; h < z[3] - 12 && !posta; h += 6) for (let x = z[0] + 14; x < z[2] - 14 && !posta; x += 6) { p.peca(x, h); if (p.jogo.J.cota[14] === 0) posta = [x, h]; }
  assert.ok(posta, 'a pedra cabe em algum lugar'); p.quadros(12); pedidos.length = 0;
  const c = p.jogo.comps?.find((o) => o && !o.fixo), de = c ? [c.x + 6, p.jogo.H - 1 - (c.y + 6)] : posta;
  p.peca(...fora(p), de); p.quadros(20);
  assert.equal(p.jogo.J.cota[14], 1, 'a pedra voltou para a mão'); assert.ok(!pedidos.includes('nao'), pedidos.join());
});

// A pedra que rola é a mesma lava já fria mudando de célula: contava como casca nova, e o estalo tocava sem parar.
test('pedra de lava que rola não estala como casca nova', () => {
  const p = fase('lava', [...abre().jogo.CAPITULOS].find((c) => c.id === 'lava').fases.findIndex((f) => f.nome === 'Comporta') + 1, { largura: 320, altura: 390, semente: 3 }), { pedidos } = escuta(p), { quadros } = p, casca = []; let falsos = 0, certos = 0;
  p.quadros = (n) => { while (n-- > 0) {
    quadros(1); casca.push(p.conta(39) - p.jogo.metal.pecas.filter((q) => q.pedra && !q.joia).reduce((t, q) => t + q.c.length, 0)); const nova = Math.max(...casca.slice(-8)) > Math.min(...casca.slice(-16)) + 1;
    if (pedidos.splice(0).includes('gela')) nova ? certos++ : falsos++;
  } };
  assert.equal(SOLUCOES.lava.Comporta(p), 'ganhou'); assert.ok(certos > 5, `a casca nova ainda estala: ${certos}`); assert.equal(falsos, 0);
});
