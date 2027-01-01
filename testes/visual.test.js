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

test('acha-se nos créditos com dois toques certos, fica guardado, e só então Opções ganha os dois botões', () => {
  const p = abre({ lume: true }), d = p.w.document, $ = (id) => d.getElementById(id), qual = () => ['vis-classico', 'vis-cartoon'].map((id) => $(id).getAttribute('aria-pressed')).join();
  p.jogo.vai('opcoes'); assert.ok($('visuais').hidden); assert.ok(!p.jogo.cordel);
  p.jogo.vai('creditos'); const todos = [...$('prateleira').querySelectorAll('button')]; assert.ok(todos.length >= 6);
  for (const b of todos.filter((b) => b.id !== 'obj-tinta')) { p.botao(b.id); p.quadros(3); assert.ok(!p.jogo.cordel, `${b.id} seco não troca`); assert.ok($('fala').textContent); }
  for (const b of todos.filter((b) => b.id !== 'obj-bloco')) { p.botao('obj-tinta'); p.botao(b.id); assert.ok(!p.jogo.cordel, `${b.id} com tinta não troca`); }
  p.botao('obj-lupa'); assert.equal(p.w.localStorage.getItem('elementos:visual'), null);
  p.botao('obj-tinta'); p.botao('obj-bloco'); p.quadros(5);
  assert.equal($('aviso').hidden, false); assert.match($('aviso').textContent, /liberou.*Cartoon.*Opções/); $('aviso').click();
  assert.ok(p.jogo.cordel); assert.ok(d.body.hasAttribute('data-cordel')); assert.deepEqual(guardou(p), { achado: true, cordel: true });
  p.jogo.vai('opcoes'); assert.ok(!$('visuais').hidden); assert.equal(qual(), 'false,true');
  p.botao('vis-classico'); p.quadros(5); assert.ok(!p.jogo.cordel); assert.ok(!d.body.hasAttribute('data-cordel')); assert.ok(!$('visuais').hidden); assert.equal(qual(), 'true,false');
  assert.deepEqual(guardou(p), { achado: true, cordel: false });
  p.botao('vis-classico'); assert.ok(!p.jogo.cordel); assert.equal($('aviso').hidden, true, 'o aviso é só na descoberta'); p.botao('vis-cartoon'); p.quadros(5); assert.ok(p.jogo.cordel); assert.deepEqual(p.erros, []);
  const q = abre({ lume: true, guardado: LIGADO }); assert.ok(q.jogo.cordel); q.jogo.vai('opcoes'); assert.ok(!q.w.document.getElementById('visuais').hidden);
});

test('a prateleira não entrega o objeto certo: todos têm nome, brilho parecido e reação própria, e param sozinhos', () => {
  const p = abre(), $ = (id) => p.w.document.getElementById(id); p.jogo.vai('creditos');
  const l = [...$('prateleira').querySelectorAll('button')], nomes = l.map((b) => b.getAttribute('aria-label')), falas = [];
  assert.equal(new Set(nomes).size, l.length); for (const n of nomes) assert.doesNotMatch(n, /visual|cartoon|cl[áa]ssico|segredo|surpresa|entalh|marca/i);
  for (const b of l) { assert.equal(b.getAttribute('aria-pressed'), null, 'só um deles teria estado'); p.botao(b.id); falas.push($('fala').textContent); p.quadros(200); }
  assert.equal(new Set(falas).size, l.length); assert.deepEqual(p.erros, []);
  const q = abre({ parado: true }); q.jogo.vai('creditos'); q.botao('obj-tinta'); q.botao('obj-bloco'); assert.ok(q.jogo.cordel); assert.deepEqual(q.erros, []);
});

test('os nomes que são só do código não aparecem para quem joga', () => {
  for (const guardado of [undefined, LIGADO]) {
    const p = abre({ lume: true, guardado }), d = p.w.document, l = [], ouve = () => l.push(d.getElementById('fala').textContent);
    const ve = () => { for (const e of d.querySelectorAll('body *:not(script):not(style)')) { for (const a of ['aria-label', 'title', 'alt', 'aria-description', 'placeholder']) l.push(e.getAttribute(a) || ''); for (const n of e.childNodes) if (n.nodeType === 3) l.push(n.data); } };
    for (const m of ['menu', 'capitulos', 'opcoes', 'creditos', 'bestiario', 'conquistas', 'livre']) { p.jogo.vai(m); ve(); ouve(); }
    for (const c of p.jogo.CAPITULOS) { p.jogo.vai('capitulo', c); ve(); for (const f of c.fases) l.push(f.nome, f.alvo, f.dica || ''); }
    p.jogo.vai('creditos'); for (const b of d.querySelectorAll('#prateleira button')) { b.click(); ouve(); }
    p.botao('obj-tinta'); p.botao('obj-bloco'); ouve(); p.jogo.vai('opcoes'); p.botao('vis-classico'); ouve(); p.botao('vis-cartoon'); ouve(); ve();
    p.jogo.vai('fase', p.jogo.acha('agua', 1)); p.jogo.lume.desiste(); p.quadros(3); l.push(p.jogo.lume.codigo); ve();
    assert.ok(l.join('').length > 3000); assert.deepEqual(l.filter((t) => /\b(lume|cordel)\b/i.test(t)), []);
    assert.doesNotMatch(d.title + d.head.innerHTML.replace(/<(style|script)[^]*?<\/\1>/g, ''), /\b(lume|cordel)\b/i);
  }
});

test('os nomes não entregam nada antes da hora, e o que foi salvo torto não quebra o jogo', () => {
  const p = abre(), d = p.w.document;
  for (const m of ['menu', 'capitulos', 'opcoes', 'creditos', 'bestiario', 'conquistas']) { p.jogo.vai(m); assert.doesNotMatch([...d.querySelectorAll('button:not([hidden]),h1,h2,p')].map((e) => (e.getAttribute('aria-label') || '') + e.textContent).join(' '), /cordel|visual/i, m); }
  assert.equal(d.querySelector('.marca svg').getAttribute('aria-hidden'), 'true');
  for (const v of [null, 3, 'x', { cordel: true }, { achado: 1, cordel: 1 }]) { const q = abre({ guardado: { 'elementos:visual': v } }); assert.equal(q.jogo.cordel, false, JSON.stringify(v)); q.quadros(5); assert.deepEqual(q.erros, []); }
});

test('se a placa não aceitar o programa do outro visual, o jogo segue pintado e sem erro', () => {
  let ruim = false, tentou = 0;          // os outros programas entram ao abrir a página; este, só no primeiro quadro
  const p = abre({ lume: true, guardado: LIGADO, placa: { getProgramParameter: () => { tentou += ruim; return !ruim; } } });
  ruim = true; p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); p.quadros(60); assert.equal(tentou, 1); assert.deepEqual(p.erros, []); assert.equal(p.w.document.body.dataset.tela, 'fase'); assert.ok(p.w.document.body.hasAttribute('data-lume'));
});
