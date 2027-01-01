// Conquistas: os segredos achados, os capítulos completos e todas as fases.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { abre as abreCru, fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const ID = 'elementos:conquistas';
const com = (p) => { p.$ = (id) => p.w.document.getElementById(id); p.salvo = () => JSON.parse(p.w.localStorage.getItem(ID) || '{}'); p.s = p.jogo.surpresas; p.tela = () => { p.jogo.vai('conquistas'); return p.$('ganhos').textContent; }; return p; };
const abre = (o) => com(abreCru(o));
const vence = (p, c, menos = 0) => { for (const f of c.fases.slice(0, c.fases.length - menos)) p.jogo.placar.grava(f, { tempo: 5, material: 5 }); };
const cheio = (caps) => Object.fromEntries(caps.map((c) => ['elementos:' + c.id, Object.fromEntries(c.fases.map((f) => [f.nome, { tempo: 5, material: 5 }]))]));

test('as comuns têm nome desde o começo; o segredo é uma interrogação com um enigma, sem o nome', () => {
  const p = abre(); p.$('abreconq').click(); assert.equal(p.w.document.body.dataset.tela, 'conquistas'); assert.equal(p.w.document.activeElement.id, 'conqt');
  const t = p.$('ganhos').textContent; for (const n of ['Todas as fases', 'Bestiário completo', 'Mão leve', 'Todos os segredos', 'Criador']) assert.ok(t.includes(n), n); assert.doesNotMatch(t, /sem dica/i); for (const c of p.jogo.CAPITULOS) assert.ok(t.includes(c.nome), c.nome);
  const l = [...p.$('ganhos').querySelectorAll('.falta')], n = p.s.segredos().length; assert.equal(l.length, n); assert.ok(n >= 8);
  const enigmas = l.map((e) => e.textContent); assert.equal(new Set(enigmas).size, n, 'cada segredo tem o seu enigma'); for (const e of enigmas) { assert.ok(e.length > 40 && e.length < 125, e); assert.match(e, /\.$/); }
  for (const [, nome] of p.s.SEGREDOS) assert.ok(!p.$('conquistas').innerHTML.includes(nome), nome);
  assert.match(p.$('conqp').textContent, new RegExp(`^Você tem 0 de ${n + p.jogo.CAPITULOS.length + 5}\\.$`)); p.$('voltar').click(); assert.equal(p.w.document.body.dataset.tela, 'menu'); assert.deepEqual(p.erros, []);
});

test('segredo achado mostra o nome, onde estava e o enigma que levava até ele', () => {
  const p = abre(); p.tela(); const antes = [...p.$('ganhos').querySelectorAll('.falta p')].map((e) => e.textContent), seg = [...p.s.segredos()];
  const q = abre({ guardado: { 'elementos:conquistas': { s: seg.map((s) => s[0]), c: [] }, 'elementos:visual': { achado: true, cordel: false } } }); q.tela(); const l = [...q.$('ganhos').querySelectorAll('.achado')]; assert.equal(l.length, seg.length); assert.equal(q.$('ganhos').querySelectorAll('.falta').length, 0);
  assert.deepEqual(l.map((e) => e.querySelector('q').textContent).sort(), antes.sort()); l.forEach((e) => { const s = seg.find((s) => s[1] === e.querySelector('b').textContent); assert.ok(s); assert.ok(e.querySelector('small').textContent); }); assert.deepEqual(q.erros, []);
});

test('toda surpresa dos menus que está no catálogo tem a sua conquista, e nenhuma sobra', () => {
  const p = abre(), l = JSON.parse(readFileSync(new URL('../catalogo/surpresas.json', import.meta.url))).filter((o) => o.id && !o.id.startsWith('surpresa-')).map((o) => o.id);
  assert.deepEqual([...p.s.segredos()].map((s) => s[0]).sort(), l.sort());
});

test('o progresso de antes já conta, e a última que faltava avisa no cartão', () => {
  const caps = abre().jogo.CAPITULOS, p = abre({ guardado: cheio([caps[0]]) });
  assert.deepEqual(p.salvo().c, [caps[0].id, 'leve']); p.tela(); const li = p.$('q-' + caps[0].id); assert.ok(li.classList.contains('tem')); assert.match(li.textContent, /Completo/); assert.ok(li.querySelector('.ic'));
  assert.ok(!p.$('q-' + caps[1].id).classList.contains('tem'));
  const q = com(fase('agua', 'Rampa')); for (const f of caps[0].fases) if (f.nome !== 'Rampa') q.jogo.placar.grava(f, { tempo: 5, material: 5 });
  assert.equal(SOLUCOES.agua.Rampa(q), 'ganhou'); q.quadros(150); assert.equal(q.$('fimt').textContent, 'Capítulo Água completo!'); assert.match(q.$('fimr').textContent, /Novas? conquistas?: Capítulo Água/); assert.ok(q.salvo().c.includes('agua'));
  q.jogo.vai('fase', q.jogo.acha('agua', 'Rampa')); q.quadros(24); SOLUCOES.agua.Rampa(q); q.quadros(150); assert.doesNotMatch(q.$('fimr').textContent, /conquista/); assert.deepEqual(q.erros, []);
});

test('todas as fases diz o mesmo que os parabéns, e quando chegam fases novas a conquista fica', () => {
  const caps = abre().jogo.CAPITULOS, tudo = cheio(caps), p = abre({ guardado: tudo }); p.tela(); const t = p.$('ganhos').querySelector('.larga'); assert.ok(t.classList.contains('tem'));
  p.jogo.vai('capitulos'); const recado = p.$('tudo').textContent; assert.ok(recado); p.tela(); assert.ok(p.$('ganhos').querySelector('.larga').textContent.includes(recado));
  const ganhas = p.salvo(); assert.ok(ganhas.c.includes('tudo'));
  delete tudo['elementos:agua'].Rampa;    // como se a Rampa tivesse chegado depois
  const q = abre({ guardado: { ...tudo, [ID]: ganhas } }); q.tela(); const l = q.$('ganhos').querySelector('.larga'); assert.ok(l.classList.contains('tem')); assert.match(l.textContent, /chegaram fases novas. Falta 1\./);
  assert.match(q.$('q-agua').textContent, /Falta 1 fase nova/); assert.ok(q.$('q-agua').classList.contains('tem')); q.jogo.vai('capitulos'); assert.equal(q.$('tudo').hidden, true); assert.deepEqual(q.erros, []);
});

test('o segredo achado ganha nome, fica guardado e avisa uma vez só', async () => {
  const p = abre({ lugares: { janela: [320, 551], logo: [5, 6, 310, 70.5], jogar: [16, 242, 216, 77] } }); p.quadros(5); assert.ok(p.s.soltaLogo()); assert.deepEqual(p.salvo().s, ['logo-solto']); p.jogo.vai('opcoes');
  p.tela(); assert.match(p.$('ganhos').textContent, /O logo se solta/); assert.equal(p.$('ganhos').querySelectorAll('.falta').length, p.s.segredos().length - 1);
  const q = abre({ guardado: { [ID]: { s: ['logo-solto', 'imagem-agua'], c: [] }, 'elementos:visual': { achado: true } } }); assert.match(q.tela(), /Visual Cartoon.*O logo se solta.*A baleia/s); q.jogo.vai('menu'); q.quadros(3); q.s.soltaLogo(); assert.equal(q.salvo().s.length, 2);
  assert.deepEqual([...p.erros, ...q.erros], []);
});

test('cada segredo tem um retrato próprio, nos dois visuais, e o que foi salvo torto não quebra a tela', () => {
  for (const cordel of [false, true]) {
    const p = abre({ guardado: { 'elementos:visual': { achado: true, cordel } } }); p.s.ganhas.s.push(...p.s.segredos().map((s) => s[0]));
    p.tela(); assert.equal(p.$('ganhos').querySelectorAll('.falta').length, 0); p.quadros(40); assert.deepEqual(p.erros, []);
  }
  for (const v of [null, 3, 'x', [], { s: 'a', c: 4 }, { s: [1, null], c: [{}] }]) { const p = abre({ guardado: { [ID]: v } }); assert.match(p.tela(), /Todas as fases/); assert.deepEqual(p.erros, []); }
  const p = abre(); p.w.history.replaceState({ nivel: 1, m: 'conquistas' }, ''); p.w.dispatchEvent(new p.w.PopStateEvent('popstate', { state: { nivel: 1, m: 'conquistas' } })); assert.equal(p.w.document.body.dataset.tela, 'conquistas');
});

test('o que se esconde nas imagens dos capítulos vira conquista quando aparece, e só aí', () => {
  const p = abre(); Object.defineProperty(p.w.document, 'hidden', { value: false });
  for (const c of p.jogo.CAPITULOS) {
    const id = 'imagem-' + c.id, tem = p.s.segredos().some((s) => s[0] === id); p.w.dispatchEvent(new p.w.Event('pointerdown')); p.jogo.vai('capitulo', c); p.quadros(10); p.s.cutuca(3, 3); assert.ok(!p.s.ganhas.s.includes(id), id);
    for (let k = 0; k < 60 && !p.s.ganhas.s.includes(id); k++) { p.s.cutuca(); p.quadros(25); if (!tem && k > 12) break; } assert.equal(p.s.ganhas.s.includes(id), tem, id);
  }
  assert.deepEqual(p.erros, []);
});

test('Mão leve: o recorde guardado com metade do material já conta, e com mais não conta', () => {
  const com_ = (material) => abre({ guardado: { 'elementos:agua': { Rampa: { tempo: 5, material: 80 }, Canal: { tempo: 5, material } } } });
  const p = com_(50); p.tela(); assert.ok(p.$('q-leve').classList.contains('tem')); assert.match(p.$('q-leve').textContent, /Canal, com 50%/);
  const q = com_(51); q.tela(); assert.ok(!q.$('q-leve').classList.contains('tem')); assert.match(q.$('q-leve').textContent, /metade do material/); assert.deepEqual([...p.erros, ...q.erros], []);
});

test('Bestiário completo e Todos os segredos: contam o que já está guardado, dizem quantos faltam e ficam ganhas', () => {
  const p = abre(); p.tela(); const n = p.s.segredos().length; assert.match(p.$('q-segredos').textContent, new RegExp(`0 de ${n} achados`)); assert.match(p.$('q-bestiario').textContent, /\d+ de \d+ conhecidos/);
  const { e, r } = p.jogo.BESTIARIO, livro = { e: e.map((o) => o.id), r: r.map((o) => o.id) }, s = [...p.s.segredos()].map((k) => k[0]);
  const q = abre({ guardado: { 'elementos:bestiario': livro, [ID]: { s, c: [] }, 'elementos:visual': { achado: true } } }); assert.deepEqual(q.salvo().c, ['bestiario', 'segredos']); q.tela(); for (const id of ['bestiario', 'segredos']) assert.ok(q.$('q-' + id).classList.contains('tem'), id);
  const v = abre({ guardado: { [ID]: { s: s.slice(2), c: ['segredos'] } } }); v.tela(); assert.ok(v.$('q-segredos').classList.contains('tem')); assert.match(v.$('q-segredos').textContent, /Faltam 2 que chegaram depois/);   // como se dois tivessem chegado depois
  assert.deepEqual([...p.erros, ...q.erros, ...v.erros], []);
});

test('quem vence todas as fases conhece todo elemento, e pode completar o Bestiário', () => {
  const p = abre({ guardado: cheio(abre().jogo.CAPITULOS) }); p.jogo.vai('bestiario'); assert.deepEqual([...p.w.document.querySelectorAll('#fichas .falta')].map((b) => b.textContent), []);
  assert.deepEqual([...p.jogo.BESTIARIO.e].filter((e) => !e.em.length).map((e) => e.nome), [], 'elemento que nenhuma fase apresenta'); p.tela(); assert.ok(p.salvo().c.includes('bestiario'));
});

test('Criador: só uma criação da própria pessoa conta, e uma vez', () => {
  const p = abre(); p.jogo.vai('livre'); p.quadros(5); p.jogo.livre.compartilha(); assert.ok(!(p.salvo().c || []).includes('criador'), 'a cena de abertura não é dela'); p.w.document.querySelector('#envio .fecha').click();
  p.botao('limpar'); p.jogo.livre.poeObj({ t: 'sino', x: 60, y: 80 }); p.jogo.livre.compartilha(); assert.ok(!(p.salvo().c || []).includes('criador')); p.w.document.querySelector('#envio .fecha').click();
  p.traco([[40, 100], [90, 100]]); p.quadros(3); p.jogo.livre.compartilha(); assert.ok(p.salvo().c.includes('criador')); assert.match(p.$('aviso').textContent, /Criador/);
  p.tela(); assert.ok(p.$('q-criador').classList.contains('tem')); assert.deepEqual(p.erros, []);
});
