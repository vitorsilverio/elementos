// As ondas são só desenho: não podem mudar o jogo, e água parada fica parada.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase, livre } from './pagina.js';

const PAREDE = 1, AGUA = 3;
const alturas = (p) => { const o = p.jogo.ondas, l = []; for (let x = 0; x < p.jogo.W; x++) for (let k = 0; k < o.quantas[x]; k++) l.push([x, o.altura[x * 3 + k]]); return l; };
const maior = (l) => Math.max(0, ...l.map(([, h]) => Math.abs(h)));
const bloco = (p, x0, y0, x1, y1, m) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) p.jogo.poe(y * p.jogo.W + x, m, 0); };
const joga = (p) => {
  const y = p.jogo.H - 1 - 112; p.usa('Areia');
  p.ev('pointerdown', 36, y); p.quadros(90); p.ev('pointerup', 36, y); p.quadros(200);
};

test('água parada fica parada', () => {
  const p = fase('agua', 'Poços'); p.quadros(300);
  assert.equal(p.jogo.ondas.agitada, false);
  assert.equal(maior(alturas(p)), 0);
});

test('areia que cai abre a água e faz onda, que depois para', () => {
  const p = fase('agua', 'Poços'), y = p.jogo.H - 1 - 112; let fundo = 0, longe = 0;
  p.usa('Areia'); p.ev('pointerdown', 36, y);
  for (let k = 0; k < 90; k++) {
    p.quadros(1);
    for (const [x, h] of alturas(p)) { if (Math.abs(x - 36) < 5) fundo = Math.min(fundo, h); if (x < 20 || x > 52 && x < 69) longe = Math.max(longe, Math.abs(h)); }
    assert.equal(maior(alturas(p).filter(([x]) => x > 70)), 0, 'a onda passou para o outro poço');
  }
  p.ev('pointerup', 36, y);
  assert.ok(fundo < -1.5, `só abriu ${fundo}`);
  assert.ok(longe > 0.5, `a onda não anda: ${longe}`);
  p.quadros(600);
  assert.equal(p.jogo.ondas.agitada, false);
});

test('com e sem ondas, o jogo é o mesmo, célula por célula', () => {
  const a = fase('agua', 'Poços', { semente: 4 }), b = fase('agua', 'Poços', { semente: 4, parado: true });
  joga(a); joga(b);
  assert.equal(maior(alturas(b)), 0);
  assert.deepEqual([...a.jogo.mat], [...b.jogo.mat]);
  assert.equal(a.jogo.J.cota[0], b.jogo.J.cota[0]);
});

test('a onda não atravessa parede nem passa para uma poça em outra altura', () => {
  const p = livre({ semente: 2 }), H = p.jogo.H;
  bloco(p, 0, H - 30, 175, H - 1, AGUA); bloco(p, 60, H - 50, 62, H - 1, PAREDE);           // dois lados da parede, mesma altura
  bloco(p, 100, H - 50, 175, H - 45, PAREDE); bloco(p, 103, H - 60, 175, H - 51, AGUA); bloco(p, 100, H - 70, 102, H - 45, PAREDE);   // prateleira com água, em cima da poça
  p.quadros(60);
  for (let k = 0; k < 60; k++) { p.jogo.empurra(30, H - 30, -0.5); p.quadros(1); }
  const l = alturas(p);
  assert.ok(maior(l.filter(([x]) => x < 60)) > 0.5);
  assert.equal(maior(l.filter(([x]) => x > 62)), 0);
  let emCima = 0, embaixo = 0;
  for (let q = 0; q < 90; q++) {
    if (q < 40) p.jogo.empurra(90, H - 30, -0.5);
    p.quadros(1); const o = p.jogo.ondas;
    for (let x = 104; x < 175; x++) for (let k = 0; k < o.quantas[x]; k++) { const h = Math.abs(o.altura[x * 3 + k]); if (o.linha[x * 3 + k] < H - 45) emCima = Math.max(emCima, h); else embaixo = Math.max(embaixo, h); }
  }
  assert.equal(emCima, 0);
  assert.ok(embaixo > 0.2, `a onda devia seguir por baixo da prateleira: ${embaixo}`);
});
