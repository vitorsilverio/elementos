// Grava site/icones/ a partir do ícone da página: node ferramentas/icones.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { png } from './png.mjs';

const svg = decodeURIComponent(readFileSync(new URL('../site/index.html', import.meta.url), 'utf8').match(/<link rel="icon" href="data:image\/svg\+xml,([^"]+)"/)[1]);
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const [[, fundo], ...rets] = [...svg.matchAll(/<rect ([^>]*)\/>/g)].map(([, a]) => { const n = Object.fromEntries([...a.matchAll(/(\w+)='([^']*)'/g)].map((m) => [m[1], m[2]])); return [[+n.x || 0, +n.y || 0, +n.width, +n.height], rgb(n.fill)]; });
const REDONDO = 3;

export function icone(lado, ponto, redondo) {   // ponto: quantos pixels tem cada quadrado do desenho, que é de 16 por 16
  const sobra = (lado - 16 * ponto) / 2, r = REDONDO * ponto;
  return png(lado, lado, 4, (x, y) => {
    const X = Math.floor((x - sobra) / ponto), Y = Math.floor((y - sobra) / ponto);
    let cor = fundo; for (const [[a, b, l, h], c] of rets) if (X >= a && X < a + l && Y >= b && Y < b + h) cor = c;
    const dx = Math.max(r - x - 0.5, x + 0.5 - lado + r, 0), dy = Math.max(r - y - 0.5, y + 0.5 - lado + r, 0);
    return [...cor, redondo ? Math.round(255 * Math.min(1, Math.max(0, r - Math.hypot(dx, dy) + 0.5))) : 255];
  });
}
const pasta = new URL('../site/icones/', import.meta.url); mkdirSync(pasta, { recursive: true });
writeFileSync(new URL('192.png', pasta), icone(192, 12, true));
writeFileSync(new URL('512.png', pasta), icone(512, 32, true));
writeFileSync(new URL('recorte.png', pasta), icone(512, 24, false));   // o Android recorta em círculo: o desenho cabe no meio
writeFileSync(new URL('apple.png', pasta), icone(180, 11, false));     // o iPhone arredonda sozinho
