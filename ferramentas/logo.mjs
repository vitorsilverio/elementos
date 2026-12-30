// Grava docs/logo.png com um quadro do logo da página: node ferramentas/logo.mjs
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { abre } from '../testes/pagina.js';

const ESCALA = 5, MARGEM = 6, FUNDO = [44, 24, 74], { w, jogo } = abre({ semente: 3, parado: true });
const { largura, altura, pontos } = jogo.logo(w.document.getElementById('logo'));
const L = (largura + 2 * MARGEM) * ESCALA, A = (altura + 2 * MARGEM) * ESCALA, linhas = Buffer.alloc((L * 3 + 1) * A);
for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
  const X = ((x / ESCALA) | 0) - MARGEM, Y = ((y / ESCALA) | 0) - MARGEM, dentro = X >= 0 && X < largura && Y >= 0 && Y < altura;
  const p = dentro ? pontos[Y * largura + X] : 0, a = (p >>> 24) / 255;
  for (let k = 0; k < 3; k++) linhas[y * (L * 3 + 1) + 1 + x * 3 + k] = Math.round(((p >>> (8 * k)) & 255) * a + FUNDO[k] * (1 - a));
}
const bloco = (tipo, d) => { const c = Buffer.concat([Buffer.from(tipo), d]), n = Buffer.alloc(4), s = Buffer.alloc(4); n.writeUInt32BE(d.length); s.writeUInt32BE(crc32(c)); return Buffer.concat([n, c, s]); };
const cab = Buffer.alloc(13); cab.writeUInt32BE(L, 0); cab.writeUInt32BE(A, 4); cab.set([8, 2, 0, 0, 0], 8);
writeFileSync(new URL('../docs/logo.png', import.meta.url), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', cab), bloco('IDAT', deflateSync(linhas, { level: 9 })), bloco('IEND', Buffer.alloc(0))]));
process.exit(0);
