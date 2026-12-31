// O outro visual do jogo só muda a pintura. Quem procura como se chega nele: catalogo/surpresas.json conta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';

const LIGADO = { 'elementos:visual': { achado: true, cordel: true } };
const estado = ({ jogo }) => [jogo.mat, jogo.dat].map((v) => Buffer.from(v).toString('base64')).join() + jogo.np;
const guardou = (p) => JSON.parse(p.w.localStorage.getItem('elementos:visual'));
const cenas = {
  'água': (o) => { const p = fase('agua', 'Rampa', o); p.t([[60, 90], [140, 66]]); return p; },
  'planta': (o) => fase('planta', 'Janela', o),
  'fogo': (o) => fase('fogo', 'Pavio', o),
  'eletricidade': (o) => { const p = fase('eletricidade', 'Volta', o); p.t([[74, 60], [100, 90]]); return p; },
  'vento': (o) => fase('vento', 'Brisa', o),
  'luz': (o) => { const p = fase('luz', 'Vitral', o); p.usa('Espelho'); p.t([[30, 80], [50, 98]]); return p; },
  'modo livre': (o) => { const p = abre(o); p.jogo.vai('livre'); p.quadros(2); p.usa('Água'); p.traco([[40, 60], [120, 70]]); return p; },
};
for (const [nome, f] of Object.entries(cenas)) for (const lume of [true, false]) test(`nos dois visuais, o jogo é o mesmo: ${nome}, ${lume ? 'com' : 'sem'} placa de vídeo`, () => {
  const [a, b] = [{}, LIGADO].map((guardado) => { const p = f({ semente: 5, lume, guardado }); assert.equal(p.jogo.cordel, guardado === LIGADO); p.quadros(300); assert.deepEqual(p.erros, []); return estado(p); });
  assert.ok(a === b, 'as duas simulações se separaram');
});

test('acha-se nos créditos, troca nos dois sentidos, fica guardado, e só então Opções ganha o botão', () => {
  const p = abre({ lume: true }), d = p.w.document, $ = (id) => d.getElementById(id);
  p.jogo.vai('opcoes'); assert.ok($('trocavis').hidden); assert.ok(!p.jogo.cordel);
  p.jogo.vai('creditos'); assert.equal($('bloco').tagName, 'BUTTON'); assert.ok($('creditos').contains($('bloco')));
  p.botao('bloco'); p.quadros(5);
  assert.ok(p.jogo.cordel); assert.ok(d.body.hasAttribute('data-cordel')); assert.deepEqual(guardou(p), { achado: true, cordel: true });
  p.jogo.vai('opcoes'); assert.ok(!$('trocavis').hidden); const volta = $('trocavis').textContent;
  p.botao('trocavis'); p.quadros(5);
  assert.ok(!p.jogo.cordel); assert.ok(!d.body.hasAttribute('data-cordel')); assert.ok(!$('trocavis').hidden); assert.notEqual($('trocavis').textContent, volta);
  assert.deepEqual(guardou(p), { achado: true, cordel: false });
  p.jogo.vai('creditos'); p.botao('bloco'); p.botao('bloco'); assert.ok(!p.jogo.cordel); assert.deepEqual(p.erros, []);
  const q = abre({ lume: true, guardado: LIGADO }); assert.ok(q.jogo.cordel); q.jogo.vai('opcoes'); assert.ok(!q.w.document.getElementById('trocavis').hidden);
});

test('os nomes não entregam nada antes da hora, e o que foi salvo torto não quebra o jogo', () => {
  const p = abre(), d = p.w.document;
  for (const m of ['menu', 'capitulos', 'opcoes', 'creditos', 'bestiario']) { p.jogo.vai(m); assert.doesNotMatch([...d.querySelectorAll('button:not([hidden]),h1,h2,p')].map((e) => (e.getAttribute('aria-label') || '') + e.textContent).join(' '), /cordel|visual/i, m); }
  assert.equal(d.querySelector('.marca svg').getAttribute('aria-hidden'), 'true');
  for (const v of [null, 3, 'x', { cordel: true }, { achado: 1, cordel: 1 }]) { const q = abre({ guardado: { 'elementos:visual': v } }); assert.equal(q.jogo.cordel, false, JSON.stringify(v)); q.quadros(5); assert.deepEqual(q.erros, []); }
});

test('se a placa não aceitar o programa do outro visual, o jogo segue pintado e sem erro', () => {
  let ruim = false, tentou = 0;          // os outros programas entram ao abrir a página; este, só no primeiro quadro
  const p = abre({ lume: true, guardado: LIGADO, placa: { getProgramParameter: () => { tentou += ruim; return !ruim; } } });
  ruim = true; p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); p.quadros(60); assert.equal(tentou, 1); assert.deepEqual(p.erros, []); assert.equal(p.w.document.body.dataset.tela, 'fase'); assert.ok(p.w.document.body.hasAttribute('data-lume'));
});
