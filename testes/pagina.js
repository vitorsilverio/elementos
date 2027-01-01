// Abre a página num DOM simulado (jsdom), com sorteio repetível, relógio manual e toques de mentira.
// Não é um navegador: serve para conferir as regras do jogo, não a aparência nem a fluidez.
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const HTML = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');

function sorteio(semente) {
  let a = semente * 7919 + 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function abre({ largura = 400, altura = 570, semente = 1, parado = false, lume = false, placa = {}, guardado = {}, lugares = {}, idiomas = ['pt-BR'] } = {}) {
  const erros = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => erros.push(e.detail || e.message));
  vc.on('error', (...a) => erros.push(a));
  let fila = [], cor = 0, simples = 0, t = 0;
  const area = { altura, largura };
  const dom = new JSDOM(HTML, {
    runScripts: 'dangerously', url: 'https://exemplo.test/', virtualConsole: vc,
    beforeParse(w) {
      Object.defineProperty(w.navigator, 'languages', { value: idiomas });   // os idiomas do aparelho, na ordem de preferência
      w.Math.random = sorteio(semente);
      for (const [k, v] of Object.entries(guardado)) w.localStorage.setItem(k, JSON.stringify(v));   // o que o aparelho já tinha salvo
      if (parado) w.matchMedia = () => ({ matches: true });   // aparelho com movimento reduzido
      w.requestAnimationFrame = (f) => fila.push(f);
      w.performance.now = () => t;   // um relógio só: o dos quadros
      w.ResizeObserver = class { observe() {} };
      // placa de vídeo de mentira: aceita tudo e não desenha nada. `placa` troca uma função, para imitar defeito
      const boa = { getAttribLocation: () => 0, isContextLost: () => false, FRAMEBUFFER_COMPLETE: 1, checkFramebufferStatus: () => 1, getError: () => 0, readPixels: (x, y, l, a, f, t, d) => w.jogo?.lume.pede ? d.set(w.jogo.lume.pede) : d.fill(40 + (cor += 37) % 200) };
      const gl = new Proxy({}, { get: (o, k) => placa[k] ?? boa[k] ?? (() => ({})) });
      w.HTMLCanvasElement.prototype.getContext = (tipo) => (tipo === 'webgl' ? (lume ? gl : null) : new Proxy({
        createImageData: (a, b) => ({ data: new w.Uint8ClampedArray(a * b * 4) }), putImageData() { simples++; },
      }, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {} })) }));
      w.HTMLElement.prototype.getBoundingClientRect = function () {
        if (this.id === 'palco') return { left: 0, top: 56, width: area.largura, height: area.altura };
        const l = parseFloat(this.style.width) || area.largura;
        if (this.id === 'tela') return { left: (area.largura - l) / 2, top: 56, width: l, height: area.altura };
        const [x, y, a, b] = lugares[this.id] || [0, 0, 0, 0];   // onde o teste diz que o elemento está
        return { left: x, top: y, width: a, height: b, right: x + a, bottom: y + b };
      };
      if (lugares.janela) for (const [k, v] of Object.entries({ innerWidth: lugares.janela[0], innerHeight: lugares.janela[1] })) Object.defineProperty(w, k, { value: v });
      w.HTMLElement.prototype.setPointerCapture = () => {};
    },
  });
  const w = dom.window, jogo = w.jogo, tela = w.document.getElementById('tela');
  const p = { w, jogo, erros, area, get simples() { return simples; } };   // quadros da pintura simples
  p.quadros = (n, dt = 16.67) => { while (n-- > 0) { t += dt; const f = fila; fila = []; for (const g of f) g(t); } };
  p.ev = (tipo, x, y, id = 1) => {
    const r = tela.getBoundingClientRect();
    const e = new w.MouseEvent(tipo, { bubbles: true, cancelable: true, clientX: r.left + (x / jogo.W) * r.width, clientY: r.top + (y / jogo.H) * r.height });
    Object.defineProperty(e, 'pointerId', { value: id });
    tela.dispatchEvent(e);
  };
  p.traco = (pts, id = 1, passo = 6) => {
    p.ev('pointerdown', ...pts[0], id);
    for (let k = 1; k < pts.length; k++) {
      const [a, b] = pts[k - 1], [c, d] = pts[k], n = Math.ceil(Math.hypot(c - a, d - b) / passo);
      for (let q = 1; q <= n; q++) { p.ev('pointermove', a + ((c - a) * q) / n, b + ((d - b) * q) / n, id); p.quadros(1); }
    }
    p.ev('pointerup', ...pts.at(-1), id);
  };
  const Tr = w.eval('Tr');   // os testes chamam tudo pelo nome em português, também no jogo em inglês
  p.usa = (nome) => {
    let b = [...w.document.querySelectorAll('#paleta button')].find((b) => b.textContent === Tr(nome));
    if (!b && w.document.body.dataset.tela === 'livre') {   // no modo livre, o que não está na barra está no menu, no grupo dele
      const g = jogo.livre.gruposL().find(([, l]) => l.some((a) => a.n === nome));
      if (g) { p.botao('abremenu'); p.botao(`g-${g[0].id}`); b = [...w.document.querySelectorAll('#acoes button')].find((b) => b.textContent === Tr(nome)); }
    }
    if (!b) throw new Error(`não há ${nome} na paleta`);
    b.click();
  };
  p.solta = (nome, x, y) => { p.usa(nome); p.ev('pointerdown', x, y); p.quadros(2); p.ev('pointerup', x, y); };
  p.botao = (id) => w.document.getElementById(id).click();
  p.conta = (m) => { let n = 0; for (const v of jogo.mat) if (v === m) n++; return n; };
  return p;
}

export function livre(opcoes) {
  const p = abre(opcoes);
  p.jogo.vai('livre'); p.quadros(2); p.botao('limpar'); p.quadros(2);
  return p;
}

// Nas fases as medidas são contadas a partir do chão, como no código da página. A fase é o id do capítulo e o nome dela, que não muda quando a ordem muda.
export function fase(cap, n, opcoes) {
  const p = abre(opcoes), { jogo } = p, Y = (h) => jogo.H - 1 - h;
  jogo.vai('fase', jogo.acha(cap, n)); p.quadros(1);
  const { traco } = p;
  p.t = (pts, passo) => traco(pts.map(([x, h]) => [x, Y(h)]), 1, passo);
  p.segura = (x, h, q) => { p.ev('pointerdown', x, Y(h)); p.quadros(q); p.ev('pointerup', x, Y(h)); };
  p.peca = (x, h, de = [x, h]) => { p.ev('pointerdown', de[0], Y(de[1])); p.ev('pointermove', x, Y(h)); p.quadros(2); p.ev('pointerup', x, Y(h)); };
  p.ate = (max) => { while (max-- > 0 && !jogo.J.fim) p.quadros(1); return jogo.J.fim || 'segue'; };
  return p;
}
