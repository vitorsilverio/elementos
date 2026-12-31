// Compartilhar: o que se cria vai inteiro no link, e o link é lido com desconfiança.
// Os exemplos em criacoes/ são links de verdade, feitos no dia em que o formato nasceu. Eles têm de abrir igual para sempre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { abre, fase } from './pagina.js';
import { leQR } from './qr.js';
import { CENAS, nova, falhas, toque, risco, sabeTudo } from './criar.js';

const ler = (f) => JSON.parse(readFileSync(new URL(`criacoes/${f}`, import.meta.url), 'utf8'));
const NOMES = (() => { const s = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8'), n = {}; for (const m of s.match(/const VAZIO=0,.*?;/)[0].matchAll(/([A-Z]+)=(\d+)/g)) n[m[2]] = m[1]; n[20] = 'FAGULHA'; return n; })();
const bytes = (p, b) => p.w.Uint8Array.from(b), copia = (v) => JSON.parse(JSON.stringify(v));
const campos = (c) => c.coisas.map((o) => (o.v.length === undefined ? [o.f.num] : [o.f.num, ...o.v]));
const carimba = (b) => { let h = 2166136261 ^ b[0]; for (let k = 4; k < b.length; k++) h = Math.imul(h ^ b[k], 16777619); h ^= h >>> 15; h >>>= 8; b[1] = h & 255; b[2] = (h >> 8) & 255; b[3] = (h >> 16) & 255; return b; };   // soma certa: é o que faria quem quisesse enganar o jogo
const chega = (p, elo) => { p.w.location.hash = elo; p.w.dispatchEvent(new p.w.HashChangeEvent('hashchange')); };
const $ = (p, id) => p.w.document.getElementById(id);

test('uma criação vai e volta igual, por letras e por algarismos', () => {
  for (const [nome, cria] of Object.entries(CENAS)) {
    const p = nova(), l = p.jogo.livre; cria(p); const c = l.retrata(), b = [...l.serializa(c)];
    assert.deepEqual([...l.deTexto(l.texto(bytes(p, b)))], b); assert.deepEqual([...l.deDigitos(l.digitos(bytes(p, b)))], b);
    const q = nova(9), r = q.jogo.livre.leElo('#c=' + l.texto(bytes(p, b))); assert.ok(r.cena, nome);
    assert.equal(r.cena.linhas, c.linhas); assert.deepEqual([...r.cena.cel], [...c.cel], nome); assert.deepEqual(copia(campos(r.cena)), copia(campos(c)), nome);
    q.jogo.livre.poeCena(r.cena); const d = q.jogo.livre.retrata(); assert.deepEqual(copia(campos(d)), copia(campos(c)), `${nome}, depois de aberta`);
    q.quadros(60); assert.deepEqual(falhas(q), [], nome);
  }
});

test('o circuito que chega acende, a lava que chega corre e a planta que chega cresce', () => {
  const leva = (cria) => { const p = nova(); cria(p); const e = p.jogo.livre.texto(p.jogo.livre.serializa(p.jogo.livre.retrata())), q = nova(3); q.jogo.livre.poeCena(q.jogo.livre.leElo('#c=' + e).cena); return q; };
  const c = leva(CENAS.circuito); c.quadros(60); const luz = c.jogo.comps.find((o) => o?.k === 1); assert.ok(luz.on > 0.2, `brilho ${luz.on}`);
  const l = leva(CENAS.lava), antes = l.conta(38); l.quadros(200); assert.ok(l.conta(38) > antes, 'a fenda parou');
  const j = leva(CENAS.jardim), t = () => [...j.jogo.plantas].reduce((s, p) => s + p.ramos.reduce((a, r) => a + r.p.length, 0), 0), n = t(); assert.ok(n > 5); j.quadros(400); assert.ok(t() >= n);
});

test('todo material do motor tem número no link, ou é refeito por outro caminho', () => {
  const p = nova(), l = p.jogo.livre, tem = new Set([...l.CODIGO].map((c) => c[1])), sem = new Set(l.SEM_CODIGO);
  assert.deepEqual(Object.keys(NOMES).filter((m) => !tem.has(+m) && !sem.has(+m)).map((m) => NOMES[m]), [], 'material novo precisa de uma linha em CODIGO, com número ainda não usado (AGENTS.md)');
});

test('número usado não muda de sentido, e número reservado só serve para o que foi reservado', () => {
  const { materiais, fichas, reservados } = ler('numeros.json'), l = nova().jogo.livre;
  const agora = Object.fromEntries([...l.CODIGO].map(([n, m, , , v]) => [n, [NOMES[m], v || 0]])), F = Object.fromEntries([...l.FICHAS].map((f) => [f.num, f.campos ? [...f.campos] : 'própria']));
  assert.equal(Object.keys(agora).length, l.CODIGO.length, 'número de material repetido'); assert.equal(Object.keys(F).length, l.FICHAS.length, 'número de ficha repetido');
  for (const [n, [nome, d, v]] of Object.entries(materiais)) {
    assert.equal(agora[n]?.[0], nome, `o número ${n} era ${nome}`);
    const m = +Object.keys(NOMES).find((k) => NOMES[k] === nome), certo = [...l.CODIGO].find((c) => c[1] === m && (!c[3] || c[3](d, v)))[0]; assert.equal(certo, +n, `o estado do número ${n} (${nome}) mudou`);
  }
  for (const [n, c] of Object.entries(fichas)) assert.deepEqual(copia(F[n] ?? null), c, `a ficha ${n} mudou`);
  // o que entrou depois tem de entrar na faixa certa e ser anotado aqui
  const novos = Object.keys(agora).filter((n) => !materiais[n]), novas = Object.keys(F).filter((n) => !fichas[n]);
  assert.deepEqual([novos, novas], [[], []], 'número novo: anote em testes/criacoes/numeros.json e na tabela de AGENTS.md');
  for (const [n, [nome]] of Object.entries(agora)) for (const [de, ate, para, motor] of reservados.materiais) if (motor && +n >= de && +n <= ate) assert.equal(+Object.keys(NOMES).find((k) => NOMES[k] === nome), motor + (n - de), `${n} está guardado para ${para}`);
});

test('os links feitos na primeira versão abrem iguais', () => {
  for (const { nome, elo, linhas, celulas, coisas } of ler('v1.json')) {
    const p = nova(5), l = p.jogo.livre, r = l.leElo(elo, 90000); assert.ok(r.cena, nome); assert.equal(r.cena.linhas, linhas, nome); assert.deepEqual(copia(campos(r.cena)), coisas, nome);
    const conta = {}, de = new Map([...l.CODIGO].map((c) => [c[0], c[1]])); for (const q of r.cena.cel) if (q) { const n = NOMES[de.get(q)] + ' ' + q; conta[n] = (conta[n] || 0) + 1; } assert.deepEqual(conta, celulas, nome);
    chega(p, elo.length < 16000 ? elo : ''); p.quadros(30); assert.deepEqual(falhas(p), [], nome);
  }
});

test('material ou mecânica que entrar depois não muda a leitura de um link de hoje', () => {
  const { elo, linhas } = ler('v1.json')[0], p = nova(), l = p.jogo.livre, antes = [...l.leElo(elo).cena.cel];
  l.CODIGO.push([230, 1, () => 0, () => false]); l.FICHAS.push({ num: 200, teto: 3, campos: [9], quando: 1, lista: () => [], poe() {} });
  const c = l.leElo(elo).cena; assert.equal(c.linhas, linhas); assert.deepEqual([...c.cel], antes);
});

test('link de versão mais nova: o jogo não adivinha, e avisa', () => {
  const novo = nova(), n = novo.jogo.livre, velho = nova(), v = velho.jogo.livre, manda = (c) => v.desserializa(bytes(velho, n.serializa(c)));
  const cel = () => new novo.w.Uint8Array(176 * 3).fill(2); n.CODIGO.push([230, 1, () => 0, () => false]); const F = { num: 200, teto: 3, campos: [9], quando: 1, lista: () => [], poe() {} }; n.FICHAS.push(F);
  assert.ok(manda({ linhas: 3, cel: cel(), coisas: [] }).cena); const comNovo = cel(); comNovo[40] = 230;
  assert.equal(manda({ linhas: 3, cel: comNovo, coisas: [] }).erro, 'novo'); assert.equal(manda({ linhas: 3, cel: cel(), coisas: [{ f: F, v: [4] }] }).erro, 'novo');
  const b = [...n.serializa({ linhas: 3, cel: cel(), coisas: [] })], le = (l) => { const r = v.desserializa(bytes(velho, carimba(l))); return r.cena ? 'abriu' : r.erro; };
  assert.equal(le([...b, 3, 2, 7, 7]), 'novo', 'bloco essencial que não conheço'); assert.equal(le([...b, 200, 2, 7, 7]), 'abriu', 'bloco dispensável: pula'); assert.equal(le([2, ...b.slice(1)]), 'novo'); assert.equal(le([0, ...b.slice(1)]), 'ruim');
  chega(velho, '#c=' + v.texto(bytes(velho, carimba([2, ...b.slice(1)])))); assert.match($(velho, 'aviso').textContent, /versão mais nova/); assert.equal($(velho, 'aviso').hidden, false); assert.deepEqual(falhas(velho), []);
});

test('link cortado, trocado ou inventado nunca quebra o jogo', () => {
  const p = nova(), l = p.jogo.livre; CENAS.circuito(p); const e = l.texto(l.serializa(l.retrata())), antes = [...p.jogo.mat]; let abriu = 0;
  for (let k = 0; k < e.length; k += 3) abriu += !!l.leElo('#c=' + e.slice(0, k)).cena;
  for (let k = 0; k < e.length - 1; k++) abriu += !!l.leElo('#c=' + e.slice(0, k) + (e[k] === 'A' ? 'B' : 'A') + e.slice(k + 1)).cena;
  assert.equal(abriu, 0, 'um link estragado abriu');   // a última letra fica de fora: parte dela é só enchimento
  for (const s of ['', '#', '#c=', '#q=', '#c=A', '#q=1', '#c=%00', '#c=é', '#c=__proto__', '#q=99999999999999999', '#c=<img src=x onerror=alert(1)>', '#x=1', '#c=' + 'A'.repeat(1e6), '#q=' + '9'.repeat(1e6), null, undefined, {}, 7]) assert.ok(l.leElo(s).erro, String(s).slice(0, 30));
  assert.deepEqual([...p.jogo.mat], antes, 'ler mexeu na cena');
});

test('bytes sorteados com a conta certa: ou são recusados, ou abrem uma cena que roda', () => {
  let s = 12345; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, ri = (n) => (R() * n) | 0;
  const p = nova(), l = p.jogo.livre, bases = Object.values(CENAS).map((cria) => { const q = nova(); cria(q); return [...q.jogo.livre.serializa(q.jogo.livre.retrata())]; }); let rodou = 0, recusou = 0;
  for (let k = 0; k < 700; k++) {
    let b;
    if (k % 3 === 0) { const n = 1 + ri(90), g = Array.from({ length: n }, () => ri(256)), c = Array.from({ length: 1 + ri(60) }, () => ri(256)); b = [1, 0, 0, 0, 1, n, ...g, 2, c.length, ...c]; }
    else { b = bases[ri(bases.length)].slice(); for (let q = 0; q < 1 + ri(6); q++) b[4 + ri(b.length - 4)] = ri(256); if (k % 3 === 2) b.length = 5 + ri(b.length - 5); }
    const r = l.desserializa(bytes(p, carimba(b))); if (!r.cena) { recusou++; assert.ok(['ruim', 'novo'].includes(r.erro)); continue; }
    if (rodou++ % 4 === 0) { l.poeCena(r.cena); for (let q = 0; q < 12; q++) p.jogo.passo(); p.jogo.pinta(); assert.ok([...p.jogo.plantas].every((o) => isFinite(o.x + o.y)) && [...p.jogo.metal.pecas].every((o) => isFinite(o.x + o.y + o.a))); }
    assert.deepEqual(falhas(p), []);
  }
  assert.ok(rodou > 40 && recusou > 40, `${rodou} abriram, ${recusou} recusados`);
});

test('nada do link vira texto, endereço ou código na página', () => {
  const p = nova(), html = () => p.w.document.documentElement.outerHTML.length; CENAS.jardim(p); const e = p.jogo.livre.texto(p.jogo.livre.serializa(p.jogo.livre.retrata()));
  const q = nova(), antes = html(); chega(q, '#c=' + e + '&x=<b>oi</b>'); assert.equal(q.w.document.body.textContent.includes('oi</b>'), false); assert.equal(q.w.location.hash, ''); assert.ok(antes > 0); assert.deepEqual(falhas(q), []);
});

test('cenas feitas para travar o celular não travam', () => {
  const p = nova(), { W } = p.jogo, l = p.jogo.livre, F = (n) => [...l.FICHAS].find((f) => f.num === n); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, ri = (n) => (R() * n) | 0;
  const cel = (f) => { const c = new p.w.Uint8Array(W * 340); for (let i = 0; i < c.length; i++) c[i] = f(i % W, (i / W) | 0); return c; }, muitas = (n, v) => Array.from({ length: F(n).teto }, () => ({ f: F(n), v: v() }));
  const peca = (lw, lh, furo) => () => ({ x: ri(1400), y: ri(1500), a: ri(1024), tipo: ri(3), q: ri(16), lw, lh, bits: p.w.Uint8Array.from({ length: (lw + 1) * (lh + 1) }, () => +(R() > furo)) });
  const pilhas = muitas(1, () => [ri(150), ri(300)]), cenas = {
    'fio picado na água': [(x, h) => ((x + h) % 2 ? 30 : 3), pilhas], 'pontas de fio na água': [(x, h) => (x % 3 === 0 && h % 3 === 0 ? 30 : 3), pilhas], 'riscos de fio e água': [(x, h) => (h % 4 < 2 ? 30 : 3), pilhas],
    'lava e água': [(x) => ((x >> 2) % 2 ? 3 : 59), []], 'fogo e palha': [(x, h) => ((x + h) % 5 ? 22 : 20), []], 'só vapor': [() => 29, []], 'peças de metal': [() => 0, muitas(45, peca(19, 19, 0.2))],
    'de tudo': [() => ri(64), [...muitas(3, () => [ri(150), ri(300)]), ...muitas(34, () => [ri(170), ri(300), ri(8)]), ...muitas(37, () => [ri(170), ri(300), ri(360)]), ...muitas(39, () => [ri(1400), ri(2700), ri(1400), ri(2700)])]],
  };
  const mede = () => { const t = []; for (let k = 0; k < 24; k++) { const a = performance.now(); p.jogo.passo(); p.jogo.pinta(); t.push(performance.now() - a); } return t.sort((a, b) => a - b)[12]; };   // o quadro do meio: a máquina de teste engasga sozinha de vez em quando
  p.jogo.cena(); mede(); let comum = mede();
  for (const [nome, [f, coisas]] of Object.entries(cenas)) { l.poeCena({ linhas: 340, cel: cel(f), coisas }); let t = mede();
    for (let k = 0; k < 3 && t >= comum * 14 + 5; k++) { p.jogo.cena(); mede(); comum = mede(); l.poeCena({ linhas: 340, cel: cel(f), coisas }); t = mede(); }   // a máquina que ficou lenta no meio da conta é medida de novo, com a cena de abertura junto; cena pesada de verdade falha nas quatro
    assert.ok(t < comum * 14 + 5, `${nome}: ${t.toFixed(1)} ms por quadro, e a cena de abertura leva ${comum.toFixed(1)}`); assert.deepEqual(falhas(p), [], nome); }
  // peças que juntas não caberiam na cena, e gente demais, são recusadas na leitura
  const grande = l.FICHAS.find((f) => f.num === 45), c = { linhas: 1, cel: new p.w.Uint8Array(W), coisas: Array.from({ length: 9 }, () => ({ f: grande, v: peca(170, 300, 0)() })) }; assert.throws(() => l.serializa(c));
});

test('com a página aberta, trocar só o que vem depois do # abre a criação, e ela sai do endereço', () => {
  const { elo } = ler('v1.json')[0], p = abre({ largura: 320, altura: 390 }); assert.equal(p.w.document.body.dataset.tela, 'menu');
  chega(p, elo); assert.equal(p.w.document.body.dataset.tela, 'livre'); assert.equal(p.w.location.hash, ''); assert.equal($(p, 'troca').hidden, true); p.quadros(5); assert.deepEqual(falhas(p), []);
});

test('abrir uma criação não apaga a da pessoa nem interrompe a fase sem perguntar', () => {
  const { elo } = ler('v1.json')[0], p = nova(), n = () => p.conta(24); risco(p, 'Terra', [[20, 100], [120, 100]]); const tinha = n();
  chega(p, elo); assert.equal($(p, 'troca').hidden, false); assert.equal(n(), tinha); $(p, 'ficatroca').click(); assert.equal(n(), tinha); assert.equal($(p, 'troca').hidden, true);
  p.jogo.vai('menu'); chega(p, elo); assert.equal($(p, 'troca').hidden, false, 'a que ficou guardada também conta'); $(p, 'ficatroca').click(); p.jogo.vai('livre'); assert.equal(n(), tinha);
  chega(p, elo); $(p, 'abretroca').click(); assert.notEqual(n(), tinha); assert.equal($(p, 'troca').hidden, true); assert.deepEqual(falhas(p), []);
  const f = fase('agua', 'Rampa'); f.usa('Parede'); f.t([[60, 60], [70, 60]]); chega(f, elo); assert.equal($(f, 'troca').hidden, false); $(f, 'ficatroca').click(); assert.equal(f.w.document.body.dataset.tela, 'fase'); assert.ok(f.jogo.J.tocou);
});

test('reação em criação de outra pessoa não conta como descoberta de quem abriu', () => {
  const p = nova(); sabeTudo(p); toque(p, 'Lâmpada', 88, 60); risco(p, 'Palha', [[20, 200], [120, 200]]); risco(p, 'Fogo', [[20, 196], [60, 196]]); const e = p.jogo.livre.texto(p.jogo.livre.serializa(p.jogo.livre.retrata()));
  const q = abre({ largura: 320, altura: 390 }); chega(q, '#c=' + e); q.quadros(200); assert.equal(q.w.localStorage.getItem('elementos:bestiario'), null);
});

test('compartilhar: o endereço é sempre o do jogo, o QR code se lê com o ícone no meio, e o que não cabe vai só pelo link', async () => {
  const p = nova(), l = p.jogo.livre; CENAS.jardim(p); p.botao('compartilhar'); assert.equal($(p, 'envio').hidden, false);
  assert.equal(p.w.location.host, 'exemplo.test'); assert.ok(l.elo.startsWith('https://elementos.vitorsilverio.dev/#c=')); assert.equal($(p, 'qr').hidden, false);
  let foi = null; Object.defineProperty(p.w.navigator, 'clipboard', { value: { writeText: async (t) => { foi = t; } } }); $(p, 'copiar').click(); await new Promise((ok) => setTimeout(ok, 5)); assert.equal(foi, l.elo); assert.match($(p, 'copiar').textContent, /copiado/);
  assert.equal($(p, 'enviar').hidden, true, 'sem o menu do celular, só o de copiar'); p.w.navigator.share = async (o) => { foi = o.url + ' pelo celular'; }; p.jogo.livre.compartilha(); assert.equal($(p, 'enviar').hidden, false); $(p, 'enviar').click(); await new Promise((ok) => setTimeout(ok, 5)); assert.equal(foi, l.elo + ' pelo celular');
  // sem permissão para copiar, o link aparece para a pessoa copiar com o dedo
  p.w.navigator.clipboard.writeText = async () => { throw new Error('não'); }; $(p, 'copiar').click(); await new Promise((ok) => setTimeout(ok, 5)); assert.equal($(p, 'elo').hidden, false); assert.equal($(p, 'elo').value, l.elo);
  const ruido = nova(), { W, H } = ruido.jogo; for (let i = 0; i < W * H; i++) if (Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1 < 0.5) ruido.jogo.poe(i, 1, 0); ruido.botao('compartilhar');
  assert.equal($(ruido, 'qr').hidden, true); assert.match($(ruido, 'envp').textContent, /detalhes demais|grande demais/); assert.deepEqual([...falhas(p), ...falhas(ruido)], []);
  const nada = nova(); nada.botao('compartilhar'); assert.equal($(nada, 'envio').hidden, true); assert.match($(nada, 'dica').textContent, /vazia/);
});

test('o QR code de todo tamanho usado se lê de volta, com o ícone por cima e sobra na correção', () => {
  const p = nova(), l = p.jogo.livre, ini = l.SITE + '#q='; let pior = 0; const vistas = new Set();
  for (let n = 5; n < 900; n += 9) {
    const alg = l.digitos(p.w.Uint8Array.from({ length: n }, (_, k) => (k * 73 + n * 31) & 255)), q = l.qrcode(ini, alg, l.QR_VERSAO); if (!q) break; if (vistas.has(q.v)) continue; vistas.add(q.v);
    const limpo = leQR(q.m, q.n); assert.equal(limpo.texto, ini + alg); assert.equal(limpo.erros, 0);
    for (const cor of [0, 1]) { const m = [...q.m], k = l.ladoIcone(q.n), a = (q.n - k) / 2; assert.equal(a % 1, 0); for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) m[(a + y) * q.n + a + x] = cor; const r = leQR(m, q.n); assert.equal(r.texto, ini + alg, `versão ${q.v}`); pior = Math.max(pior, r.erros / r.folga); }
  }
  assert.ok(vistas.has(l.QR_VERSAO) && vistas.size > 12, [...vistas].join()); assert.ok(pior < 0.75, `o ícone gasta ${Math.round(pior * 100)}% da correção`);
});
