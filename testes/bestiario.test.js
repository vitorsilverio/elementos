// Bestiário: o que já foi conhecido, o que ainda falta e as reações vistas na partida.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { abre, fase, livre } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const ler = (f) => JSON.parse(readFileSync(new URL(`../catalogo/${f}.json`, import.meta.url), 'utf8'));
const ficha = (p, id) => p.w.document.getElementById(`b-${id}`);
const abreLivro = (p) => { p.jogo.vai('bestiario'); p.quadros(3); };
const salvo = (p) => JSON.parse(p.w.localStorage.getItem('elementos:bestiario') || '{"e":[],"r":[]}');
const comRecordes = (cap, fases) => { const p = abre(); for (const f of fases) p.jogo.placar.grava(p.jogo.acha(cap, f), { tempo: 9, material: 9 }); return p; };

test('os dados da página são os do catálogo', () => {
  const { jogo } = abre(), nomes = (l) => l.map((e) => e.id);
  assert.deepEqual(nomes([...jogo.BESTIARIO.e]), nomes(ler('elementos').filter((e) => e.situacao === 'no jogo')), 'rode npm run catalogo');
  assert.deepEqual(JSON.parse(JSON.stringify(jogo.BESTIARIO.r)), ler('reacoes'), 'rode npm run catalogo');
  const ids = nomes(ler('elementos')); assert.equal(new Set(ids).size, ids.length);
  for (const r of ler('reacoes')) for (const id of [...r.de, ...(r.revela ? [r.revela] : [])]) assert.ok(ids.includes(id), `${r.id}: ${id}`);
});

test('quem nunca jogou vê tudo por conhecer, sem o nome das surpresas', () => {
  const p = abre(); abreLivro(p);
  const botoes = [...p.w.document.querySelectorAll('#fichas button')];
  assert.ok(botoes.length > 20); assert.ok(botoes.every((b) => /A conhecer$/.test(b.textContent) && b.className === 'falta'));
  const texto = p.w.document.getElementById('bestiario').textContent;
  for (const s of ler('surpresas').slice(1)) assert.ok(!texto.includes(s.nome), s.nome);
  ficha(p, 'surpresa-agua').click(); assert.match(p.w.document.querySelector('.sobre').textContent, /Descubra jogando/);
  assert.deepEqual(p.erros, []);
});

test('quem já tinha recordes não começa do zero', () => {
  const p = comRecordes('agua', ['Rampa', 'Dois furos']); abreLivro(p);
  assert.equal(ficha(p, 'agua').className, ''); assert.equal(ficha(p, 'surpresa-agua').textContent, 'Gelo');
  assert.equal(ficha(p, 'areia').className, 'falta'); assert.equal(ficha(p, 'fogo').className, 'falta');
});

test('o primeiro toque na fase apresenta o que ela mostra, e fica salvo', () => {
  const p = fase('agua', 'Rampa'); assert.deepEqual(salvo(p).e, []);
  p.segura(5, 190, 2);
  assert.ok(salvo(p).e.includes('agua') && salvo(p).e.includes('parede') && !salvo(p).e.includes('areia'));
  const d = p.w.document.getElementById('dica'); assert.doesNotMatch(d.textContent, /bestiário/, 'o aviso da fase tem a vez');
  const q = fase('agua', 'Barragem'), e = q.w.document.getElementById('dica'); q.segura(5, 190, 2); assert.match(e.textContent, /^Novo no bestiário/); assert.equal(e.className, '', 'e fica na tela');
});

test('a reação vista na partida entra na ficha e revela a surpresa', () => {
  const p = fase('fogo', 'Ampulheta'); SOLUCOES.fogo.Ampulheta(p);
  assert.ok(salvo(p).r.includes('fogo-areia'));
  abreLivro(p); assert.equal(ficha(p, 'surpresa-fogo').textContent, 'Vidro');
  ficha(p, 'areia').click(); assert.match(p.w.document.querySelector('.sobre').textContent, /derrete e vira vidro/);
  ficha(p, 'areia').click(); assert.equal(p.w.document.querySelector('.sobre'), null);
});

test('as cenas de enfeite não contam; no modo livre conta depois de Limpar', () => {
  const p = abre(); p.quadros(900); assert.deepEqual(salvo(p).r, []);
  p.jogo.vai('livre'); p.traco([[20, 40], [30, 40]]); p.quadros(900); assert.deepEqual(salvo(p).r, []);
  const q = livre(), Y = q.jogo.H - 10;
  q.usa('Areia'); q.traco([[80, Y], [100, Y]]); q.quadros(60); q.usa('Fogo'); q.traco([[80, Y], [100, Y], [80, Y], [100, Y]]); q.quadros(60);
  assert.ok(salvo(q).r.includes('fogo-areia'));
});

test('toda reação que dá para ver hoje acontece em alguma solução', () => {
  const visto = new Set(), p0 = abre();
  for (const [c, n] of [['agua', 'Poços'], ['agua', 'Ciclo'], ['agua', 'Trinca'], ['planta', 'Semente'], ['planta', 'Cipó'], ['planta', 'Poda'], ['planta', 'Vazamento'], ['planta', 'Estufa'], ['fogo', 'Pavio'], ['fogo', 'Fogão'], ['fogo', 'Chuva'], ['fogo', 'Ampulheta'], ['fogo', 'Curto'], ['fogo', 'Atrito'], ['fogo', 'Sol'], ['eletricidade', 'Lago'], ['eletricidade', 'Prego'], ['vento', 'Brisa'], ['vento', 'Sopro'], ['vento', 'Duna'], ['vento', 'Rebanho'], ['vento', 'Fagulha'], ['vento', 'Geleira'], ['vento', 'Fumaceira'], ['luz', 'Reflexo'], ['luz', 'Lagoa'], ['luz', 'Vitral'], ['luz', 'Prisma'], ['luz', 'Concha'], ['metal', 'Contrapeso'], ['metal', 'Emenda'], ['metal', 'Cabo'], ['metal', 'Barco'], ['metal', 'Marreta'], ['lava', 'Represa'], ['lava', 'Pedregulho'], ['lava', 'Comporta'], ['lava', 'Canhão'], ['lava', 'Jangada'], ['forca', 'Leque'], ['forca', 'Telefone sem fio'], ['forca', 'Caldeira'], ['forca', 'Recado'], ['forca', 'Gruta'], ['terra', 'Escora'], ['terra', 'Queda'], ['terra', 'Lama'], ['terra', 'Forno'], ['duplas', 'Trepadeira'], ['duplas', 'Arco-íris'], ['duplas', 'Guindaste'], ['duplas', 'Soprano'], ['duplas', 'Dique'], ['duplas', 'Fundição'], ['duplas', 'Salmoura'], ['duplas', 'Barca'], ['duplas', 'Porta de gelo']]) {
    const p = fase(c, n); SOLUCOES[c][n](p); for (const r of salvo(p).r) visto.add(r);
  }
  assert.deepEqual([...p0.jogo.BESTIARIO.r].map((r) => r.id).filter((r) => !visto.has(r)), []);
});

test('elemento que mudou de grupo continua conhecido, e a ficha aparece no grupo novo', () => {
  const p = abre({ guardado: { 'elementos:bestiario': { e: ['areia', 'terra', 'cavar', 'rocha-rachada', 'parede', 'flor', 'pedra-em-brasa', 'agua-do-mar', 'sol'], r: [] } } }); abreLivro(p);
  const grupo = { areia: 'terra', terra: 'terra', cavar: 'terra', 'rocha-rachada': 'terra', parede: 'terra', flor: 'planta', 'pedra-em-brasa': 'fogo', 'agua-do-mar': 'agua', sol: 'luz' };
  for (const [id, g] of Object.entries(grupo)) { assert.equal(ficha(p, id).className, '', id); assert.equal(p.jogo.BESTIARIO.e.find((e) => e.id === id).g, g, id); }
  const q = comRecordes('agua', ['Canal', 'Poços']); abreLivro(q);   // e quem só tinha recordes na Água conhece as fichas pela fase, que não mudou
  for (const id of ['areia', 'terra', 'cavar', 'parede']) assert.equal(ficha(q, id).className, '', id);
});

test('dados salvos estragados não quebram nada', () => {
  const p = abre(); p.w.localStorage.setItem('elementos:bestiario', '{"e":"x","r":[1,null,"agua-frio"]}');
  p.jogo.placar.lerLivro(); abreLivro(p); assert.equal(ficha(p, 'surpresa-agua').textContent, 'Gelo'); assert.deepEqual(p.erros, []);
});
