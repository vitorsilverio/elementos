// O jogo em inglês: todo texto que a pessoa vê tem a sua linha em INGLES, e trocar de idioma não mexe em mais nada.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { abre as abreCru, fase } from './pagina.js';
import { CENAS } from './criar.js';
import { SOLUCOES } from './solucoes.js';

const HTML = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const com = (p) => Object.assign(p, { $: (id) => p.w.document.getElementById(id), falta: () => [...p.w.eval('Tr.falta')], ingles: p.w.eval('INGLES') });
const abre = (o) => com(abreCru({ idiomas: ['en-US'], ...o })), ID = 'elementos:idioma';
const qual = (p) => p.w.document.documentElement.lang;
// palavra que só existe em português. Nome de pessoa, de música e de aplicativo de banco fica como é
const PT = /[ãõ]|ç[aãoõu]|\b(não|você|uma|para|fases?|água|fogo|toque|está|estão|jogo|criação|voltar|fechar|sem|dos|das|nos|nas|pela|pelo|pedra|areia|terra)\b/i, FICA = /Pix Copia e Cola|“[^”]+”|Português|Vítor Silvério Rodrigues/g;
const MUSICAS = new Set(['Manhã', 'Vulcão', 'Na ponta dos pés', 'Pulo do gato', 'Grande plano', 'Grande final', 'Vítor Silvério Rodrigues']);
const visto = (p) => { const l = [], w = p.w.document.createTreeWalker(p.w.document.body, 4); for (let n; (n = w.nextNode());) if (n.data.trim() && !n.parentElement.closest('script,style')) l.push(n.data.trim()); for (const e of p.w.document.querySelectorAll('[aria-label],[placeholder],[title],[alt]')) for (const a of ['aria-label', 'placeholder', 'title', 'alt']) if (e.getAttribute(a)) l.push(e.getAttribute(a)); return l; };
const confere = (p, onde) => { for (const x of visto(p)) assert.doesNotMatch(x.replace(FICA, ''), PT, onde); assert.deepEqual(p.falta(), [], `${onde}: falta a linha em INGLES`); assert.deepEqual(p.erros, [], onde); };

test('português para quem tem português na lista do aparelho; inglês para todo o resto; e a escolha vale mais', () => {
  for (const [idiomas, e] of [[['pt-BR'], 'pt-BR'], [['pt-PT', 'en'], 'pt-BR'], [['pt'], 'pt-BR'], [['en-US', 'pt-BR'], 'en'], [['es-AR'], 'en'], [['ja'], 'en'], [['fr', 'pt-BR'], 'pt-BR'], [[], 'en']]) assert.equal(qual(abre({ idiomas })), e, String(idiomas));
  assert.equal(qual(abre({ idiomas: ['pt-BR'], guardado: { [ID]: 'en' } })), 'en'); assert.equal(qual(abre({ guardado: { [ID]: 'pt' } })), 'pt-BR'); assert.equal(qual(abre({ guardado: { [ID]: 'xx' } })), 'en');
});

test('cada linha de INGLES tem os mesmos espaços para valores, e nenhuma ficou em português', () => {
  const p = abre(), l = Object.entries(p.ingles); assert.ok(l.length > 1000); const conta = (s) => (s.match(/\{\d?\}/g) || []).length;
  for (const [pt, en] of l) { assert.equal(conta(pt), conta(en), pt); assert.equal(/^ /.test(pt), /^ /.test(en), pt); assert.doesNotMatch(en.replace(FICA, ''), PT, en); assert.doesNotMatch(en, /—/); }
});

test('todo texto do código e dos dados tem a sua linha em inglês', () => {
  const p = abre(), pt = com(abreCru()), k = new Set(), poe = (x) => x && k.add(x.replaceAll('\u00ad', '')), cod = HTML.slice(HTML.indexOf('Tr.falta=new Set'));
  for (const m of cod.matchAll(/\bTr\('((?:[^'\\]|\\.)*)'\)/g)) poe(m[1]);
  for (const m of cod.matchAll(/\bTr\(([^()'`]*\?)'([^']*)':'([^']*)'\)/g)) { poe(m[2]); poe(m[3]); }
  for (let i = -1; (i = cod.indexOf('Tr`', i + 1)) >= 0;) {
    if (/\w/.test(cod[i - 1])) continue; let j = i + 3, o = '';
    while (cod[j] !== '`') { if (cod[j] === '$' && cod[j + 1] === '{') { let n = 1; j += 2; while (n) { if (cod[j] === '{') n++; if (cod[j] === '}') n--; if (cod[j] === '`') { j++; while (cod[j] !== '`') j++; } j++; } o += '{}'; } else o += cod[j++]; }
    poe(o);
  }
  for (const c of pt.jogo.CAPITULOS) { poe(c.nome); for (const f of c.fases) for (const q of ['nome', 'alvo', 'dica', 'licao', 'aviso']) poe(f[q]); }
  for (const e of pt.jogo.BESTIARIO.e) { poe(e.nome); poe(e.oculto); poe(e.faz); } for (const r of pt.jogo.BESTIARIO.r) poe(r.texto);
  // e toda frase solta no código, mesmo fora de Tr, é chave de INGLES, nome de música ou pedaço de código
  for (const linha of cod.split('\n')) for (const m of linha.replace(/(^|[;{},)\s])\/\/.*$/, '').replace(/\/\*.*?\*\//g, '').matchAll(/(?<!\w)(Tr)?\(?(['`])((?:\\.|(?!\2).)*)\2/g)) if (!m[1] && /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(m[3]) && (/[ãõçáéíóúâêô]/.test(m[3]) || /[a-z]{3,} [a-z]{2,}/.test(m[3])) && !MUSICAS.has(m[3])) poe(m[3]);
  const falta = [...k].filter((x) => !Object.hasOwn(p.ingles, x)); assert.deepEqual(falta, [], 'escreva a linha em INGLES');
});

test('em inglês, nenhuma tela mostra português: menus, fases, bestiário, conquistas, créditos, modo livre e compartilhar', () => {
  const caps = abreCru().jogo.CAPITULOS, feito = Object.fromEntries(caps.map((c) => ['elementos:' + c.id, Object.fromEntries(c.fases.map((f) => [f.nome, { tempo: 5, material: 5 }]))]));
  for (const guardado of [{}, { ...feito, 'elementos:visual': { achado: true, cordel: false }, 'elementos:conquistas': { s: [...abreCru().jogo.surpresas.segredos()].map((s) => s[0]), c: [] } }]) {
    const p = abre({ guardado }), J = p.jogo; confere(p, 'menu');
    for (const m of ['capitulos', 'bestiario', 'conquistas', 'opcoes', 'creditos', 'apoio', 'livre']) { J.vai(m); p.quadros(3); confere(p, m); }
    p.$('abremenu')?.click(); p.quadros(2); confere(p, 'materiais'); J.livre.compartilha(); confere(p, 'compartilhar'); p.w.document.querySelector('#envio .fecha').click(); p.botao('limpar'); J.livre.compartilha(); confere(p, 'vazia');
    for (const c of J.CAPITULOS) { J.vai('capitulo', c); p.quadros(2); confere(p, c.nome); for (const f of c.fases) { J.vai('fase', f); p.quadros(3); p.$('dicab')?.click(); confere(p, `${c.nome}, ${f.nome}`); } }
  }
});

test('vencer uma fase em inglês: o cartão do fim e a conquista nova saem traduzidos, e o recorde fica na mesma chave', () => {
  const p = com(fase('lava', 'Rojão', { idiomas: ['en-US'] })); assert.equal(SOLUCOES.lava['Rojão'](p), 'ganhou'); p.quadros(160);
  assert.match(p.$('fim').textContent, /Level solved!.*New achievement: Light touch/s); confere(p, 'fim'); assert.ok(JSON.parse(p.w.localStorage.getItem('elementos:lava'))['Rojão']);
});

test('trocar de idioma guarda a escolha e não mexe em recorde nem em link', () => {
  const g = { 'elementos:agua': { Rampa: { tempo: 7, material: 20 } } }, p = abre({ guardado: g }), q = com(abreCru({ guardado: g })); p.jogo.vai('opcoes');
  assert.equal(p.$('id-en').getAttribute('aria-pressed'), 'true'); assert.equal(p.$('id-pt').textContent, 'Português'); p.$('id-pt').click(); assert.equal(p.w.localStorage.getItem(ID), '"pt"');
  for (const x of [p, q]) { const f = x.jogo.acha('agua', 'Rampa'); assert.equal(x.jogo.placar.de(f).tempo, 7); assert.equal(f.nome, 'Rampa'); }
  const elo = (x) => { x.jogo.vai('livre'); x.botao('limpar'); CENAS.jardim(x); return x.jogo.livre.texto(x.jogo.livre.serializa(x.jogo.livre.retrata())); };
  const a = abre({ semente: 4 }), b = com(abreCru({ semente: 4 })), ea = elo(a); assert.equal(ea, elo(b)); assert.ok(!a.jogo.livre.leElo?.('#c=' + ea)?.erro);
});
