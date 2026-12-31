// O som não pode custar nada a quem não o usa, nem mudar o jogo de quem usa. Aqui não há áudio de verdade: um aparelho de mentira anota o que seria pedido.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { abre } from './pagina.js';

const HTML = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8'), PASTA = new URL('../site/sons/', import.meta.url);
const abertas = [];
after(() => abertas.forEach((w) => w.close()));   // o respiro entre duas músicas deixa um relógio ligado
function comAudio(opcoes, { falha = false } = {}) {
  const p = abre(opcoes), { w } = p, pedidos = []; abertas.push(w);
  const par = () => ({ value: 0, setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} });
  const no = () => ({ gain: par(), frequency: par(), detune: par(), Q: par(), threshold: par(), ratio: par(), playbackRate: par(), connect: (d) => d, disconnect() {}, start() {}, stop() {} });
  w.AudioContext = class {
    constructor() { this.state = 'running'; this.sampleRate = 8000; this.currentTime = 0; this.destination = no(); }
    createBuffer(_, n) { return { getChannelData: () => new w.Float32Array(n), copyToChannel() {} }; }
    decodeAudioData(b, ok) { ok({}); } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); }
  };
  for (const n of ['DynamicsCompressor', 'Gain', 'BiquadFilter', 'Oscillator', 'BufferSource', 'MediaElementSource', 'WaveShaper']) w.AudioContext.prototype[`create${n}`] = no;
  Object.defineProperty(w.document, 'hidden', { value: false });
  w.fetch = (u) => { pedidos.push(u); return falha ? Promise.reject(new Error('sem rede')) : Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }); };
  w.Audio = class { constructor(u) { pedidos.push(u); } play() { if (falha) setTimeout(() => this.onerror?.(), 0); return Promise.resolve(); } pause() {} removeAttribute() {} load() {} };
  return { ...p, pedidos, toca: () => w.dispatchEvent(new w.Event('pointerup')) };
}

test('nada baixa antes do primeiro toque', () => {
  const p = comAudio(); p.jogo.vai('fase', p.jogo.acha('fogo', 'Pavio')); p.quadros(200);
  assert.deepEqual(p.pedidos, []);
  p.toca(); assert.ok(p.pedidos.includes('sons/toque.mp3') && p.pedidos.some((u) => u.startsWith('sons/m-')), p.pedidos.join());
});

test('com a música em zero, nenhuma música baixa', () => {
  const p = comAudio(); p.jogo.som.muda({ musica: 0 }); p.toca(); p.jogo.vai('capitulos');
  assert.deepEqual(p.pedidos.filter((u) => u.includes('/m-')), []);
});

test('se nenhum arquivo carregar, o jogo segue igual', async () => {
  const p = comAudio({}, { falha: true }); p.toca();
  p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); p.quadros(200); await new Promise((r) => setTimeout(r, 20)); p.quadros(50);
  assert.deepEqual(p.erros, []); assert.ok(p.conta(3) > 20, 'a água continua caindo');
});

test('Opções muda os dois volumes, guarda, e o botão de silenciar volta como estava', () => {
  const p = comAudio(), { w, jogo } = p, d = w.document, m = d.getElementById('v-musica'), f = d.getElementById('v-efeitos');
  jogo.vai('menu'); d.getElementById('abreop').click(); assert.equal(d.body.dataset.tela, 'opcoes');
  m.value = 35; m.dispatchEvent(new w.Event('input')); f.value = 0; f.dispatchEvent(new w.Event('input'));
  assert.deepEqual({ ...jogo.som.volumes() }, { musica: 0.35, efeitos: 0, mudo: false });
  assert.deepEqual(JSON.parse(w.localStorage.getItem('elementos:som')), { musica: 0.35, efeitos: 0, mudo: false });
  assert.equal(m.getAttribute('aria-valuetext'), '35%'); assert.equal(f.getAttribute('aria-valuetext'), 'Sem efeitos');
  for (const b of d.querySelectorAll('.mudo')) assert.equal(b.textContent, 'Com som');   // com nome desde a abertura
  const b = d.querySelector('header .mudo'); assert.equal(b.textContent, 'Com som');
  b.click(); assert.equal(b.textContent, 'Sem som'); assert.equal(jogo.som.volumes().mudo, true); assert.equal(d.getElementById('calado').hidden, false);
  b.click(); assert.deepEqual({ ...jogo.som.volumes() }, { musica: 0.35, efeitos: 0, mudo: false });
  d.getElementById('abrecred').click(); assert.equal(d.body.dataset.tela, 'creditos'); assert.match(d.getElementById('lista').textContent, /Vítor Silvério Rodrigues.*Claude, da Anthropic/s);
  d.getElementById('voltar').click(); assert.equal(d.body.dataset.tela, 'opcoes'); d.getElementById('voltar').click(); assert.equal(d.body.dataset.tela, 'menu');
});

test('todo som contínuo toca de algum lugar: do jogo ou de um arquivo que existe', async () => {
  const p = comAudio(), { som } = p.jogo; p.toca(); await new Promise((r) => setTimeout(r, 5)); const nomes = [...HTML.match(/const GANHO=\{([^}]*)\}/)[1].matchAll(/(\w+):/g)].map((m) => m[1]);
  assert.ok(nomes.length >= 20); assert.deepEqual([...HTML.matchAll(/som\.nivel\('([a-z]+)'/g)].map((m) => m[1]).filter((n) => !nomes.includes(n)), [], 'som pedido sem volume');
  p.pedidos.length = 0; for (const n of nomes) som.nivel(n, 0.5, 0.5);
  assert.deepEqual(p.pedidos.filter((u) => !existsSync(new URL(u.replace('sons/', ''), PASTA))), []); assert.deepEqual(p.erros, []);
});

test('todo arquivo de som tem crédito e é usado, e todo som usado existe', () => {
  const arquivos = readdirSync(PASTA).filter((n) => n.endsWith('.mp3')).map((n) => n.slice(0, -4)), creditos = readFileSync(new URL('CREDITOS.md', PASTA), 'utf8');
  for (const n of arquivos) { assert.ok(creditos.includes(`${n}.mp3`), `${n} sem crédito`); assert.ok(new RegExp(`['"{,]${n}['":]`).test(HTML), `${n} não é usado`); }
  for (const [, n] of HTML.matchAll(/'(m-[a-z]+)'/g)) assert.ok(existsSync(new URL(`${n}.mp3`, PASTA)), n);
});

test('toda fase tem música, mesmo capítulo que ainda não está na tabela', () => {
  const p = comAudio(); p.toca();
  for (const c of p.jogo.CAPITULOS) for (const f of c.fases) { p.jogo.vai('fase', f); assert.ok(p.jogo.som.lista.length, `${c.id} ${f.nome}`); }
});

// um tocador de mentira que anda, para, cai e volta quando o teste manda
function comTocador() {
  const p = comAudio(), { w } = p, tocadores = []; let agora = 0;
  w.Audio = class { constructor(u) { this.u = u; this.paused = true; this.ended = false; this.currentTime = 0; this.pedidos = 0; tocadores.push(this); } play() { this.pedidos++; if (!this.recusa) this.paused = false; return this.recusa ? Promise.reject(new Error('não')) : Promise.resolve(); } pause() { this.paused = true; } removeAttribute() {} load() {} };
  const marcados = []; w.setTimeout = (f, ms) => { marcados.push({ f, em: agora + (ms || 0) }); return marcados.length; }; w.clearTimeout = (k) => { if (marcados[k - 1]) marcados[k - 1].f = null; };
  Object.defineProperty(w.performance, 'now', { value: () => agora, configurable: true });
  const passa = (s, anda = true) => { for (let k = 0; k < s * 10; k++) { agora += 100; const t = tocadores.at(-1); if (anda && t && !t.paused) t.currentTime += 0.1; for (const m of marcados) if (m.f && m.em <= agora) { const f = m.f; m.f = null; f(); } p.jogo.som.vigia(); } };
  return { ...p, tocadores, passa };
}
test('entre duas músicas o silêncio é curto', () => {
  const p = comTocador(); p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); p.toca(); p.passa(20); const t = p.tocadores; assert.equal(t.length, 1);
  t[0].ended = true; t[0].paused = true; t[0].onended(); p.passa(3.2); assert.equal(t.length, 2, 'a próxima veio em até 3 segundos');
});
test('se o celular pausa a música, ela volta sozinha', () => {
  const p = comTocador(); p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); p.toca(); p.passa(20); const [t] = p.tocadores;
  t.paused = true; p.passa(1.2); assert.equal(t.paused, false); assert.equal(p.tocadores.length, 1, 'a mesma música, de onde parou');
  p.jogo.som.muda({ mudo: true }); p.passa(1); assert.equal(t.paused, true); p.passa(30); assert.equal(t.paused, true, 'sem som, ela não insiste');
});
test('música que trava ou não carrega dá lugar à próxima, sem insistir demais', () => {
  const p = comTocador(); p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa')); p.toca(); p.passa(20); const t = p.tocadores;
  p.passa(16, false); assert.equal(t.length, 2, 'travou no meio: a próxima vem em uns 14 segundos');
  t[1].onerror(); p.passa(5); assert.equal(t.length, 3, 'erro: 4 segundos, e não dois minutos');
  for (let k = 0; k < 6; k++) { t.at(-1).onerror?.(); p.passa(31, false); } assert.ok(t.length <= 10, `sem rede, ${t.length} tentativas`);
});
