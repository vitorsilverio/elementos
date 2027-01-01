// Revisão de tela: recomeçar sem susto, ler a dica com calma, ver a vitória e não depender só da cor nem do movimento.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const $ = (p, id) => p.w.document.getElementById(id);

test('recomeçar: no começo é na hora; depois de dez segundos pede um segundo toque, e desiste sozinho', async () => {
  const p = fase('agua', 1, { semente: 2 }); p.usa('Parede'); p.t([[60, 90], [70, 90]], 2); p.botao('limpar'); assert.equal(p.jogo.J.tocou, false, 'no começo, na hora');
  p.t([[60, 90], [70, 90]], 2); p.quadros(640); const t = p.jogo.J.t; assert.ok(t > 600);
  p.botao('limpar'); assert.ok(p.jogo.J.t >= t, 'a fase continua'); assert.match($(p, 'limpar').textContent, /Certeza/); assert.match($(p, 'dica').textContent, /Toque de novo/);
  p.botao('limpar'); assert.equal(p.jogo.J.t, 0, 'o segundo toque recomeça'); assert.match($(p, 'limpar').textContent, /Recomeçar/);
  p.t([[60, 90], [70, 90]], 2); p.quadros(640); p.botao('limpar'); p.jogo.vai('menu'); p.jogo.vai('fase', p.jogo.acha('agua', 2) || p.jogo.CAPITULOS[0].fases[1]); assert.match($(p, 'limpar').textContent, /Recomeçar/, 'trocar de tela desfaz a pergunta'); assert.deepEqual(p.erros, []);
});

test('com a dica aberta a cena espera; um toque nela, ou na própria Dica, continua', () => {
  const p = fase('agua', 1, { semente: 2 }); p.usa('Parede'); p.t([[60, 90], [70, 90]], 2); p.quadros(30);
  p.botao('ajuda'); const t = p.jogo.J.t; assert.match($(p, 'dica').textContent, /parada/); p.quadros(300); assert.equal(p.jogo.J.t, t, 'parou'); assert.equal($(p, 'dica').className, '', 'e a dica fica');
  p.segura(60, 90, 2); assert.ok(p.jogo.J.t > t, 'o toque continua'); assert.equal($(p, 'dica').className, 'some');
  p.botao('ajuda'); p.botao('ajuda'); const u = p.jogo.J.t; p.quadros(30); assert.ok(p.jogo.J.t > u); assert.deepEqual(p.erros, []);
});

test('o aviso do começo da fase fica doze segundos, e só o dedo que chega nele o apaga antes', () => {
  const lugares = { dica: [20, 10, 280, 50] }, abreFase = (cap, n) => {
    const p = abre({ semente: 2, lugares }), ms = [], st = p.w.setTimeout.bind(p.w); p.w.setTimeout = (f, t) => { ms.push([f, t]); return st(() => {}, 0); };
    p.jogo.vai('fase', p.jogo.acha(cap, n)); p.quadros(3); return [p, ms]; };
  let [p, ms] = abreFase('agua', 'Dois furos'); const d = $(p, 'dica'); assert.match(d.textContent, /pedra fria.*arrastar/);
  p.solta('Pedra fria', 62, p.jogo.H - 50); assert.ok(p.jogo.J.tocou); assert.equal(d.className, '', 'o primeiro toque não apaga'); assert.match(d.textContent, /arrastar/, 'nem troca o texto');
  const [fecha] = ms.find(([, t]) => t === 12000); fecha(); assert.equal(d.className, 'some');
  [p] = abreFase('agua', 'Dois furos'); p.ev('pointerdown', 62, p.jogo.H - 50); p.ev('pointermove', 62, 5); assert.equal($(p, 'dica').className, 'some', 'o dedo passou por cima dele');
  [p] = abreFase('agua', 'Dois furos'); p.botao('ajuda'); p.solta('Pedra fria', 62, p.jogo.H - 50); assert.equal($(p, 'dica').className, 'some', 'a dica do botão fecha no toque, como antes');
  [p, ms] = abreFase('fogo', 'Ampulheta'); assert.ok(!ms.some(([, t]) => t === 12000)); p.ev('pointerdown', 5, p.jogo.H - 60); assert.equal($(p, 'dica').className, 'some', 'quem pede para tocar sai no toque');
});

test('a pedra fria de Dois furos entra com um toque e muda de lugar arrastada', () => {
  const p = fase('agua', 'Dois furos', { semente: 2 }), onde = () => p.jogo.comps.filter(Boolean).map((c) => c.x); p.solta('Pedra fria', 62, p.jogo.H - 60); assert.equal(onde().length, 1); const x = onde()[0];
  p.traco([[62, p.jogo.H - 60], [100, p.jogo.H - 60]]); assert.equal(onde().length, 1); assert.ok(onde()[0] > x + 25); assert.deepEqual(p.erros, []);
});

test('o cartão do fim fica na metade em que a fase não foi vencida', () => {
  for (const [cap, n] of [['agua', 'Canal'], ['lava', 'Represa'], ['metal', null], ['forca', 'Moinho'], ['vento', null]]) {
    const p = fase(cap, n || 1, { semente: 2 }), nome = n || p.jogo.J.def.nome; assert.equal(SOLUCOES[cap][nome](p), 'ganhou', nome); p.quadros(140);
    const [, h] = p.jogo.ondeFoi(); assert.equal($(p, 'fim').className, h < p.jogo.H / 2 ? 'alto' : '', `${cap} ${nome}, a ${h} de ${p.jogo.H}`); assert.equal($(p, 'fim').hidden, false);
  }
});

test('a meta alcançada muda de forma, e não só de cor', () => {
  const verdes = (p) => { const { buf } = p.jogo; let n = 0; for (const v of buf) { const r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; if (g > 225 && r < 160 && b < 200 && b > 140) n++; } return n; };
  const p = fase('agua', 'Canal', { semente: 2 }); p.quadros(2); assert.equal(verdes(p), 0); const larg = p.jogo.J.tanque[2] - p.jogo.J.tanque[0];
  assert.equal(SOLUCOES.agua.Canal(p), 'ganhou'); p.quadros(2); assert.ok(verdes(p) > larg * 2.5, `só ${verdes(p)} pontos em ${larg} de linha`);
});

test('Menos movimento, em Opções: guarda a escolha e vale como o ajuste do aparelho', () => {
  const p = abre(); p.jogo.vai('opcoes'); const b = $(p, 'menosmov'); assert.equal(b.hidden, false); assert.equal(b.getAttribute('aria-pressed'), 'false');
  b.click(); assert.equal(p.w.localStorage.getItem('elementos:calma'), 'true');
  const q = abre({ guardado: { 'elementos:calma': true } }); assert.equal($(q, 'menosmov').getAttribute('aria-pressed'), 'true'); assert.ok(q.w.document.body.hasAttribute('data-calma'));
  $(q, 'menosmov').click(); assert.equal(q.w.localStorage.getItem('elementos:calma'), 'false');
  assert.equal($(abre({ parado: true }), 'menosmov').hidden, true, 'o aparelho já pede menos movimento');
});

test('no Cartoon, fase por fazer não parece feita: só a resolvida tem a moldura dourada e o visto', () => {
  const p = abre({ guardado: { 'elementos:visual': { achado: true, cordel: true }, 'elementos:agua': { Rampa: { tempo: 9, material: 20 } } } }); p.jogo.vai('capitulo', p.jogo.CAPITULOS.find((c) => c.id === 'agua'));
  const [feita, outra] = [...$(p, 'fases').children], cor = (b) => p.w.getComputedStyle(b).getPropertyValue('border-color') || p.w.getComputedStyle(b).borderTopColor;
  assert.equal(feita.className, 'ok'); assert.equal(outra.className, ''); assert.notEqual(cor(feita), cor(outra), cor(outra));
  const css = [...p.w.document.querySelectorAll('style')].map((e) => e.textContent).join(''); assert.match(css, /#fases button\.ok small::before\{content:"✓ "\}/);
});
