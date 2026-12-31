// O Lume só pinta. Com uma placa de vídeo de mentira, o caminho dele roda inteiro, e a simulação tem que dar no mesmo, célula por célula.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';
import { bloco, despeja, entalha } from './solucoes.js';

const estado = ({ jogo }) => [jogo.mat, jogo.dat].map((v) => Buffer.from(v).toString('base64')).join() + jogo.np;
const cenas = {
  'modo livre': (o) => { const p = abre(o); p.jogo.vai('livre'); p.quadros(2); p.usa('Água'); p.traco([[40, 60], [120, 70]]); p.solta('Motor', 60, 120); return p; },
  'água': (o) => { const p = fase('agua', 'Rampa', o); p.t([[60, 90], [140, 66]]); return p; },
  'planta': (o) => fase('planta', 'Janela', o),
  'fogo': (o) => fase('fogo', 'Pavio', o),
  'luz': (o) => { const p = fase('luz', 'Vitral', o); p.usa('Espelho'); p.t([[30, 80], [50, 98]]); return p; },
  'metal': (o) => { const p = fase('metal', 'Contrapeso', o); entalha(p, bloco(32, 112, 76, 134)); despeja(p, 54, 130); return p; },
  'vento': (o) => { const a = fase('vento', 'Brisa', o); return a; },
  'eletricidade': (o) => { const p = fase('eletricidade', 'Volta', o); p.t([[74, 60], [100, 90]]); return p; },
};
for (const [nome, f] of Object.entries(cenas)) test(`com e sem o Lume, o jogo é o mesmo: ${nome}`, () => {
  const [a, b] = [false, true].map((lume) => { const p = f({ semente: 5, lume }); p.quadros(400); assert.equal(p.w.document.body.hasAttribute('data-lume'), lume); assert.deepEqual(p.erros, []); return estado(p); });
  assert.ok(a === b, 'as duas simulações se separaram');
});

test('aparelho lento: o Lume baixa os pontos e, se não bastar, passa para a pintura simples', () => {
  const p = abre({ lume: true }), { jogo, w } = p, escalas = [];
  Object.defineProperty(w.document, 'hidden', { value: false });
  for (let k = 0; k < 400 && w.document.body.hasAttribute('data-lume'); k++) { p.quadros(1, 45); if (escalas.at(-1) !== jogo.lume.escala) escalas.push(jogo.lume.escala); }
  assert.deepEqual(escalas, [1.5, 1, 0.75]);
  assert.ok(!w.document.body.hasAttribute('data-lume'));
  p.quadros(30); assert.deepEqual(p.erros, []);
});

test('o pé das telas de menu reage ao toque e não vira botão', () => {
  const p = abre({ lume: true }), { jogo } = p;
  for (const m of ['menu', 'capitulos', 'bestiario', 'opcoes', 'creditos']) {
    jogo.vai(m); p.quadros(60);
    for (let x = 8; x < 176; x += 12) for (const h of [8, 16, 26]) p.ev('pointerdown', x, jogo.H - 1 - h);
    p.quadros(60); assert.equal(p.w.document.body.dataset.tela, m); assert.deepEqual(p.erros, [], m);
  }
});

// Defeito que apareceu num celular: com o Lume, as fases não abriam. A pintura pode falhar como for; a fase abre, na pintura simples e com um código na tela.
const defeitos = {
  'E: o desenho dá erro': { drawArrays() { throw Error('placa'); } },
  'C: o quadro sai vazio': { readPixels: (x, y, l, a, f, t, d) => d.fill(0) },
  'C: só aparece a caverna, sem a cena': { readPixels: (x, y, l, a, f, t, d) => d.set([40 + x % 30, 30 + y % 20, 60, 255]) },
  'G: a placa acusa erro': { getError: () => 1282 },
  'P: a placa se perde': { isContextLost: () => true },
  'S: o programa não compila': { getShaderParameter: () => false, getShaderInfoLog: () => 'não' },
};
for (const [nome, ruim] of Object.entries(defeitos)) for (const quando of ['no menu', 'ao entrar na fase']) {
  if (quando !== 'no menu' && nome[0] === 'S') continue;
  test(`${nome}, ${quando}: a fase abre`, () => {
    const placa = quando === 'no menu' ? ruim : {}, p = abre({ lume: true, placa }), { jogo, w } = p, d = w.document;
    p.quadros(30); d.getElementById('vercap').click(); p.quadros(30); d.querySelector('#cartoes button').click(); p.quadros(30);
    if (quando !== 'no menu') { assert.ok(jogo.lume.vale); Object.assign(placa, ruim); }
    d.querySelector('#fases button').click(); p.quadros(30);
    assert.equal(d.body.dataset.tela, 'fase'); assert.ok(!d.body.hasAttribute('data-lume')); assert.match(jogo.lume.codigo, RegExp(`^Visual ${nome[0]}`));
    assert.equal(d.getElementById('codigo').hidden, false); assert.equal(d.getElementById('codigo').textContent, jogo.lume.codigo);
    const antes = p.simples, tk = jogo.tk; p.quadros(20); assert.ok(p.simples >= antes + 19, 'a cena parou de ser pintada'); assert.ok(jogo.tk >= tk + 19, 'a fase parou');
    const z = jogo.J.def.zona, Y = (h) => jogo.H - 1 - h, pedras = p.conta(1); p.traco([[z[0] + 5, Y(z[1] + 9)], [z[2] - 5, Y(z[1] + 9)]]); assert.ok(p.conta(1) > pedras, 'o dedo não desenha'); assert.deepEqual(p.erros, []);
  });
}
test('quadros de meio segundo: em poucos segundos o jogo desiste do Lume', () => {
  const p = abre({ lume: true }); Object.defineProperty(p.w.document, 'hidden', { value: false });
  p.jogo.vai('fase', p.jogo.acha('agua', 1)); p.quadros(10, 500);
  assert.match(p.jogo.lume.codigo, /^Visual L/); assert.ok(!p.w.document.body.hasAttribute('data-lume'));
});
// quanto cada quadro demora conforme os pontos pintados: [ms com 1,5, com 1, com 0,75], e o que tem de sobrar
for (const [nome, ms, escala, fica] of [
  ['60 por segundo', [16.7, 16.7, 16.7], 1.5, true],
  ['travado em 30 pela economia de bateria', [33.3, 33.3, 33.3], 1.5, true],
  ['a placa alivia com menos pontos', [35, 28, 22], .75, true],
  ['lento de qualquer jeito', [60, 55, 50], .75, false],
]) test(`fluidez, ${nome}: ${fica ? 'o Lume fica' : 'vale a pintura simples'}`, () => {
  const p = abre({ lume: true }), L = p.jogo.lume; Object.defineProperty(p.w.document, 'hidden', { value: false });
  for (let i = 0; i < 90 * 12 && L.vale; i++) L.mede(ms[L.escala > 1.2 ? 0 : L.escala > .8 ? 1 : 2]);
  assert.equal(!!L.vale, fica, L.codigo); assert.equal(L.escala, escala);
});
test('o canto da Luz no menu: o toque vira o espelho, e o facho sai da flor', () => {
  const p = abre({ lume: true }), { jogo } = p; jogo.vai('capitulo', jogo.CAPITULOS.find((c) => c.id === 'luz')); p.quadros(200);
  const [o] = jogo.luz.corolas, e = jogo.luz.espelhos[0]; assert.ok(o.lit && o.a > .9);
  p.ev('pointerdown', (e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2); p.ev('pointerup', 0, 0); p.quadros(200);
  assert.ok(!jogo.luz.corolas[0].lit); assert.deepEqual(p.erros, []);
});
