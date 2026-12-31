// As surpresas dos menus são só enfeite. Quem procura como se acha cada uma: catalogo/surpresas.json conta.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre } from './pagina.js';

const LUGARES = { janela: [320, 551], logo: [5, 6, 310, 70.5], jogar: [16, 242, 216, 77], vercap: [16, 333, 138, 104], abrebest: [165, 333, 138, 104], abreop: [16, 448, 138, 92], livre: [165, 448, 138, 92] };
const menu = (o) => { const p = abre({ lugares: LUGARES, ...o }); p.$ = (id) => p.w.document.getElementById(id); p.s = p.jogo.surpresas; p.quadros(5); p.dita = () => p.$('fala').textContent; return p; };
const toca = (p, e, x, y) => e.dispatchEvent(new p.w.MouseEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x, clientY: y }));
const escreve = (p, l) => { for (const key of l) p.w.dispatchEvent(new p.w.KeyboardEvent('keydown', { key })); };
const cena = ({ jogo }) => Buffer.from(jogo.mat).toString('base64');

test('o logo se solta no terceiro toque, cai sobre os botões sem entrar neles, e volta inteiro', () => {
  const p = menu();
  toca(p, p.$('logo'), 100, 40); toca(p, p.$('logo'), 100, 40); assert.equal(p.s.queda, null);
  toca(p, p.$('logo'), 100, 40); assert.ok(p.s.queda); assert.ok(p.dita());
  const G = p.s.queda.graos, casa = G.map((o) => [o.x, o.y]).join(), c = 310 / 176; assert.ok(G.length > 1500);
  p.quadros(300);
  assert.equal(new Set(G.map((o) => o.y * 1e4 + o.x)).size, G.length, 'dois grãos no mesmo lugar');
  const x0 = parseFloat(p.$('solto').style.left), dentro = G.filter((o) => { const x = x0 + (o.x + 0.5) * c, y = (o.y + 0.5) * c; return x > 45 && x < 200 && y > 246 && y < 315; });
  assert.equal(dentro.length, 0, 'grão dentro do botão'); assert.ok(G.filter((o) => (o.y + 1) * c > 200).length > G.length * 0.7, 'as letras não caíram');
  p.quadros(125); assert.ok(p.s.queda); p.quadros(75); assert.equal(G.map((o) => [o.hx, o.hy]).join(), casa);
  p.quadros(60); assert.equal(p.s.queda, null); assert.equal(p.$('solto').style.display, 'none'); assert.equal(p.$('logo').style.opacity, ''); assert.deepEqual(p.erros, []);
});

test('sair do início no meio da queda desfaz tudo na hora, e o botão tocado funciona', () => {
  const p = menu(); assert.ok(p.s.soltaLogo()); p.quadros(100); p.botao('abreop');
  assert.equal(p.w.document.body.dataset.tela, 'opcoes'); assert.equal(p.s.queda, null); assert.equal(p.$('solto').style.display, 'none'); assert.equal(p.$('logo').style.opacity, '');
  assert.equal(p.s.soltaLogo(), false); p.quadros(20); assert.deepEqual(p.erros, []);
});

test('cada toque no céu liga mais uma estrela até o desenho fechar, e os desenhos se revezam', () => {
  const p = menu(), nomes = [];
  for (let k = 0; k < 6; k++) {
    for (let q = 0; q < 12 && !p.s.ceu?.pronto; q++) toca(p, p.$('palco'), 200, 130);
    const { nome, P, s } = p.s.ceu; nomes.push(nome); assert.ok(s.querySelectorAll('line').length >= P.length - 1); assert.equal(s.getAttribute('aria-hidden'), 'true'); assert.ok(p.dita().length > 10);
    for (const [x, y] of P) assert.ok(x >= 0 && x <= 320 && y > 76 && y < 242, `${nome}: estrela fora do céu`);
    p.botao('abreop'); assert.equal(p.s.ceu, null); assert.equal(p.$('ceu').children.length, 0); p.jogo.vai('menu');
  }
  assert.equal(new Set(nomes).size, 6);
  toca(p, p.$('jogar'), 100, 280); toca(p, p.$('palco'), 100, 20); assert.equal(p.s.ceu, null, 'botão e logo não são céu'); assert.deepEqual(p.erros, []);
});

test('parada num menu, a caverna adormece, depois para de desenhar, e acorda no primeiro toque, que vale', () => {
  const p = menu(), b = p.w.document.body; Object.defineProperty(p.w.document, 'hidden', { value: false });
  // o relógio dos quadros é o do teste: anda até passar a hora
  const n0 = p.simples; p.quadros(120); const cheio = p.simples - n0;
  p.quadros(460, 100); assert.ok(b.hasAttribute('data-sono')); assert.equal(p.s.sono, 1);
  const n1 = p.simples; p.quadros(120); const cochilo = p.simples - n1; assert.ok(cochilo < cheio * 0.4, `${cochilo} de ${cheio}`);
  p.quadros(1100, 100); assert.equal(p.s.sono, 2); const n2 = p.simples; p.quadros(200); assert.equal(p.simples, n2, 'dormindo ainda desenha');
  p.w.dispatchEvent(new p.w.Event('pointerdown')); p.botao('abreop'); assert.ok(!b.hasAttribute('data-sono')); assert.equal(b.dataset.tela, 'opcoes'); assert.deepEqual(p.erros, []);
});

test('nas fases e no modo livre a caverna não adormece', () => {
  const p = menu(); Object.defineProperty(p.w.document, 'hidden', { value: false });
  for (const vai of [() => p.jogo.vai('livre'), () => p.jogo.vai('fase', p.jogo.acha('agua', 'Rampa'))]) { vai(); p.quadros(700, 100); assert.equal(p.s.sono, 0); }
});

test('com menos movimento: nada cai, as letras só trocam de material e voltam', () => {
  const p = menu({ parado: true }); assert.ok(p.s.soltaLogo()); assert.equal(p.s.queda.graos, undefined); assert.notEqual(p.$('solto').style.display, 'block');
  p.jogo.vai('opcoes'); assert.equal(p.s.queda, null); p.quadros(5); assert.deepEqual(p.erros, []);
});

test('pelo teclado também se acha, e nada disso aparece para o leitor de tela antes da hora', () => {
  const p = menu(); for (const id of ['sono', 'solto', 'ceu']) assert.equal(p.$(id).getAttribute('aria-hidden'), 'true');
  escreve(p, 'estrela'); assert.ok(p.s.ceu.pronto); p.jogo.vai('opcoes'); escreve(p, 'elementos'); assert.equal(p.s.queda, null); p.jogo.vai('menu'); escreve(p, 'Elementos'); assert.ok(p.s.queda);
});

/* as imagens das telas dos capítulos; o toque de verdade acorda a caverna, e `imagem` faz o mesmo */
const imagem = (p, id) => { p.w.dispatchEvent(new p.w.Event('pointerdown')); p.jogo.vai('capitulo', p.jogo.CAPITULOS.find((c) => c.id === id)); p.quadros(30); return p.s.imagem; };
const visivel = (o) => { const p = menu(o); Object.defineProperty(p.w.document, 'hidden', { value: false }); return p; };
const foto = (v) => Buffer.from(v.u.buffer.slice(0)).toString('base64');

test('a imagem de todo capítulo é um botão com nome, reage ao toque e depois sossega', () => {
  const p = visivel(), ids = p.jogo.CAPITULOS.map((c) => c.id);
  for (const id of ids) {
    let v = imagem(p, id); assert.equal(p.$('cenario').tagName, 'BUTTON'); assert.ok(p.$('cenario').getAttribute('aria-label').includes(p.jogo.CAPITULOS.find((c) => c.id === id).nome));
    v.t = 100; p.s.cutuca(50, 30); p.quadros(10); const com = foto(v), n = v.t;
    v = imagem(p, id); v.t = 100; while (v.t < n) p.quadros(1); assert.notEqual(foto(v), com, `${id}: não reagiu`);
    p.s.cutuca(50, 30); p.quadros(900); assert.equal(v.po.length, 0); assert.ok(!v.raio && !v.tine && !v.bolha); assert.deepEqual(p.erros, []);
  }
});

test('quem insiste nas imagens acha o que há nelas, pelo dedo e pelo teclado', () => {
  const p = visivel(); let v = imagem(p, 'agua');
  for (let k = 0; k < 3; k++) p.s.cutuca(40, 40); assert.ok(v.sombra); p.quadros(150); assert.equal(v.salto, undefined); p.s.cutuca(); assert.ok(v.salto); assert.match(p.dita(), /baleia/i); p.quadros(400); assert.equal(v.salto, null);
  v = imagem(p, 'fogo'); p.s.cutuca(60, 30); p.quadros(300); assert.ok(!v.bicho); for (let k = 0; k < 7; k++) { p.s.cutuca(60, 30); p.quadros(8); } assert.ok(v.bicho); assert.match(p.dita(), /drag/i); p.quadros(600); assert.equal(v.bicho, null);
  v = imagem(p, 'eletricidade'); p.s.cutuca(5, 5); assert.ok(!v.escuro); p.s.cutuca(88, 23); assert.ok(v.escuro); p.quadros(120); p.s.cutuca(88, 5); assert.ok(!v.gato); p.s.cutuca(); assert.ok(v.gato); assert.match(p.dita(), /gato/i); p.quadros(700); assert.equal(v.gato, null); assert.ok(!v.escuro);
  v = imagem(p, 'vento'); p.s.cutuca(5, 5); assert.ok(!v.voo); for (let k = 0; k < 6; k++) p.s.cutuca(); assert.ok(v.voo); p.quadros(1000); assert.ok(!v.voo); assert.equal(v.sobe, 0);
  assert.deepEqual(p.erros, []);
});

test('a imagem não prende a rolagem, e com menos movimento a reação é um quadro parado', async () => {
  const p = visivel(), b = p.$('cenario'); let v = imagem(p, 'planta');
  for (const n of ['pointerdown', 'touchstart']) { const e = new p.w.Event(n, { bubbles: true, cancelable: true }); b.dispatchEvent(e); assert.ok(!e.defaultPrevented, n); } assert.equal(v.po, undefined);
  b.click(); assert.ok(v.po.length);
  const q = visivel({ parado: true }); for (const { id } of q.jogo.CAPITULOS) { v = imagem(q, id); const antes = foto(v), t = v.t; for (let k = 0; k < 8; k++) q.s.cutuca(); assert.notEqual(foto(v), antes, id); assert.ok(v.t <= t + 420, 'anda sozinha'); const n = v.t; q.quadros(60); assert.equal(v.t, n, 'parada, não desenha'); }
  assert.deepEqual(q.erros, []);
});
