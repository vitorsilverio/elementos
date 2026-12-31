// Testes comuns a todo capítulo. Cada capítulo tem o seu arquivo de teste porque o node roda os arquivos em paralelo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

// parte: [qual, de quantas]. Divide um capítulo longo entre arquivos, que rodam ao mesmo tempo.
const fatia = (l, [k, n]) => l.filter((_, i) => i % n === k - 1);

export function resolve(cap, parte = [1, 1]) {
  for (const [n, faz] of fatia(Object.entries(SOLUCOES[cap]), parte)) {
    for (const semente of [1, 2, 3]) {
      test(`${cap} ${n} tem solução (semente ${semente})`, () => {
        const p = fase(cap, n, { semente, altura: [570, 430, 720][semente - 1] });
        assert.equal(faz(p), 'ganhou', p.jogo.J.motivo);
        assert.deepEqual(p.erros, []);
      });
    }
  }
}

// Quem demora: a cena corre sozinha 5, 20 ou 60 segundos antes do primeiro toque, e a mesma solução ainda tem de vencer.
export function semPressa(cap, parte = [1, 1]) {
  for (const [n, faz] of fatia(Object.entries(SOLUCOES[cap]), parte)) {
    for (const [semente, s] of [[4, 5], [5, 20], [6, 60]]) {
      test(`${cap} ${n} espera ${s} segundos pelo primeiro toque`, () => {
        const p = fase(cap, n, { semente }); p.quadros(s * 60);
        assert.equal(faz(p), 'ganhou', p.jogo.J.motivo);
      });
    }
  }
}

// Quem pensa no meio: 15 segundos parado a cada troca de ferramenta e 5 a cada traço (nos primeiros dez), e a mesma solução ainda vence.
export function comPausa(cap, parte = [1, 1]) {
  for (const [n, faz] of fatia(Object.entries(SOLUCOES[cap]), parte)) {
    test(`${cap} ${n} espera entre um passo e outro`, () => {
      const p = fase(cap, n, { semente: 8 }), { usa, t } = p; let trocas = 0, tracos = 0;
      p.usa = (f) => { if (trocas++ && trocas < 8) p.quadros(900); return usa(f); };
      p.t = (...a) => { if (tracos++ && tracos < 11) p.quadros(300); return t(...a); };
      assert.equal(faz(p), 'ganhou', p.jogo.J.motivo);
    });
  }
}

// Quem demora no meio: o dedo anda devagar, uma célula por quadro, e há uma pausa a cada troca de ferramenta. Esperar só antes do primeiro toque não prova isso.
export function semPressaNoMeio(cap, lista) {
  for (const [n, pausas] of lista) for (const s of pausas) {
    test(`${cap} ${n} espera ${s} segundos a cada troca de ferramenta`, () => {
      const p = fase(cap, n, { semente: 3 + s, largura: 320, altura: 360 }), { usa, t } = p; let antes = '';
      p.usa = (f) => { if (antes && f !== antes && !p.jogo.J.fim) p.quadros(s * 60); antes = f; usa(f); };
      p.t = (l) => t(l, 1);
      assert.equal(SOLUCOES[cap][n](p), 'ganhou', p.jogo.J.motivo);
    });
  }
}

// Mão tremida: cada ponto do traço erra até 3 células (uns 7 px no celular) para qualquer lado.
export function treme(p, q) {
  const { t, segura, peca } = p, erro = () => { q = (q * 1103515245 + 12345) & 0x7fffffff; return (q / 0x7fffffff) * 6 - 3; };
  p.t = (pts, passo) => t(pts.map(([x, h]) => [x + erro(), h + erro()]), passo);
  p.segura = (x, h, k) => segura(x + erro(), h + erro(), k);
  p.peca = (x, h, de) => peca(x + erro(), h + erro(), de);
  return p;
}
export function maoTremida(cap) {
  for (const [n, faz] of Object.entries(SOLUCOES[cap])) {
    test(`${cap} ${n} aceita mão tremida`, () => {
      const p = treme(fase(cap, n, { semente: 11 }), 77);
      assert.equal(faz(p), 'ganhou', p.jogo.J.motivo);
    });
  }
}

// Fase que já falhou só de vez em quando: a mesma solução, com mão tremida, em muitos sorteios e nas três alturas de tela.
export function sorteios(cap, n, quantos) {
  test(`${cap} ${n} vence em ${quantos} sorteios, com mão tremida`, () => {
    const falhas = [];
    for (let s = 1; s <= quantos; s++) {
      const p = treme(fase(cap, n, { semente: s, altura: [570, 430, 720][s % 3] }), s * 7919 + 77);
      const r = SOLUCOES[cap][n](p);
      if (r !== 'ganhou') falhas.push(`sorteio ${s}: ${r} ${p.jogo.J.motivo || ''}`);
    }
    assert.deepEqual(falhas, []);
  });
}

export function atalhos(cap, lista, parte = [1, 1]) {
  const naoVence = (n, nome, faz, quadros = 1800) => test(`${cap} ${n}: ${nome}`, () => {
    const p = fase(cap, n, { semente: 7 });
    p.segura(5, 190, 2);                    // um toque fora da moldura, para a fase começar a contar
    faz(p);
    assert.notEqual(p.ate(quadros), 'ganhou');
  });
  for (const n of fatia(Object.keys(SOLUCOES[cap]), parte)) naoVence(n, 'não se resolve sozinha', () => {}, 2400);
  for (const caso of lista) naoVence(...caso);
}
