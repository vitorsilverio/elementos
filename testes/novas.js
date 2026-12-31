// O que se cobra de toda fase de NOVAS, além dos testes comuns: vencer em vários sorteios com mão tremida, esperar por quem demora
// e não vencer por engano. `lista` tem os erros que uma pessoa cometeria: [fase, o erro, o que ela faz, quantos quadros esperar].
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';
import { treme } from './capitulos.js';
import { SOLUCOES } from './solucoes.js';

// Só a simulação, sem desenhar, enquanto ninguém toca na tela: três vezes mais rápido. A lâmpada acende no desenho
// e o cipó cresce para a luz desenhada, então as fases com eles seguem quadro a quadro.
export function veloz(p) {
  const { quadros, ev, jogo } = p; let toca = false;
  const desenha = () => jogo.J.def.cota[2] !== undefined || jogo.comps.some((c) => c && c.k === 1);
  p.quadros = (n) => {
    if (n < 8 || toca || desenha()) return quadros(n);
    for (; n > 2 && !jogo.J.fim; n--) if (!jogo.J.def.espera || jogo.J.tocou) jogo.passo();
    quadros(2);
  };
  p.ate = (max) => { const d = desenha(); while (max-- > 0 && !jogo.J.fim) if (d) quadros(1); else jogo.passo(); return jogo.J.fim || 'segue'; };
  p.ev = (tipo, ...a) => { if (tipo === 'pointerdown') toca = true; ev(tipo, ...a); if (tipo === 'pointerup') toca = false; };
  return p;
}

export function novas(cap, lista, quantos = 4) {
  const nomes = [...abre().jogo.CAPITULOS].find((c) => c.id === cap).fases.filter((f) => f.depois).map((f) => f.nome);
  for (const n of nomes) {
    test(`${cap} ${n} vence em ${quantos} sorteios, com mão tremida`, () => {
      for (let s = 1; s <= quantos; s++) {
        const p = treme(veloz(fase(cap, n, { semente: 20 + s, altura: [570, 430, 720][s % 3] })), s * 7919 + 77);
        assert.equal(SOLUCOES[cap][n](p), 'ganhou', `sorteio ${s}: ${p.jogo.J.motivo}`);
      }
    });
    test(`${cap} ${n} espera um minuto pelo primeiro toque`, () => {
      const p = veloz(fase(cap, n, { semente: 5 })); p.quadros(3600);
      assert.equal(SOLUCOES[cap][n](p), 'ganhou', p.jogo.J.motivo);
    });
  }
  for (const [n, nome, faz, quadros = 1800] of lista) test(`${cap} ${n}: ${nome} não vence`, () => {
    const p = veloz(fase(cap, n, { semente: 7 })); p.segura(5, 190, 2); faz(p);
    assert.notEqual(p.ate(quadros), 'ganhou'); assert.deepEqual(p.erros, []);
  });
}
