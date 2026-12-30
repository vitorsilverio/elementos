// O logo e a fonte: vida sem peso, nada de fora, e todo texto do jogo coberto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { abre } from './pagina.js';

const HTML = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
function filma(opcoes) {                    // guarda o que a página desenha no logo
  const p = abre(opcoes), { w, jogo } = p, quadros = [];
  w.HTMLCanvasElement.prototype.getContext = function () {
    return { createImageData: (a, b) => ({ data: new w.Uint8ClampedArray(a * b * 4) }), putImageData: (im) => { if (this.id === 'logo') quadros.push(new Uint32Array(im.data.buffer).slice()); } };
  };
  jogo.vai('menu');
  return { p, quadros };
}
const pintados = (q) => q.reduce((s, v) => s + (v >>> 24 > 200 ? 1 : 0), 0);

test('o logo se mexe, e nada se acumula com o tempo', () => {
  const { p, quadros } = filma(); p.quadros(3000);
  assert.ok(quadros.length > 400);
  const n = quadros.map(pintados);
  assert.ok(Math.max(...n) < Math.min(...n) * 1.1, `de ${Math.min(...n)} a ${Math.max(...n)} pontos`);
  assert.notDeepEqual(quadros[10], quadros[40]);
});

test('com movimento reduzido, o logo fica parado', () => {
  const { p, quadros } = filma({ parado: true }); p.quadros(300);
  assert.equal(quadros.length, 1);
  assert.ok(pintados(quadros[0]) > 1500);
});

test('fora do início, o logo não gasta nada', () => {
  const { p, quadros } = filma(), n = () => quadros.length;
  p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); const antes = n(); p.quadros(200);
  assert.equal(n(), antes);
});

test('o título continua legível para leitor de tela', () => {
  const { w } = abre();
  assert.equal(w.document.querySelector('h1 [role=img]').getAttribute('aria-label'), 'Elementos');
});

test('a fonte embutida cobre todos os caracteres do jogo', () => {
  const faixa = HTML.match(/unicode-range:([^}]+)\}/)[1].split(',').map((f) => f.trim().slice(2).split('-').map((h) => parseInt(h, 16)));
  const cobre = (c) => faixa.some(([a, b = a]) => c >= a && c <= b), { w, jogo } = abre();
  const textos = [w.document.body.textContent.replace(/<script[\s\S]*/, ''), ...jogo.FERR.flatMap((f) => [f.n, f.d || ''])];
  w.document.querySelectorAll('script').forEach((s) => s.remove()); textos[0] = w.document.body.textContent;
  for (const c of jogo.CAPITULOS) { textos.push(c.nome); for (const f of c.fases) textos.push(f.nome, f.alvo, f.dica, f.licao, f.aviso || ''); }
  const fora = new Set([...textos.join('')].filter((c) => c > ' ' && !cobre(c.codePointAt(0))));
  assert.deepEqual([...fora], []);
});

test('a página não carrega nada de outro site, e a fonte vai com a licença dela', () => {
  const semDados = HTML.replace(/data:[a-z/+0-9-]+[;,][^"')]*/g, '');
  assert.doesNotMatch(semDados, /(src|href)=["']?https?:|url\(["']?https?:|@import/);
  assert.ok(existsSync(new URL('../licencas/ComicNeue-OFL.txt', import.meta.url)));
});
