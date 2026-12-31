// Um dedo de verdade, em vez da linha perfeita: erra o ponto de partida e o de chegada, balança, corta as quinas,
// vai depressa (poucos pontos, espaçados) e às vezes sai da moldura. Uma célula tem uns 2 px no celular.
export function sorte(semente) {
  let a = (semente * 48271 + 11) >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Object.assign(r, { entre: (x, y) => x + r() * (y - x), sino: (s) => s * (r() + r() + r() + r() - 2) * 1.73 });
}

// recebe os pontos que a pessoa quer ligar e devolve o que o dedo faz, um ponto por aviso da tela
export function dedo(alvo, r, { erro = 2.5, balanco = 1.5, passo = r.entre(3, 11) } = {}) {
  const perto = alvo.map(([x, y], k) => { const e = k && k < alvo.length - 1 ? balanco : erro; return [x + r.sino(e), y + r.sino(e)]; });
  const fino = [perto[0]];
  for (let k = 1; k < perto.length; k++) {
    const [a, b] = perto[k - 1], [c, d] = perto[k], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b)));
    for (let q = 1; q <= n; q++) fino.push([a + ((c - a) * q) / n, b + ((d - b) * q) / n]);
  }
  const f1 = r.entre(0, 6), f2 = r.entre(0, 6), w = r.entre(0.12, 0.3), pts = [];
  for (let k = 0; ; k += passo) {
    const i = Math.min(fino.length - 1, Math.round(k)), j = [Math.max(0, i - 2), i, Math.min(fino.length - 1, i + 2)];   // média com os vizinhos: a quina sai arredondada
    pts.push([0, 1].map((e) => j.reduce((s, q) => s + fino[q][e], 0) / 3 + balanco * 0.6 * Math.sin(w * i + (e ? f1 : f2)) + r.sino(0.3)));
    if (i === fino.length - 1) return pts;
  }
}

// passa o dedo pela tela, com a altura contada do chão; um quadro por aviso
export function risca(p, pts, id = 1) {
  const Y = (h) => p.jogo.H - 1 - h;
  p.ev('pointerdown', pts[0][0], Y(pts[0][1]), id); p.quadros(1);
  for (const [x, h] of pts.slice(1)) { p.ev('pointermove', x, Y(h), id); p.quadros(1); }
  p.ev('pointerup', pts.at(-1)[0], Y(pts.at(-1)[1]), id); p.quadros(1);
}

// três jeitos de enrolar que uma pessoa tentaria, entre as pontas `de` e `ate`, num prego de x0 a x1 na altura h
export function enrola(jeito, n, { de, ate, x0, x1, h }, r) {
  const alto = r.entre(6, 15), baixo = r.entre(6, 15), d = (x1 - x0) / n, v = [de];
  if (jeito === 'onda') for (let k = 0; k <= n; k++) { const x = x0 + k * d; v.push([x, h - baixo]); if (k < n) v.push([x + d / 2, h + alto]); }
  if (jeito === 'escada') for (let k = 0; k < n; k++) { const x = x0 + k * d; v.push([x, h - baixo], [x, h + alto], [x + d / 2, h + alto], [x + d / 2, h - baixo]); }
  if (jeito === 'mola') for (let k = 0; k <= n * 12; k++) { const t = (k / 12) * 6.283; v.push([x0 + (k / 12) * d - Math.sin(t) * d * 0.75, h + ((alto + baixo) / 2) * -Math.cos(t)]); }
  return [...v, ate];
}

// dentes de serra por cima do prego: sobe `alto`, desce `baixo`, avança `passo` por dente; `incl` é a parte do avanço feita na descida
export function serrinha({ alto, baixo, passo, x0, x1, h, incl }, r) {
  const v = [];
  for (let x = x0; x < x1;) { v.push([x, h - baixo * r.entre(0.8, 1.2)]); x += passo * (1 - incl); v.push([x, h + alto * r.entre(0.8, 1.2)]); x += passo * incl; }
  return v;
}
