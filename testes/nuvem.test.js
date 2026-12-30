import test from 'node:test';
import assert from 'node:assert/strict';
import { fase, livre } from './pagina.js';

const AGUA = 3, VAPOR = 8;

function ferve() {
  const p = livre(), Y = p.jogo.H - 1;
  p.usa('Água'); for (let k = 0; k < 5; k++) p.traco([[10, Y - 20], [165, Y - 20]]);
  p.quadros(200);
  p.usa('Fogo'); for (let k = 0; k < 5; k++) p.traco([[60, Y - 26], [110, Y - 26]], 1, 3);
  return p;
}

test('a céu aberto o vapor sobe, junta-se em nuvem, chove e a nuvem some', () => {
  const p = ferve();
  p.quadros(30);
  assert.ok(p.conta(VAPOR) > 100);
  let maior = 0, choveu = false;
  for (let k = 0; k < 1500; k++) { p.quadros(1); for (const n of p.jogo.nuvens) { maior = Math.max(maior, n.m); choveu ||= !!n.chove; } }
  assert.ok(maior >= 46, `a maior nuvem juntou ${maior}`);
  assert.ok(choveu);
  assert.equal(p.jogo.nuvens.length, 0);
  assert.equal(p.conta(VAPOR), 0);
});

test('sob teto baixo a nuvem fica embaixo dele', () => {
  const p = livre(), Y = p.jogo.H - 1;
  p.usa('Parede'); p.traco([[2, Y - 60], [173, Y - 60]]);
  p.usa('Água'); for (let k = 0; k < 5; k++) p.traco([[10, Y - 20], [165, Y - 20]]);
  p.quadros(200);
  p.usa('Fogo'); for (let k = 0; k < 3; k++) p.traco([[60, Y - 26], [110, Y - 26]], 1, 3);
  let vistas = 0;
  for (let k = 0; k < 600; k++) { p.quadros(1); for (const n of p.jogo.nuvens) { vistas++; assert.ok(n.y > Y - 60, `nuvem em ${Y - n.y}`); } }
  assert.ok(vistas > 100);
});

test('na fase da chuva, a nuvem sobe pela rampa antes de regar a flor', () => {
  const p = fase('fogo', 'Chuva', { semente: 2 });
  p.usa('Fogo'); p.segura(108, 69, 25); p.quadros(150);
  for (let k = 0; k < 4; k++) { p.t([[80, 25], [130, 25]], 2); p.quadros(60); }
  let choveu = false;
  for (let k = 0; k < 2500 && !p.jogo.J.fim; k++) { p.quadros(1); choveu ||= p.jogo.nuvens.some((n) => n.chove && n.x < 70); }
  assert.ok(choveu);
  assert.equal(p.jogo.J.fim, 'ganhou');
  assert.ok(p.conta(AGUA) > 0);
});

// Conta quantas vezes a nuvem mais à esquerda troca de lado enquanto está sozinha: parada, não pode tremer.
function observa(p, quadros) {
  const { jogo } = p;
  let x, sentido = 0, viradas = 0, semVapor = 0, esperou = 0, choveu = false, maisAlta = 0;
  for (let k = 0; k < quadros && !choveu; k++) {
    p.quadros(1);
    semVapor = p.conta(VAPOR) ? 0 : semVapor + 1;
    const n = jogo.nuvens.length === 1 ? jogo.nuvens[0] : null;
    if (n && x !== undefined) {
      const d = Math.abs(n.x - x) > 0.02 && Math.abs(n.x - x) < 1 ? Math.sign(n.x - x) : 0;
      if (d && sentido && d !== sentido) viradas++;
      if (d) sentido = d;
      if (semVapor && !d) esperou++; else esperou = 0;
      maisAlta = Math.max(maisAlta, esperou);
    }
    x = n?.x;
    choveu = jogo.nuvens.some((v) => v.chove);
  }
  return { viradas, choveu, espera: maisAlta };
}

for (const semente of [1, 2, 3, 4, 5, 6]) {
  test(`fase da chuva: no canto a nuvem para, e chove sem mais vapor (semente ${semente})`, () => {
    const p = fase('fogo', 'Chuva', { semente });
    p.usa('Fogo'); p.segura(108, 69, 25); p.quadros(150);
    p.t([[80, 25], [130, 25]], 2);          // uma passada só de fogo na água
    const { viradas, choveu, espera } = observa(p, 1500);
    assert.ok(viradas <= 5, `trocou de lado ${viradas} vezes`);   // em 45 sementes, uma troca 5 vezes; tremer são dezenas
    assert.ok(choveu, 'não choveu');
    assert.ok(espera < 200, `ficou ${espera} quadros parada antes de chover`);
  });
}

test('em cantos, bicos e tetos irregulares a nuvem não treme', () => {
  const tetos = {
    'canto à esquerda': [[30, 60], [30, 40], [120, 80]],
    'canto à direita': [[60, 80], [150, 40], [150, 60]],
    'bico para cima': [[30, 90], [88, 45], [146, 90]],
    'vão estreito': [[70, 110], [70, 50], [92, 50], [92, 110]],
    serra: [[20, 60], [45, 50], [60, 58], [85, 46], [105, 56], [130, 48], [155, 60]],
  };
  for (const [nome, pts] of Object.entries(tetos)) {
    for (const x0 of [75, 88, 100]) {
      const p = livre({ semente: x0 }), { jogo } = p;
      p.usa('Parede'); p.traco(pts); p.quadros(2);
      for (let k = 0; k < 40; k++) jogo.poe((130 + (k >> 3)) * jogo.W + x0 - 4 + (k % 8), VAPOR, 240);
      const { viradas, choveu } = observa(p, 2500);
      assert.ok(viradas <= 5, `${nome}, partindo de ${x0}: trocou de lado ${viradas} vezes`);
      assert.ok(choveu, `${nome}, partindo de ${x0}: não choveu`);
    }
  }
});

test('fase da chuva: uma boa fervura, sem insistir, basta para regar a flor', () => {
  let ganhas = 0;
  for (const semente of [1, 2, 3, 4, 5, 6]) {
    const p = fase('fogo', 'Chuva', { semente });
    p.usa('Fogo'); p.segura(108, 69, 25); p.quadros(150);
    p.t([[80, 25], [130, 25], [80, 25]], 2);   // ida e volta
    for (let k = 0; k < 40 && !p.jogo.J.fim; k++) p.quadros(60);
    if (p.jogo.J.fim === 'ganhou') ganhas++;
  }
  assert.ok(ganhas >= 5, `venceu em ${ganhas} de 6`);
});
