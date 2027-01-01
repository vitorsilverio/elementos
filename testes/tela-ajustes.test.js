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
  p.segura(60, 90, 2); assert.ok(p.jogo.J.t > t, 'o toque continua'); assert.doesNotMatch($(p, 'dica').textContent, /parada/, 'a dica saiu; só a novidade do bestiário pode vir no lugar');
  p.botao('ajuda'); p.botao('ajuda'); const u = p.jogo.J.t; p.quadros(30); assert.ok(p.jogo.J.t > u); assert.deepEqual(p.erros, []);
});

// A caixa de recados ocupa o alto da cena, e o relógio dela é chamado à mão.
const comRecado = (cap, n) => {
  const p = abre({ semente: 2, lugares: { dica: [20, 10, 280, 50] } }), ms = [], st = p.w.setTimeout.bind(p.w); p.w.setTimeout = (f, t) => { ms.push([f, t]); return st(() => {}, 0); };
  p.jogo.vai(cap === 'livre' ? cap : 'fase', cap === 'livre' ? undefined : p.jogo.acha(cap, n)); p.quadros(3);
  p.d = $(p, 'dica'); p.passa = (t) => ms.findLast(([, q]) => q === t)[0](); p.tem = (t) => ms.some(([, q]) => q === t); p.vejo = () => (p.d.className === '' ? p.d.textContent : ''); return p; };

test('o aviso do começo da fase fica doze segundos, e só o dedo que chega nele o apaga antes', () => {
  let p = comRecado('agua', 'Dois furos'); const baixo = p.jogo.H - 50; assert.match(p.vejo(), /pedra fria.*arrastar/);
  p.solta('Pedra fria', 62, baixo); assert.ok(p.jogo.J.tocou); assert.match(p.vejo(), /arrastar/, 'o primeiro toque não apaga nem troca');
  p.passa(12000); assert.match(p.vejo(), /^Novo no bestiário/, 'a novidade esperou a vez'); p.ev('pointerdown', 62, baixo); p.ev('pointerup', 62, baixo); assert.match(p.vejo(), /^Novo/, 'desenhar longe não a apaga'); p.passa(3200); assert.equal(p.vejo(), '');
  p = comRecado('agua', 'Dois furos'); p.ev('pointerdown', 62, baixo); p.ev('pointermove', 62, 5); assert.equal(p.vejo(), '', 'o dedo passou por cima dele'); p.ev('pointerup', 62, 5); assert.match(p.vejo(), /^Novo/, 'a novidade só vem quando o dedo sai');
  p.ev('pointerdown', 62, 5); assert.equal(p.vejo(), ''); p.ev('pointerup', 62, 5); assert.equal(p.vejo(), '', 'e não insiste');
  p = comRecado('agua', 'Dois furos'); p.botao('ajuda'); p.ev('pointerdown', 62, baixo); assert.doesNotMatch(p.vejo(), /parada/, 'a dica do botão fecha no toque, como antes');
  p = comRecado('fogo', 'Ampulheta'); assert.ok(!p.tem(12000)); p.ev('pointerdown', 5, baixo); assert.doesNotMatch(p.vejo(), /quando você tocar/, 'quem pede para tocar sai no toque');
  p = comRecado('agua', 'Dois furos'); p.solta('Pedra fria', 62, baixo); p.jogo.vai('menu'); p.jogo.vai('fase', p.jogo.acha('agua', 'Nuvem')); assert.equal(p.vejo(), '', 'a novidade não atravessa de uma fase para outra');
});

test('a descoberta aparece na hora, e o aviso da fase volta depois dela', () => {
  const p = comRecado('agua', 'Dois furos'), baixo = p.jogo.H - 44; p.solta('Pedra fria', 62, baixo); for (let k = 0; k < 900 && !/descobriu/.test(p.vejo()); k++) p.quadros(1); assert.match(p.vejo(), /^Você descobriu/);
  p.passa(3400); assert.match(p.vejo(), /arrastar/); p.passa(6000); assert.match(p.vejo(), /^Novo no bestiário/); p.passa(3200); assert.equal(p.vejo(), ''); assert.deepEqual(p.erros, []);
});

test('no modo livre, o recado de limite aparece no toque que passou da conta, e o toque seguinte o apaga', () => {
  const p = comRecado('livre'); p.jogo.limpa(); p.usa('Sino'); const t = p.jogo.livre.OBJ.sino.teto; for (let k = 0; k <= t; k++) { p.ev('pointerdown', 20 + k * 30, 120); p.quadros(2); if (k < t) p.ev('pointerup', 20 + k * 30, 120); }
  assert.match(p.vejo(), /máximo/); p.ev('pointerup', 20 + t * 30, 120); assert.match(p.vejo(), /máximo/, 'levantar o dedo não apaga'); p.usa('Parede'); p.ev('pointerdown', 20, 60); assert.equal(p.vejo(), '');
});

test('motor, lupa e pilha estreiam dizendo que dá para arrastar, e dá', () => {
  for (const [n, nome, x, h, a, b] of [['Motor', 'Motor', 88, 58, 75, 70], ['Sol', 'Lupa', 104, 80, 84, 110], ['Dobro', 'Pilha', 84, 54, 84, 34]]) {
    const q = abre({ semente: 2 }), f = q.jogo.CAPITULOS.flatMap((c) => c.fases).find((f) => f.nome === n), Y = (h) => q.jogo.H - h; q.jogo.vai('fase', f); q.quadros(2); assert.match($(q, 'dica').textContent, RegExp(`${nome}.*arrastar|arrastar.*${nome}`, 'i'));
    const onde = () => q.jogo.comps.filter((c) => c && !c.fixo).map((c) => [c.x, c.y]); q.ev('pointerdown', x, Y(h)); q.ev('pointerup', x, Y(h)); assert.equal(onde().length, 1, `${n}: o toque põe`); const antes = onde();
    q.traco([[x, Y(h)], [a, Y(b)]]); assert.equal(onde().length, 1); assert.ok(Math.hypot(antes[0][0] - onde()[0][0], antes[0][1] - onde()[0][1]) > 8, `${n}: e o arrasto leva`); assert.deepEqual(q.erros, []);
  }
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
