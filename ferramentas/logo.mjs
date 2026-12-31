// Grava docs/logo.png com um quadro do logo da página: node ferramentas/logo.mjs
import { writeFileSync } from 'node:fs';
import { png } from './png.mjs';
import { abre } from '../testes/pagina.js';

const ESCALA = 5, MARGEM = 6, FUNDO = [44, 24, 74], { w, jogo } = abre({ semente: 3, parado: true });
const { largura, altura, pontos } = jogo.logo(w.document.getElementById('logo'));
const L = (largura + 2 * MARGEM) * ESCALA, A = (altura + 2 * MARGEM) * ESCALA;
writeFileSync(new URL('../docs/logo.png', import.meta.url), png(L, A, 3, (x, y) => {
  const X = ((x / ESCALA) | 0) - MARGEM, Y = ((y / ESCALA) | 0) - MARGEM, dentro = X >= 0 && X < largura && Y >= 0 && Y < altura;
  const p = dentro ? pontos[Y * largura + X] : 0, a = (p >>> 24) / 255;
  return [0, 1, 2].map((k) => Math.round(((p >>> (8 * k)) & 255) * a + FUNDO[k] * (1 - a)));
}));
process.exit(0);
