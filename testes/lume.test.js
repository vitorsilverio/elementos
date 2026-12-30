// O Lume só pinta. Com uma placa de vídeo de mentira, o caminho dele roda inteiro, e a simulação tem que dar no mesmo, célula por célula.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';

const estado = ({ jogo }) => [jogo.mat, jogo.dat].map((v) => Buffer.from(v).toString('base64')).join() + jogo.np;
const cenas = {
  'modo livre': (o) => { const p = abre(o); p.jogo.vai('livre'); p.quadros(2); p.usa('Água'); p.traco([[40, 60], [120, 70]]); p.solta('Motor', 60, 120); return p; },
  'água': (o) => { const p = fase('agua', 'Rampa', o); p.t([[60, 90], [140, 66]]); return p; },
  'planta': (o) => fase('planta', 'Janela', o),
  'fogo': (o) => fase('fogo', 'Pavio', o),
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
