// O menu do modo livre: tudo o que existe, por grupo, e o que cada coisa faz na mão da pessoa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { abre, livre } from './pagina.js';
import { toque, risco, nova, falhas, sabeTudo } from './criar.js';

const catalogo = JSON.parse(readFileSync(new URL('../catalogo/elementos.json', import.meta.url), 'utf8'));
const lista = (p) => [...p.jogo.livre.gruposL()].flatMap(([, l]) => [...l]);   // cópias: o que vem da página é de outro mundo, e o assert estranha
const nomes = (p) => lista(p).map((a) => a.n);
const objs = (p, t) => [...p.jogo.livre.objs].filter((o) => o.t === t);
const vazia = (p) => p.jogo.mat.every((m) => !m) && !p.jogo.livre.objs.length && !p.jogo.comps.some(Boolean) && !p.jogo.plantas.length && !p.jogo.metal.pecas.length && !p.jogo.nuvens.length;

test('todo material, ferramenta e componente do jogo está no menu, no grupo do Bestiário', () => {
  // estes não se põem: nascem de outra coisa
  const nascem = ['vapor', 'nuvem', 'planta', 'brasa', 'fumaca', 'cinza', 'faisca', 'surpresa-eletricidade', 'vento', 'cores', 'pedregulho', 'pressao', 'surpresa-forca'];
  const fora = catalogo.filter((e) => e.situacao === 'no jogo' && !e.livre).map((e) => e.id);
  assert.deepEqual(fora, nascem, 'elemento novo precisa do campo "livre" em catalogo/elementos.json, ou entrar nesta lista');
  const p = nova(); sabeTudo(p);
  for (const [c, l] of p.jogo.livre.gruposL()) for (const a of l) assert.equal(a.e.g, c.id);
  const ids = new Set(lista(p).map((a) => a.e.id));
  assert.deepEqual(catalogo.filter((e) => e.livre && !ids.has(e.id)).map((e) => e.id), [], 'o menu não entendeu o campo "livre"');
  assert.equal(new Set(nomes(p)).size, nomes(p).length, 'dois com o mesmo nome');
});

test('o que é surpresa só entra no menu depois de descoberto', () => {
  const p = nova(), segredos = catalogo.filter((e) => e.surpresa).map((e) => e.id), no = (p) => lista(p).map((a) => a.e.id).filter((id) => segredos.includes(id));
  assert.deepEqual(no(p), []);
  p.jogo.placar.anota('e', ['surpresa-fogo']); assert.deepEqual(no(p), ['surpresa-fogo']);
  // quem já jogava tinha um deles na paleta, e não o perde
  const antigo = livre({ guardado: { 'elementos:agua': {} } }); assert.deepEqual(no(antigo), ['surpresa-planta']);
  const depois = livre({ guardado: { 'elementos:livre': { antiga: false }, 'elementos:agua': {} } }); assert.deepEqual(no(depois), []);
});

test('cada coisa do menu entra com um toque ou com um traço tremido, e Apagar tira tudo', () => {
  const quietas = ['Cavar', 'Cortar', 'Soprar', 'Entalhar', 'Esfriar'];
  for (const semente of [1, 2]) {
    const p = nova(semente); sabeTudo(p);
    for (const nome of nomes(p)) {
      const { H } = p.jogo; p.botao('limpar');
      const treme = Array.from({ length: 24 }, (_, k) => [40 + k * 4 + Math.sin(k * 2.3 + semente) * 2.5, H / 2 + Math.cos(k * 3.1) * 2.5]);
      if (semente === 1) toque(p, nome, 88, H - 30); else risco(p, nome, treme);
      if (!quietas.includes(nome) && !(nome === 'Espelho' && semente === 1)) assert.ok(!vazia(p) || p.jogo.np || p.jogo.sementes.length, `${nome} não pôs nada`);
      p.quadros(12); assert.deepEqual(falhas(p), [], nome);
      p.usa('Apagar'); for (let v = 0; v < 4 && !vazia(p); v++) for (let y = 2; y < H; y += 9) { p.ev('pointerdown', 0, y); p.ev('pointermove', 175, y); p.ev('pointerup', 175, y); }
      const { mat } = p.jogo, sobrou = [...new Set(mat)].filter((m) => m && ![5, 6, 7, 8, 3].includes(m));   // fogo e fumaça ainda se mexem
      assert.deepEqual([sobrou, [...p.jogo.livre.objs].map((o) => o.t), p.jogo.comps.filter(Boolean).length, p.jogo.metal.pecas.length, p.jogo.luz.espelhos.length], [[], [], 0, 0, 0], `Apagar deixou ${nome}`);
      assert.deepEqual(falhas(p), [], `Apagar ${nome}`);
    }
  }
});

test('o traço tremido de um sólido sai da espessura do traço firme', () => {
  const conta = (tremor) => { const p = nova(), H = p.jogo.H; risco(p, 'Rocha rachada', Array.from({ length: 60 }, (_, k) => [20 + k * 2, H / 2 + (k % 2 ? tremor : -tremor)])); return p.conta(23); };
  const firme = conta(0), tremido = conta(1); assert.ok(tremido < firme * 1.25, `${firme} e ${tremido}`);
});

test('o que tem lugar muda de lugar, aponta para onde o dedo arrasta e sai pela borda', () => {
  const p = nova(), { H } = p.jogo;
  toque(p, 'Sino', 60, 60); p.usa('Sino'); p.traco([[60, 66], [120, 100]]); assert.deepEqual(objs(p, 'sino').map((o) => o.x), [120]);
  p.ev('pointerdown', 120, 106); p.ev('pointermove', 200, 106); p.ev('pointerup', 200, 106); assert.equal(objs(p, 'sino').length, 0);
  toque(p, 'Facho de luz', 88, 100); p.usa('Facho de luz'); p.traco([[88, 100], [88, 40]]); assert.equal(objs(p, 'facho')[0].g, 90);
  p.traco([[88, 100], [150, 101]]); assert.equal(objs(p, 'facho')[0].g, 0, 'perto da linha reta ele se ajeita');
  toque(p, 'Respiradouro', 30, H / 2); p.usa('Respiradouro'); p.traco([[30, H / 2], [60, H / 2 - 28]]); assert.equal(objs(p, 'respiro')[0].g, 45);
  assert.deepEqual(falhas(p), []);
});

test('flor, fogueira e fenda vivem sem fase', () => {
  const p = nova(), { H } = p.jogo;
  toque(p, 'Flor de vaso', 40, H - 40); p.quadros(80); const flor = objs(p, 'flor')[0]; assert.ok(flor.y === H - 1, 'a flor não pousou');
  risco(p, 'Parede', [[20, H - 1], [20, H - 24]]); risco(p, 'Parede', [[60, H - 1], [60, H - 24]]);
  p.usa('Água'); for (let k = 0; k < 6; k++) { p.ev('pointerdown', 40, H - 60); p.quadros(20); p.ev('pointerup', 40, H - 60); p.quadros(120); }
  assert.ok(flor.b >= 60, `bebeu ${flor.b}`);
  p.botao('limpar'); toque(p, 'Fogueira', 120, H - 30); p.quadros(80);   // a água que sobrou da flor apagaria o fogo assert.equal(objs(p, 'fogueira')[0].acesa, 0);
  p.usa('Fogo'); p.ev('pointerdown', 120, H - 8); p.quadros(60); p.ev('pointerup', 120, H - 8); p.quadros(300); assert.equal(objs(p, 'fogueira')[0].acesa, 1); assert.ok(p.conta(5) > 5);
  toque(p, 'Fenda que pinga', 150, 20); p.quadros(200); assert.ok(p.conta(38) > 50); assert.deepEqual(falhas(p), []);
});

test('cada coisa tem um máximo, e o jogo avisa quando chega nele', () => {
  const p = nova(), { TETO, OBJ } = p.jogo.livre, { H } = p.jogo;
  for (let k = 0; k < 60; k++) toque(p, 'Pilha', 13 + (k % 6) * 29, 10 + ((k / 6) | 0) * 16); assert.ok(p.jogo.comps.filter(Boolean).length <= TETO.pecas);
  p.botao('limpar'); for (let k = 0; k < 12; k++) toque(p, 'Sino', 12 + (k % 6) * 28, 20 + ((k / 6) | 0) * 40);
  assert.equal(objs(p, 'sino').length, OBJ.sino.teto); assert.match(p.w.document.getElementById('dica').textContent, /máximo/);
  p.botao('limpar'); for (let k = 0; k < 40; k++) toque(p, 'Semente', 5 + k * 4, H - 5); assert.ok(p.jogo.sementes.length <= TETO.sementes);
});

// fechar desfaz a entrada do histórico, e isso chega depois: numa máquina ocupada, bem depois. Por isso `espera` olha o histórico
test('o menu abre por cima, fecha com Fechar, com Esc, com um toque fora e com o Voltar do aparelho', async () => {
  const p = nova(), d = p.w.document, g = d.getElementById('gaveta'), dorme = (ms) => new Promise((ok) => setTimeout(ok, ms)), espera = async () => { for (let k = 0; k < 100 && p.w.history.state?.f; k++) await dorme(10); await dorme(30); }, abre_ = async () => { await espera(); d.getElementById('abremenu').click(); assert.equal(g.hidden, false); assert.equal(d.getElementById('palco').inert, true); };
  await abre_(); g.querySelector('.fecha').click(); assert.equal(g.hidden, true); assert.equal(d.getElementById('palco').inert, false);
  await abre_(); p.w.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Escape' })); assert.equal(g.hidden, true);
  await abre_(); d.getElementById('fundo').click(); assert.equal(g.hidden, true);
  await abre_(); p.w.dispatchEvent(new p.w.PopStateEvent('popstate', { state: { nivel: 1, m: 'livre' } })); assert.equal(g.hidden, true); assert.equal(d.body.dataset.tela, 'livre');
  await abre_(); p.jogo.vai('menu'); assert.equal(g.hidden, true); assert.equal(d.getElementById('menu').inert, false);
  assert.deepEqual(falhas(p), []);
});

test('o que se usou por último fica na barra, com Menu numa ponta e Apagar na outra', () => {
  const p = nova(), barra = () => [...p.w.document.querySelectorAll('#paleta button')].map((b) => b.textContent);
  p.usa('Prego'); const b = barra(); assert.deepEqual([b[0], b[1], b.at(-1)], ['Menu', 'Prego', 'Apagar']);
  p.usa('Água'); assert.deepEqual(barra(), b, 'escolher na barra não muda a ordem');
});

test('a criação fica guardada no aparelho e volta com a pessoa', () => {
  const p = nova(); risco(p, 'Terra', [[20, 100], [120, 100]]); toque(p, 'Sino', 60, 60); const n = p.conta(24);
  p.jogo.vai('menu'); p.jogo.vai('livre'); assert.equal(p.conta(24), n); assert.equal(objs(p, 'sino').length, 1);
  const guardado = { 'elementos:livre': JSON.parse(p.w.localStorage.getItem('elementos:livre')) };
  const q = abre({ largura: 320, altura: 390, guardado }); q.jogo.vai('livre'); assert.equal(q.conta(24), n);
  q.botao('limpar'); q.jogo.vai('menu'); q.jogo.vai('livre'); assert.ok(q.jogo.comps.length === 3, 'depois de Limpar, volta a cena de abertura');
  assert.deepEqual([...falhas(p), ...falhas(q)], []);
});
