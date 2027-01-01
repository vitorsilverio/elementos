// Criar fase: a cena do modo livre vira uma fase, quem cria vence primeiro, e quem recebe joga sem mexer no progresso do jogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre } from './pagina.js';
import { readFileSync } from 'node:fs';
import { nova, toque, risco, falhas } from './criar.js';
import { leQR } from './qr.js';

const $ = (p, id) => p.w.document.getElementById(id), cap = (p) => p.w.document.body.dataset;
const chega = (p, elo) => { p.w.location.hash = elo; p.w.dispatchEvent(new p.w.HashChangeEvent('hashchange')); };
const alto = (p, h) => p.jogo.H - 1 - h, bytes = (p, b) => p.w.Uint8Array.from(b);
const soma = (b) => { let h = 2166136261 ^ b[0]; for (let k = 4; k < b.length; k++) h = Math.imul(h ^ b[k], 16777619); h ^= h >>> 15; h >>>= 8; b[1] = h & 255; b[2] = (h >> 8) & 255; b[3] = (h >> 16) & 255; return b; };
const ate = (p, max) => { while (max-- > 0 && !p.jogo.J.fim) p.quadros(1); return p.jogo.J.fim || 'segue'; };
const rega = (p) => { p.usa('Água'); for (let k = 0; k < 40 && !p.jogo.J.fim; k++) { p.ev('pointerdown', 60, alto(p, 60)); p.quadros(8); p.ev('pointerup', 60, alto(p, 60)); p.quadros(4); } };
const comeca = (p) => { p.ev('pointerdown', 88, 40); p.ev('pointerup', 88, 40); p.quadros(1); };
const vaso = (p) => { risco(p, 'Parede', [[30, alto(p, 2)], [90, alto(p, 2)]]); risco(p, 'Parede', [[30, alto(p, 30)], [30, alto(p, 2)]]); risco(p, 'Parede', [[90, alto(p, 30)], [90, alto(p, 2)]]); toque(p, 'Flor de vaso', 60, alto(p, 30)); p.quadros(60); };
const cria = (p, cena = vaso, usa = [1]) => { cena(p); p.botao('abremenu'); $(p, 'abrecriar').click(); for (const k of usa) $(p, 'u-' + k).click(); $(p, 'testar').click(); p.quadros(1); };
const pronta = () => { const p = nova(); cria(p); comeca(p); rega(p); assert.equal(ate(p, 400), 'ganhou'); p.quadros(120); return p; };

test('a cena vira fase, quem cria vence, e só então aparece o botão de mandar', () => {
  const p = nova(); p.botao('abremenu'); $(p, 'abrecriar').click(); assert.match($(p, 'criap').textContent, /Falta um objetivo/); assert.ok($(p, 'testar').hidden); $(p, 'criar').querySelector('.fecha').click();
  vaso(p); p.botao('abremenu'); $(p, 'abrecriar').click(); assert.equal($(p, 'criap').textContent, 'Objetivo: regue a flor.'); $(p, 'testar').click(); assert.equal(cap(p).tela, 'livre', 'sem ferramenta, não começa');
  for (const k of [0, 1, 2, 4, 7]) $(p, 'u-' + k).click(); assert.equal(p.jogo.livre.maos.length, 4); for (const k of [0, 2, 4]) $(p, 'u-' + k).click();
  $(p, 'testar').click(); assert.equal(cap(p).tela, 'fase'); assert.equal(cap(p).feita, 'teste'); assert.equal($(p, 'alvo').textContent, 'Regue a flor');
  const antes = p.jogo.conta(3); comeca(p); assert.equal(p.jogo.conta(3), antes, 'o primeiro toque só começa');
  rega(p); assert.equal(ate(p, 400), 'ganhou'); p.quadros(120); assert.equal($(p, 'fimt').textContent, 'Você venceu a sua fase!'); assert.equal($(p, 'proxima').textContent, 'Mandar');
  $(p, 'proxima').click(); assert.equal(p.jogo.livre.elo.slice(0, 36), 'https://elementos.vitorsilverio.dev/'); assert.equal($(p, 'qr').hidden, false); assert.deepEqual(falhas(p), []);
});

test('quem recebe joga com a mão certa, vence, e nada do progresso muda', () => {
  const a = pronta(); $(a, 'proxima').click(); const elo = a.jogo.livre.elo, p = nova(7); vaso(p); p.jogo.vai('menu'); const antes = JSON.stringify({ ...p.w.localStorage });
  p.jogo.vai('livre'); p.quadros(2); const meu = p.jogo.livre.meu.e; assert.ok(meu);
  chega(p, elo.slice(elo.indexOf('#'))); p.quadros(2); assert.equal(cap(p).feita, 'veio'); assert.equal(p.w.location.hash, ''); assert.equal($(p, 'paleta').textContent, 'Água');
  comeca(p); const q = p.jogo.J.cota[1]; assert.ok(q >= 120 && q < 3000, String(q)); rega(p); assert.equal(ate(p, 400), 'ganhou'); p.quadros(120); assert.equal($(p, 'fimt').textContent, 'Fase resolvida!'); assert.match($(p, 'fimr').textContent, /do material$/);
  const guarda = { ...p.w.localStorage }, era = JSON.parse(antes); for (const k of Object.keys(guarda)) if (k !== 'elementos:livre') assert.equal(guarda[k], era[k], k);
  assert.equal(p.jogo.livre.meu.e, meu, 'a criação da pessoa continua guardada'); $(p, 'proxima').click(); p.quadros(2); assert.equal(cap(p).tela, 'livre'); assert.ok(p.jogo.conta(1) > 100); assert.deepEqual(falhas(p), []);
});

test('cada objetivo se cumpre, e a seta vira visto: fogueira, lâmpada, sino, cata-vento, tatu, girassol', () => {
  const casos = {
    fogueira: [(p) => toque(p, 'Fogueira', 88, alto(p, 20)), [3], 'Acenda a fogueira', (p) => { p.usa('Fogo'); for (let k = 0; k < 30 && !p.jogo.J.fim; k++) { p.ev('pointerdown', 88, alto(p, 7)); p.quadros(6); p.ev('pointerup', 88, alto(p, 7)); p.quadros(10); } }],
    lampada: [(p) => { risco(p, 'Fio', [[60, 90], [30, 90], [30, 180], [146, 180], [146, 90], [110, 90]]); toque(p, 'Pilha', 88, 183); toque(p, 'Lâmpada', 88, 60); }, [7], 'Acenda a lâmpada', (p) => { const c = p.jogo.comps.find((c) => c?.k === 1); p.usa('Fio'); p.traco([[60, 90], [60, c.y + 19], [c.x - 1, c.y + 19]]); p.traco([[110, 90], [110, c.y + 19], [c.x + 21, c.y + 19]]); }],
    tatu: [(p) => { toque(p, 'Tatu-bola', 40, alto(p, 20)); toque(p, 'Toca', 140, alto(p, 20)); risco(p, 'Parede', [[90, alto(p, 2)], [90, alto(p, 20)]]); p.quadros(30); }, [4], 'Leve o tatu à toca', (p) => { for (let h = 0; h < 40; h++) for (let x = 84; x < 98; x++) { const i = alto(p, h) * p.jogo.W + x; if (p.jogo.mat[i] === 1) p.jogo.mat[i] = 0; } }],
    girassol: [(p) => { toque(p, 'Facho de luz', 10, 60); toque(p, 'Girassol', 130, alto(p, 20)); p.quadros(30); }, [20], 'Abra o girassol', (p) => { p.usa('Espelho'); p.traco([[123, 53], [137, 67]]); }],
    sino: [(p) => toque(p, 'Sino', 100, 60), [4], 'Toque o sino', (p) => { p.jogo.J.alvos[0].o.r.tocou = 1; }], cata: [(p) => toque(p, 'Cata-vento', 100, 90), [19], 'Gire o cata-vento', (p) => { p.usa('Soprar'); for (let k = 0; k < 12 && !p.jogo.J.fim; k++) p.traco([[60, 84], [130, 84]]); }],
  };
  for (const [nome, [cena, usa, alvo, joga]] of Object.entries(casos)) {
    const p = nova(3); cria(p, cena, usa); assert.equal($(p, 'alvo').textContent, alvo); assert.equal(p.jogo.J.alvos.length, 1); comeca(p); p.quadros(40); assert.ok(!p.jogo.J.fim, `${nome} venceu sozinho`);
    if (joga) { joga(p); assert.equal(ate(p, 900), 'ganhou', nome); } assert.deepEqual(falhas(p), [], nome);
  }
});

test('o bloco da fase é lido com desconfiança', () => {
  const p = pronta(), l = p.jogo.livre, c = l.leElo(l.meu.f).cena; assert.deepEqual(JSON.parse(JSON.stringify(c.fase)), [[1, c.fase[0][1]]]);
  const monta = (fase, cena = c) => { try { return l.desserializa(l.serializa({ ...cena, fase })); } catch (e) { return { erro: e }; } }, sem = { ...c, fase: undefined };
  assert.ok(monta([[1, 200], [4, 300], [7, 4095]]).cena);
  for (const [nome, f] of [['quantidade zero', [[1, 0]]], ['ferramenta repetida', [[1, 9], [1, 9]]], ['fora de ordem', [[4, 9], [1, 9]]], ['quantidade acima do teto', [[1, 9000]]]]) { const r = monta(f); assert.ok(r.erro || r.cena.fase[0][1] <= 4095, nome); if (nome !== 'quantidade acima do teto') assert.equal(r.erro, 'ruim', nome); }
  assert.equal(monta([[11, 50]]).erro, 'novo', 'Apagar não é ferramenta de fase'); assert.equal(monta([[63, 50]]).erro, 'novo');
  assert.equal(monta([[1, 50]], { linhas: 9, cel: new p.w.Uint8Array(p.jogo.W * 9).fill(1), coisas: [] }).erro, 'ruim', 'fase sem objetivo não abre');
  const b = [...l.serializa(sem)]; assert.ok(l.desserializa(bytes(p, b)).cena.fase === undefined);
  for (let k = 0, s = 7; k < 400; k++) { const r = [...l.serializa(c)]; for (let q = 0; q < 3; q++) { s = (s * 48271) % 2147483647; r[4 + (s % (r.length - 4))] = s >> 8 & 255; } const o = l.desserializa(bytes(p, soma(r))); if (o.cena?.fase) for (const [f, n] of o.cena.fase) assert.ok(l.MAO_F.some((m) => m[0] === f) && n > 0 && n < 4096); }
  assert.deepEqual(falhas(p), []);
});

test('o QR code leva a mesma fase que quem criou venceu, mesmo quando foi preciso juntar grãos', () => {
  const p = nova(5), cheia = (p) => { vaso(p); for (let k = 0; k < 26; k++) { risco(p, k % 2 ? 'Areia' : 'Água', [[100 + (k * 13) % 70, 20 + k * 3], [110 + (k * 29) % 60, 60 + k * 2]]); } p.quadros(5); };
  cria(p, cheia); const l = p.jogo.livre, jogada = [...p.jogo.J.def.cena.cel]; comeca(p); rega(p); assert.equal(ate(p, 400), 'ganhou'); p.quadros(120); $(p, 'proxima').click();
  const r = l.qrDaCena(l.leElo(l.elo.slice(l.elo.indexOf('#'))).cena, l.serializa(p.jogo.J.pronta), true); assert.ok(r); assert.equal(r.simples, 0); assert.equal($(p, 'qr').hidden, false);
  const lido = leQR([...r.q.m], r.q.n).texto, c = l.leElo(lido.slice(lido.indexOf('#'))).cena; assert.deepEqual([...c.cel], jogada); assert.ok(c.fase); assert.deepEqual(falhas(p), []);
});

test('voltar leva à criação, recarregar volta à fase, e a flor que morre perde', () => {
  const p = nova(); cria(p); const paredes = p.jogo.conta(1); assert.equal($(p, 'voltar').textContent, 'Editar'); $(p, 'voltar').click(); p.quadros(2); assert.equal(cap(p).tela, 'livre'); assert.equal(p.jogo.conta(1), paredes); assert.ok(p.jogo.livre.objs.some((o) => o.t === 'flor'));
  const g = { 'elementos:livre': { ...p.jogo.livre.meu } }, r = abre({ guardado: g, largura: 320, altura: 390 }), pop = (state) => r.w.dispatchEvent(new r.w.PopStateEvent('popstate', { state }));
  pop({ nivel: 2, m: 'feita' }); r.quadros(2); assert.equal(cap(r).feita, 'teste'); pop({ nivel: 1, m: 'livre' }); r.quadros(2); assert.equal(cap(r).tela, 'livre'); assert.equal(cap(r).feita, undefined); pop({ nivel: 1, m: 'feita', r: 1 }); assert.equal(cap(r).tela, 'menu', 'nada recebido: início'); assert.deepEqual(falhas(r), []);
  const q = nova(); cria(q); comeca(q); const f = q.jogo.J.alvos[0].o; f.viva = 0; q.quadros(60); assert.equal(q.jogo.J.fim, 'perdeu'); assert.equal($(q, 'fimt').textContent, 'A flor morreu'); assert.ok($(q, 'proxima').hidden); $(q, 'denovo').click(); assert.equal(q.jogo.J.fim, ''); assert.equal(q.jogo.J.tocou, false);
  assert.deepEqual([...falhas(p), ...falhas(q)], []);
});

test('cena que se resolve sem ninguém jogar não pode ser mandada', () => {
  const p = nova(); cria(p, (p) => { vaso(p); risco(p, 'Nascente', [[50, 40], [70, 40]]); }); comeca(p); assert.equal(ate(p, 2500), 'ganhou'); p.quadros(120); assert.equal($(p, 'fimt').textContent, 'Ela se resolve sozinha'); assert.equal($(p, 'proxima').textContent, 'Editar'); assert.equal(p.jogo.livre.meu.v, false);
});

test('Apagar devolve o que a pessoa pôs, e não tira o que já era da cena', () => {
  const p = nova(); cria(p, (p) => { vaso(p); risco(p, 'Fio', [[100, 100], [150, 100]]); toque(p, 'Lâmpada', 130, 60); }, [4, 6, 7]); comeca(p); const J = p.jogo.J, n = p.jogo.conta(1), fio = p.jogo.conta(9), q = J.cota[4];
  p.usa('Parede'); p.traco([[100, 130], [150, 130]]); assert.ok(p.jogo.conta(1) > n && J.cota[4] < q); p.usa('Apagar'); p.traco([[96, 130], [156, 130]], 1, 2); p.traco([[96, 100], [156, 100]], 1, 2); p.traco([[30, alto(p, 20)], [30, alto(p, 4)]], 1, 2);
  assert.equal(p.jogo.conta(1), n); assert.equal(J.cota[4], q); assert.equal(p.jogo.conta(9), fio, 'o fio da cena fica'); const c = p.jogo.comps.find((c) => c?.k === 1); p.usa('Pilha'); p.ev('pointerdown', c.x + 8, c.y + 8); p.ev('pointerup', 20, 20); assert.ok(p.jogo.comps.some((o) => o?.k === 1), 'a lâmpada da cena fica'); assert.deepEqual(falhas(p), []);
});

test('uma fase no meio de outra pergunta antes, e em inglês nada sobra em português', () => {
  const a = pronta(), elo = a.jogo.livre.meu.f, p = nova(2); p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); p.jogo.J.tocou = true; chega(p, elo); assert.equal($(p, 'troca').hidden, false); assert.equal($(p, 'trocat').textContent, 'Abrir a fase do link?'); $(p, 'abretroca').click(); p.quadros(2); assert.equal(cap(p).feita, 'veio');
  const e = abre({ idiomas: ['en-US'], largura: 320, altura: 390 }); chega(e, elo); e.quadros(2); assert.equal($(e, 'alvo').textContent, 'Water the flower'); assert.equal($(e, 'dica').textContent, 'Tap the scene to start.'); comeca(e); e.usa('Água'); rega(e); ate(e, 400); e.quadros(120); assert.equal($(e, 'fimt').textContent, 'Level solved!'); $(e, 'proxima').click(); e.botao('limpar'); vaso(e); e.botao('abremenu'); $(e, 'abrecriar').click(); assert.match($(e, 'criap').textContent, /^Goal: water the flower\.$/);
  const n = e.jogo.livre.NOMES_F, T = e.w.eval('Tr'); for (const [um, varios] of Object.values(n)) { T(um); varios(2); } e.jogo.livre.fraseDe([['flor', 1], ['sino', 2]]); assert.deepEqual([...T.falta], []); assert.deepEqual([...falhas(p), ...falhas(e)], []);
});

test('link de fase cortado, trocado, comprido demais ou com ferramentas a mais: ou é recusado, ou abre uma fase dentro dos limites', () => {
  const p = pronta(), l = p.jogo.livre, bom = l.meu.f, c = l.leElo(bom).cena, letras = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'];
  for (let n = 3; n < bom.length; n++) assert.ok(l.leElo(bom.slice(0, n)).erro, `cortado em ${n}`);
  for (let k = 3; k < bom.length; k++) for (const o of [letras[(letras.indexOf(bom[k]) + 17) % 64], '<', '%']) { const r = l.leElo(bom.slice(0, k) + o + bom.slice(k + 1)); assert.ok(r.erro, `letra ${k} trocada por ${o}`); }
  assert.ok(l.leElo(bom + 'A'.repeat(20000)).erro); assert.ok(l.leElo('#q=' + '9'.repeat(40000)).erro);
  // com a conta certa, para passar da primeira conferência: só o bloco da fase é inventado
  const base = [...l.serializa({ ...c, fase: undefined })], le = (b) => l.desserializa(bytes(p, soma([...base, ...b])));
  const dentro = (f) => f.length >= 1 && f.length <= 4 && f.every(([k, n], i) => l.MAO_F.some((m) => m[0] === k) && n >= 1 && n <= 4095 && (!i || k > f[i - 1][0])); let abriu = 0, recusou = 0;
  for (let k = 0, s = 11; k < 3000; k++) { const t = 1 + k % 12, b = Array.from({ length: t }, () => (s = (s * 48271) % 2147483647) >> 7 & 255), r = le([3, t, ...b]); if (r.cena) { abriu++; assert.ok(dentro(JSON.parse(JSON.stringify(r.cena.fase))), String(b)); } else { recusou++; assert.ok(['ruim', 'novo'].includes(r.erro)); } }
  assert.ok(abriu > 20 && recusou > 1000, `${abriu} e ${recusou}`);
  for (const [nome, b] of [['vazio', [3, 0]], ['maior do que o link', [3, 200, 1]], ['tamanho sem fim', [3, 255, 255, 255, 255, 1]], ['repetido', [3, 2, 7, 7, 3, 2, 7, 7]]]) assert.ok(le(b).erro, nome);
  const cinco = (() => { try { return l.desserializa(l.serializa({ ...c, fase: [[0, 9], [1, 9], [2, 9], [3, 9], [4, 9]] })); } catch (e) { return { erro: e }; } })(); assert.ok(cinco.erro || cinco.cena.fase.length <= 4);
  // material e objeto que não existem, na cena de uma fase
  const n = nova().jogo.livre, F = { num: 200, teto: 3, campos: [9], quando: 1, lista: () => [], poe() {} }; n.CODIGO.push([230, 1, () => 0, () => false]); n.FICHAS.push(F); const cel = c.cel.slice(); cel[5] = 230;   // um jogo do futuro escreve, este lê
  assert.equal(l.desserializa(bytes(p, n.serializa({ ...c, cel }))).erro, 'novo', 'material desconhecido'); assert.equal(l.desserializa(bytes(p, n.serializa({ ...c, coisas: [...c.coisas, { f: F, v: [4] }] }))).erro, 'novo', 'objeto desconhecido');
  const q = nova(4), antes = q.w.document.body.dataset.tela; for (const ruim of [bom.slice(0, -2), bom.slice(0, 20) + (bom[20] === 'A' ? 'B' : 'A') + bom.slice(21)]) { chega(q, ruim); q.quadros(2); assert.equal(q.w.document.body.dataset.tela, antes); assert.equal($(q, 'aviso').hidden, false); }
  assert.deepEqual([...falhas(p), ...falhas(q)], []);
});

test('os links e QR codes de antes das fases continuam abrindo no modo livre, e não viram fase', () => {
  for (const { nome, elo } of JSON.parse(readFileSync(new URL('criacoes/v1.json', import.meta.url), 'utf8'))) {
    const p = nova(5), l = p.jogo.livre, letras = l.leElo(elo, 90000); assert.ok(letras.cena, nome); assert.equal(letras.cena.fase, undefined, nome); const b = l.deTexto(elo.slice(3)), qr = '#q=' + l.digitos(b), r = l.leElo(qr, 90000); assert.deepEqual([...r.cena.cel], [...letras.cena.cel], nome);
    if (qr.length < 16000) { chega(p, qr); p.quadros(3); assert.equal(cap(p).tela, 'livre', nome); assert.equal(cap(p).feita, undefined); } assert.deepEqual(falhas(p), [], nome);
  }
});
