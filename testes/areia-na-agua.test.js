// A areia afunda, e a água que ela desloca sobe em volta, não embaixo do jorro.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase, livre } from './pagina.js';

const PAREDE = 1, AREIA = 2, AGUA = 3, CINZA = 15;
const media = (l) => l.reduce((s, v) => s + v, 0) / l.length;
const aguas = (p) => p.conta(AGUA) + [...p.jogo.pm.subarray(0, p.jogo.np)].filter((m) => m === AGUA).length;
function alturas({ jogo }, x0, x1) {        // altura da água mais alta de cada coluna
  const { W, H, mat } = jogo, v = [];
  for (let x = x0; x <= x1; x++) { let y = 0; while (y < H - 1 && mat[y * W + x] !== AGUA) y++; v.push(H - 1 - y); }
  return v;
}

// Até onde a coluna está cheia, de água ou de areia, sem vão: não pode ser a altura da água somada à da areia.
// Em 48 quedas, o pico de um quadro foi de 1,8 a 3; com o defeito, de 5,7 a 12,7.
function cheio({ jogo }, x0, x1) {
  const { W, H, mat } = jogo, v = [];
  for (let x = x0; x <= x1; x++) { let y = H - 1; while (y > 0 && mat[y * W + x]) y--; v.push(H - 1 - y); }
  return v;
}

function despeja(p, { x0, x1, xc, y, gotas }) {
  const antes = aguas(p), nivel = media(alturas(p, x0, x1)), morro = [], soma = [];
  gotas(true);
  for (let k = 0; k < 120; k++) {
    p.quadros(1);
    const v = alturas(p, x0, x1), perto = (_, q) => Math.abs(q + x0 - xc) <= 5, n = media(v.filter((_, q) => Math.abs(q + x0 - xc) > 9));
    morro.push(media(v.filter(perto)) - n); soma.push(media(cheio(p, x0, x1).filter(perto)) - n);
  }
  gotas(false); p.quadros(240);
  const v = alturas(p, x0, x1);
  return { morro: Math.max(...morro), morroMedio: media(morro), soma: Math.max(...soma), desnivel: Math.max(...v) - Math.min(...v), subiu: media(v) - nivel, sumiu: antes - aguas(p) };
}

for (const [nome, x0, x1, xc] of [['largo', 6, 68, 36], ['estreito', 105, 127, 116]]) {
  for (const semente of [1, 2, 3]) {
    test(`agua 3, poço ${nome}: a areia afunda e o nível sobe por igual (semente ${semente})`, () => {
      const p = fase('agua', 'Poços', { semente }), { jogo } = p, y = jogo.H - 1 - 112;
      p.usa('Areia');
      const r = despeja(p, { x0, x1, xc, gotas: (liga) => p.ev(liga ? 'pointerdown' : 'pointerup', xc, y) });
      const areia = p.conta(AREIA);
      assert.ok(areia > 200, `só ${areia} de areia`);
      assert.ok(r.morroMedio < 1, `a água fica ${r.morroMedio.toFixed(1)} mais alta onde a areia cai`);
      assert.ok(r.morro < 2, `a água chega a ficar ${r.morro.toFixed(1)} mais alta onde a areia cai`);
      assert.ok(r.soma < 4, `areia e água somadas passam ${r.soma.toFixed(1)} do nível em volta`);
      assert.ok(r.desnivel <= 2, `desnível de ${r.desnivel}`);
      assert.ok(Math.abs(r.subiu - areia / (x1 - x0 + 1)) < 1.5, `subiu ${r.subiu.toFixed(1)} com ${areia} de areia`);
      assert.equal(r.sumiu, 0);
      // nenhum grão boia: em cima de cada um que tem água embaixo não sobra areia parada
      const { mat, W, H } = jogo; let boia = 0;
      for (let i = 0; i < W * (H - 1); i++) if (mat[i] === AREIA && mat[i + W] === AGUA) boia++;
      assert.equal(boia, 0);
    });
  }
}

test('entulho que cai na água também afunda sem erguer coluna', () => {
  const p = livre({ semente: 4 }), { jogo } = p, { W, H } = jogo, poe = (x, y, m) => jogo.poe(y * W + x, m, 0);
  for (let y = H - 60; y < H; y++) { poe(40, y, PAREDE); poe(110, y, PAREDE); if (y > H - 41) for (let x = 41; x < 110; x++) poe(x, y, AGUA); }
  let cai = false; const passo = p.quadros;
  p.quadros = (n) => { while (n-- > 0) { if (cai) for (let x = 70; x < 80; x++) if (jogo.tk % 2 === x % 2) poe(x, H - 75, CINZA); passo(1); } };
  const r = despeja(p, { x0: 41, x1: 109, xc: 75, gotas: (liga) => { cai = liga; } });
  assert.ok(r.morroMedio < 1, `a água fica ${r.morroMedio.toFixed(1)} mais alta onde o entulho cai`);
  assert.equal(r.sumiu, 0);
});

test('num tubo da largura do jorro a água não tem para onde ir, e sobe ali mesmo sem sumir', () => {
  const p = livre({ semente: 5 }), { jogo } = p, { W, H } = jogo, poe = (x, y, m) => jogo.poe(y * W + x, m, 0);
  for (let y = H - 90; y < H; y++) { poe(80, y, PAREDE); poe(84, y, PAREDE); if (y > H - 31) for (let x = 81; x < 84; x++) poe(x, y, AGUA); if (y < H - 40 && y > H - 61) for (let x = 81; x < 84; x++) poe(x, y, AREIA); }
  p.quadros(400);
  assert.equal(aguas(p), 90);
  assert.equal(p.conta(AREIA), 60);
  assert.ok([81, 82, 83].every((x) => jogo.mat[(H - 1) * W + x] === AREIA));
});
