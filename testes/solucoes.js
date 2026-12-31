// Uma solução conhecida para cada fase, por capítulo. Contém spoilers.
const fogo = {
  Pavio: (p) => { p.usa('Cipó'); p.t([[107, 91], [85, 86]]); p.t([[51, 87], [34, 70], [20, 57]]); return p.ate(3000); },
  Atalho: (p) => { p.usa('Parede'); p.t([[122, 82], [122, 102]]); p.usa('Fogo'); p.segura(106, 60, 25); return p.ate(4000); },
  Chuva: (p) => {
    p.usa('Fogo'); p.segura(108, 69, 25); p.quadros(150);
    for (let k = 0; k < 14 && !p.jogo.J.fim; k++) { p.t([[80, 25], [130, 25]], 3); p.quadros(120); }
    return p.ate(3000);
  },
  Ampulheta: (p) => { p.usa('Fogo'); for (let k = 0; k < 9 && !p.jogo.J.fim; k++) { p.segura(67, 124, 14); p.segura(109, 124, 14); } return p.ate(2500); },
  Curto: (p) => { p.usa('Fio'); p.t([[52, 39], [62, 39], [70, 52], [98, 52], [98, 62], [20, 62], [20, 39], [25, 39]]); return p.ate(3000); },
  Motor: (p) => { p.usa('Motor'); p.peca(75, 68); return p.ate(5000); },
  Atrito: (p) => { p.usa('Motor'); p.peca(75, 68); p.quadros(120); p.usa('Parede'); p.t([[67, 85], [84, 85]]); return p.ate(4000); },
  Sol: (p) => { p.usa('Lupa'); p.peca(104, 80); return p.ate(3000); },
  'Vidraça': (p) => { p.usa('Fogo'); p.t([[78, 136], [104, 136], [78, 136], [104, 136]], 3); return p.ate(4000); },
  'Tudo junto': (p) => {
    p.usa('Cipó'); p.t([[77, 61], [78, 89]]);
    p.usa('Fio'); p.t([[42, 35], [58, 35], [72, 41], [72, 50], [11, 50], [11, 35], [15, 35]]);
    return p.ate(5000);
  },
};

const agua = {
  Rampa: (p) => { p.usa('Parede'); p.t([[60, 92], [130, 68]]); return p.ate(3000); },
  Canal: (p) => { p.usa('Cavar'); p.t([[126, 60], [122, 74], [100, 86], [56, 100], [54, 136]], 3); return p.ate(4000); },
  Poços: (p) => { p.usa('Areia'); for (let k = 0; k < 12 && !p.jogo.J.fim; k++) { p.segura(116, 112, 30); p.quadros(60); } return p.ate(3000); },
  Duna: (p) => { p.usa('Areia'); for (let k = 0; k < 8 && !p.jogo.J.fim; k++) { p.segura(56, 118, 30); p.quadros(60); } return p.ate(4000); },
  Vapor: (p) => { p.usa('Parede'); p.t([[22, 62], [88, 32]]); return p.ate(5000); },
  Nuvem: (p) => { p.usa('Parede'); p.t([[107, 150], [107, 118]]); return p.ate(5000); },
  'Dois furos': (p) => {
    p.usa('Pedra fria'); p.peca(62, 44); p.quadros(500);
    p.peca(113, 44, [62, 44]); return p.ate(5000);
  },
  Trinca: (p) => { p.usa('Água'); p.segura(94, 140, 60); p.usa('Pedra fria'); p.peca(94, 136); return p.ate(5000); },
  Ciclo: (p) => { p.usa('Parede'); p.t([[18, 76], [66, 32]]); p.usa('Pedra fria'); p.peca(134, 142); return p.ate(9000); },
};

const planta = {
  Semente: (p) => { p.usa('Semente'); p.segura(77, 70, 2); return p.ate(3000); },
  Janela: (p) => { p.usa('Parede'); p.t([[20, 130], [56, 130]]); return p.ate(3000); },
  Boia: (p) => {
    p.usa('Parede'); p.t([[22, 51], [22, 74]]);
    p.usa('Água'); for (let k = 0; k < 9 && !p.jogo.J.fim; k++) { p.segura(38, 90, 40); p.quadros(80); }
    return p.ate(4000);
  },
  Tronco: (p) => {
    p.usa('Semente'); p.segura(116, 50, 2); p.quadros(100);
    p.usa('Água'); for (let k = 0; k < 6 && !p.jogo.J.fim; k++) { p.segura(112, 60, 24); p.quadros(200); }
    return p.ate(3000);
  },
  'Cipó': (p) => { p.usa('Cipó'); p.t([[44, 52], [46, 78], [70, 98], [106, 98], [130, 78], [132, 52]]); return p.ate(5000); },
  Poda: (p) => {                               // corta o caule verde, perto da ponta
    p.quadros(210); p.usa('Cortar');
    const pts = p.jogo.plantas[0].ramos[0].p, [x, y] = pts[pts.length - 6], h = p.jogo.H - 1 - y;
    p.t([[x - 6, h - 12], [x + 6, h + 12]], 3); return p.ate(5000);
  },
  Viagem: (p) => { p.usa('Parede'); p.t([[52, 60], [104, 38]]); return p.ate(5000); },
  Vazamento: (p) => { p.usa('Cortar'); p.t([[94, 82], [94, 136]], 3); return p.ate(5000); },
  'Lâmpada': (p) => { p.usa('Fio'); p.t([[30, 48], [52, 56], [52, 78], [30, 86]]); return p.ate(5000); },
  Capa: (p) => { p.usa('Cortar'); p.t([[42, 86], [42, 126]], 3); return p.ate(6000); },
  Estufa: (p) => {
    p.usa('Semente'); p.segura(20, 110, 2); p.segura(135, 60, 2); p.quadros(1100);
    p.usa('Cortar'); p.t([[42, 86], [42, 126]], 3); return p.ate(5000);
  },
};

const voltas = (p, x0, x1, h, n, ida, volta) => {      // enrola o fio no prego: n voltas, saindo e chegando onde a fase pede
  const pts = [...ida], d = (x1 - x0) / n;
  for (let k = 0; k < n; k++) { const x = x0 + k * d; pts.push([x, h + 7], [x + d * .25, h - 7], [x + d * .55, h - 7], [x + d * .8, h + 7]); }
  p.usa('Fio'); p.t([...pts, ...volta], 14);
};
const eletricidade = {
  Volta: (p) => { p.usa('Fio'); p.t([[70, 56], [80, 70], [96, 82]]); return p.ate(2000); },
  Giro: (p) => { p.usa('Fio'); p.t([[62, 44], [68, 50], [101, 50], [101, 58]]); p.t([[113, 44], [122, 40], [122, 14], [53, 14], [53, 56], [74, 58]]); return p.ate(4000); },
  Lago: (p) => { p.usa('Água'); for (let k = 0; k < 14 && !p.jogo.J.fim; k++) { p.segura(88, 100, 30); p.quadros(30); } return p.ate(4000); },
  Brilho: (p) => {
    p.usa('Fio'); p.t([[74, 34], [20, 34], [20, 92], [30, 92]]); p.t([[20, 60], [106, 60], [106, 92], [121, 92]]);
    p.t([[102, 34], [160, 34], [160, 92], [146, 92]]); p.t([[160, 92], [160, 130], [64, 130], [64, 92], [54, 92]]); return p.ate(3000);
  },
  Dobro: (p) => { p.usa('Pilha'); p.peca(84, 34); return p.ate(2000); },
  Mergulho: (p) => { p.usa('Fio'); p.t([[43, 72], [60, 76], [66, 30], [110, 30], [114, 76], [133, 76]]); p.usa('Borracha'); p.t([[52, 74], [60, 74], [66, 30], [110, 30], [114, 74], [122, 74]]); return p.ate(3000); },
  'Pó de ferro': (p) => { p.usa('Parede'); p.t([[60, 46], [116, 46]]); p.usa('Pó de ferro'); for (let x = 64; x <= 112; x += 6) p.segura(x, 70, 16); return p.ate(3000); },
  Prego: (p) => { voltas(p, 70, 108, 96, 5, [[50, 102]], [[118, 110], [126, 102]]); return p.ate(4000); },
  Cidade: (p) => {
    voltas(p, 80, 118, 78, 5, [[73, 82]], [[124, 86], [127, 82]]); p.quadros(200);
    p.usa('Fio'); p.t([[47, 118], [54, 120], [54, 146], [169, 146], [169, 117]]); p.t([[106, 146], [106, 120], [99, 118]]); p.t([[158, 146], [158, 120], [151, 118]]); return p.ate(4000);
  },
};

const rampas = (p, ...l) => { p.usa('Parede'); for (const r of l) p.t(r); };
function sopraPluma(p, alvo) {                 // leva uma pluma nova com o dedo, de sopro em sopro, passando pelos pontos de alvo
  const { jogo } = p, nova = () => jogo.vento.plumas.at(-1);
  for (let k = 0; k < 400 && !(nova()?.t < 20); k++) p.quadros(5);
  const q = nova(), voa = () => jogo.vento.plumas.includes(q) && !jogo.J.fim;
  for (const [X, H] of alvo) {
    for (let n = 0; n < 40 && voa(); n++) {
      const x = q.x, h = jogo.H - 1 - q.y, d = Math.hypot(X - x, H - h); if (d < 12) break;
      const u = (X - x) / d, v = (H - h) / d, vai = Math.min(16, 4 + d / 3) - 8;
      p.t([[x - u * 8, h - v * 8], [x + u * vai, h + v * vai]], 4); p.quadros(12);
    }
  }
  for (let k = 0; k < 500 && voa(); k++) p.quadros(1);
}
const vento = {
  Brisa: (p) => { rampas(p, [[64, 46], [84, 48], [98, 56], [108, 70], [114, 88], [116, 112]]); return p.ate(1500); },
  Pluma: (p) => { rampas(p, [[54, 68], [66, 74], [76, 86], [84, 102]]); return p.ate(4000); },
  Sopro: (p) => { p.usa('Soprar'); for (let k = 0; k < 8 && !p.jogo.J.fim; k++) sopraPluma(p, [[56, 132], [100, 138], [126, 118]]); return p.ate(1000); },
  Duna: (p) => { rampas(p, [[36, 126], [50, 122], [62, 112], [70, 98], [78, 78]]); return p.ate(5000); },
  Rebanho: (p) => { rampas(p, [[70, 86], [84, 90], [96, 100], [104, 114], [108, 134]]); return p.ate(5000); },
  Fagulha: (p) => { rampas(p, [[62, 56], [78, 60], [92, 70], [104, 84], [112, 98]]); return p.ate(4000); },
  Partilha: (p) => { rampas(p, [[138, 144], [138, 58]]); return p.ate(1000); },
  Maresia: (p) => { rampas(p, [[24, 136], [36, 132], [50, 120], [62, 104], [74, 86]]); return p.ate(5000); },
  Geleira: (p) => { rampas(p, [[24, 160], [36, 154], [46, 142], [54, 124], [64, 108], [78, 96]]); return p.ate(5000); },
  'Fôlego': (p) => {
    p.usa('Soprar');
    for (let k = 0; k < 14 && !p.jogo.J.fim; k++) sopraPluma(p, k % 2 ? [[42, 64], [50, 140], [104, 150], [134, 124], [148, 90]] : [[42, 64], [50, 140], [80, 148], [106, 130]]);
    return p.ate(1000);
  },
  Temporal: (p) => {                           // primeiro o vento no mar; aberto o túnel, apaga a rampa e mira nele
    const r = [[24, 158], [42, 150], [54, 138], [66, 122]];
    rampas(p, r); for (let k = 0; k < 4000 && (p.jogo.J.bebeu < 40 || p.conta(21) > 20); k++) p.quadros(1);
    p.usa('Apagar'); for (const e of [-2, 0, 2]) p.t(r.map(([x, h]) => [x + e, h + e]), 2);
    rampas(p, [[26, 158], [50, 150], [72, 138], [90, 124]]); return p.ate(4000);
  },
};

// Estica um espelho com o meio em [x, h], que recebe a luz no rumo `vem` e a manda para `alvo`. Se a mão tremeu, faz o que
// a pessoa faria: segura uma ponta, gira devagar e solta quando a luz chega (`chegou`).
function espelho(p, [x, h], vem, [X, A], l = 8, chegou = null) {
  const d = Math.hypot(X - x, A - h), n = Math.hypot(...vem), u = vem[0] / n + (X - x) / d, v = vem[1] / n + (A - h) / d, m = Math.hypot(u, v), { jogo } = p;
  p.usa('Espelho'); p.t([[x - u / m * l, h - v / m * l], [x + u / m * l, h + v / m * l]]); p.quadros(4);
  if (!chegou || chegou(p)) return;
  const e = jogo.luz.espelhos.at(-1), Y = (y) => jogo.H - 1 - y, a0 = Math.atan2(e.y1 - e.y0, e.x1 - e.x0), L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0), [fx, fy] = [e.x0, e.y0];
  p.ev('pointerdown', e.x1, e.y1);
  for (let k = 1; k < 90 && !chegou(p); k++) { const a = a0 + (k < 30 ? k : 60 - k) * 0.015; p.ev('pointermove', fx + Math.cos(a) * L, fy + Math.sin(a) * L); p.quadros(3); }
  p.ev('pointerup', 0, Y(0));
}
// Põe o espelho no meio do facho que está vendo. Se a luz não chega (`chegou`), apaga e estica de novo, como a pessoa faria.
function reflete(p, [x, h], vem, alvo, l, chegou) {
  const { jogo } = p, n = Math.hypot(...vem), [a, b] = [-vem[1] / n, vem[0] / n];
  for (let k = 0; k < 7; k++) {
    let t = 0, q = 0; for (let d = -14; d <= 14; d++) if (jogo.luz.cores[(jogo.H - 1 - Math.round(h + b * d - vem[1] / n * 9)) * jogo.W + Math.round(x + a * d - vem[0] / n * 9)] === 7) { t += d; q++; }
    const c = q > 3 ? t / q : 0, X = x + a * c, Z = h + b * c;
    espelho(p, [X, Z], vem, alvo, l); p.quadros(6); if (chegou(p)) return;
    p.usa('Apagar'); p.t([[X - l, Z + l], [X + l, Z - l]], 3); p.t([[X - l, Z - l], [X + l, Z + l]], 3); p.quadros(6);
  }
}
const VERM = [1, -.1717], VERDE = [1, -.4708], AZUL = [1, -.877];
const abriu = (k, cor) => (p) => { const o = p.jogo.luz.corolas[k]; return cor ? !!(o.ve & cor) : o.lit; };                       // a luz (ou uma cor) chegou à flor k
const passa = (x0, h0, x1, h1, cor = 7, n = 7) => (p) => { const { jogo } = p; let t = 0; for (let h = h0; h <= h1; h++) for (let x = x0; x <= x1; x++) if (jogo.luz.cores[(jogo.H - 1 - h) * jogo.W + x] === cor) t++; return t >= n; };   // o facho passa quase inteiro por este risco
const alturaDaCor = (p, x, cor) => { const { jogo } = p, l = []; for (let h = 60; h < 190; h++) if (jogo.luz.cores[(jogo.H - 1 - h) * jogo.W + x] === cor) l.push(h); return l.length ? l.reduce((a, b) => a + b) / l.length : 171; };   // em que altura a cor cruza a coluna x
const luz = {
  Reflexo: (p) => { espelho(p, [122, 150], [1, 0], [122, 47], 11, abriu(0)); return p.ate(1000); },
  Esquina: (p) => { espelho(p, [55, 50], [1, 0], [55, 135], 10, passa(46, 135, 64, 135)); espelho(p, [55, 135], [0, 1], [152, 135], 13, abriu(0)); return p.ate(1000); },
  Metade: (p) => { espelho(p, [87, 112], [1, 0], [84, 41], 10, abriu(1)); return p.ate(1000); },
  Lagoa: (p) => { p.usa('Água'); for (let k = 0; k < 40 && !p.jogo.J.fim; k++) { p.segura(86, 100, 24); p.quadros(70); } return p.ate(1000); },
  Vitral: (p) => { espelho(p, [40, 89], [1, 0], [98, 125], 13, passa(144, 120, 144, 186, 1)); const h = alturaDaCor(p, 144, 1); espelho(p, [144, h], [104, h - 89], [144, 41], 12, abriu(0)); return p.ate(1000); },
  Prisma: (p) => { p.usa('Prisma'); p.peca(46, 150); return p.ate(1000); },
  'Buquê': (p) => { espelho(p, [130, 134.5], VERM, [58, 37], 9, abriu(0)); espelho(p, [142, 102], VERDE, [101, 37], 9, abriu(1)); return p.ate(1000); },
  'Reunião': (p) => { espelho(p, [76, 113], AZUL, [112, 114], 9, abriu(0, 4)); espelho(p, [146, 131], VERM, [112, 114], 9, abriu(0, 1)); return p.ate(1000); },
  Concha: (p) => { espelho(p, [34, 100], [1, 0], [122, 158], 14, passa(122, 136, 122, 184)); return p.ate(3000); },
  Cometa: (p) => { espelho(p, [80, 58], [1, 0], [80, 126], 9, passa(50, 126, 104, 126)); return p.ate(3000); },
  Eclipse: (p) => { p.usa('Pó de concha'); for (let k = 0; k < 6; k++) p.segura(102, 110, 60); return p.ate(3000); },
  Aurora: (p) => { p.usa('Prisma'); p.peca(46, 150); espelho(p, [92, 142], VERM, [63, 41], 8, abriu(1)); return p.ate(3000); },
};

export const entalha = (p, ...l) => { p.usa('Entalhar'); for (const r of l) p.t(r); };
export const despeja = (p, x, h) => { p.usa('Metal'); for (let k = 0, antes = -1; k < 40 && p.jogo.J.cota[24] > 0 && p.jogo.J.cota[24] !== antes; k++) { antes = p.jogo.J.cota[24]; p.segura(x, h, 10); } };   // segura o dedo até encher
export const molha = (p, x, h) => { p.usa('Água'); for (let k = 0; k < 10; k++) p.segura(x, h, 20); };
export const disco = (x, h, r) => { const l = []; for (let q = r - 2; q > 0; q -= 3.5) for (let a = 0; a <= 6.4; a += 0.4) l.push([x + Math.cos(a) * q, h + Math.sin(a) * q]); return [...l, [x, h]]; };
export const bloco = (x0, h0, x1, h1) => { const l = []; let s = false; for (let h = h1 - 2; h >= h0 + 2; h -= 3.5) { l.push(...(s ? [[x1 - 2, h], [x0 + 2, h]] : [[x0 + 2, h], [x1 - 2, h]])); s = !s; } return l; };
const metal = {
  Sino: (p) => { entalha(p, [[98, 132], [122, 132]], [[110, 152], [110, 132]]); despeja(p, 110, 140); return p.ate(1500); },
  Ponte: (p) => { entalha(p, [[44, 112], [130, 112]], [[88, 136], [88, 112]]); despeja(p, 88, 125); return p.ate(4000); },
  Roda: (p) => { entalha(p, disco(42, 142, 11)); despeja(p, 42, 146); return p.ate(2500); },
  Contrapeso: (p) => { entalha(p, bloco(32, 112, 76, 134)); despeja(p, 54, 130); return p.ate(4000); },
  Emenda: (p) => { entalha(p, [[60, 114], [68, 112], [72, 86], [78, 78], [98, 78], [104, 86], [108, 112], [116, 114]], [[70, 130], [70, 112]]); despeja(p, 70, 122); return p.ate(2500); },
  Cabo: (p) => { entalha(p, [[22, 112], [126, 112]], [[70, 136], [70, 112]]); despeja(p, 70, 125); return p.ate(5000); },
  Barco: (p) => { entalha(p, [[60, 138], [60, 110], [116, 110], [116, 138]]); despeja(p, 60, 132); despeja(p, 116, 132); return p.ate(4000); },
  Marreta: (p) => { entalha(p, bloco(76, 112, 100, 126), [[88, 146], [88, 120]]); despeja(p, 88, 124); molha(p, 88, 152); return p.ate(2500); },
  Gancho: (p) => { entalha(p, [[32, 118], [32, 150], [72, 150], [72, 118]], [[36, 118], [36, 146], [68, 146], [68, 118]], [[52, 162], [52, 150]]); despeja(p, 52, 150); return p.ate(4000); },
  Boliche: (p) => { entalha(p, disco(40, 144, 11), [[40, 168], [40, 150]]); despeja(p, 40, 148); molha(p, 40, 174); return p.ate(2500); },
  'Carrilhão': (p) => { entalha(p, disco(56, 142, 11), bloco(100, 130, 126, 146), [[113, 164], [113, 146]]); despeja(p, 56, 146); despeja(p, 113, 142); molha(p, 113, 172); return p.ate(3000); },
};

// o dedo frio: `anda` arrasta devagar, para a lava acompanhar (v é quantas células por quadro); `frio` segura num ponto
export const anda = (p, pts, v = 0.3) => {
  const l = [pts[0]]; for (let k = 1; k < pts.length; k++) { const [a, b] = pts[k - 1], [c, d] = pts[k], n = Math.ceil(Math.hypot(c - a, d - b) / 10); for (let q = 1; q <= n; q++) l.push([a + ((c - a) * q) / n, b + ((d - b) * q) / n]); }
  p.usa('Esfriar'); p.t(l, v);
};
// esfria a língua de lava até a pedra parar no berço; se ela se perde, a palha volta e a pessoa esfria de novo
const lapida = (p, pts) => {
  const { jogo } = p, [a, b, c, d] = jogo.J.def.berco, la = () => jogo.metal.pecas.some((q) => q.joia && q.x > a && q.x < c && jogo.H - q.y > b && jogo.H - q.y < d);
  for (let k = 0; k < 9 && !jogo.J.fim; k++) { const [x, h] = pts.at(-1); anda(p, k ? [...pts, [x + 6, h + 2]] : pts, 1); for (let n = 0; n < 12 && !jogo.J.fim && !la(); n++) p.quadros(40); if (la()) { p.quadros(200); if (la()) return; } }
};
export const frio = (p, x, h, n) => { p.usa('Esfriar'); p.segura(x, h, n); };
const lava = {
  'Língua': (p) => { p.quadros(300); anda(p, [[48, 114], [122, 90]], 1); return p.ate(2000); },
  Represa: (p) => { anda(p, [[112, 56], [112, 104]], 1); return p.ate(3000); },
  Crosta: (p) => { anda(p, [[46, 58], [134, 58]], 1); return p.ate(3000); },
  Pedregulho: (p) => { for (let k = 0; k < 5 && !p.jogo.J.fim; k++) { frio(p, 88, 130, 240); p.quadros(200); } return p.ate(300); },
  Tampa: (p) => { for (let k = 0; k < 5 && !p.jogo.J.fim; k++) { frio(p, 88, 130, 240); p.quadros(500); } return p.ate(2500); },
  Cratera: (p) => { for (let k = 0; k < 3 && !p.jogo.J.fim; k++) { anda(p, [[57, 62], [57, 92]], 1); anda(p, [[87, 62], [88, 80], [100, 80]], 1); p.ate(900); } return p.ate(100); },
  Comporta: (p) => { for (let k = 0; k < 4 && p.jogo.metal.pratos[0].d < 18; k++) { frio(p, 32, 130, 260); p.quadros(260); } anda(p, [[82, 39], [142, 39]], 1); return p.ate(4000); },
  'Chaminés': (p) => { frio(p, 44, 86, 260); frio(p, 88, 98, 260); return p.ate(3000); },
  'Canhão': (p) => { for (let k = 0; k < 4 && !p.jogo.J.fim; k++) { frio(p, 88, 68, 160); p.quadros(500); } return p.ate(500); },
  Jangada: (p) => { p.quadros(300); anda(p, [[24, 110], [66, 92]], 1); return p.ate(5000); },
  Bica: (p) => { p.quadros(300); anda(p, [[34, 116], [68, 103]], 1); return p.ate(5000); },
  Ilha: (p) => { for (let k = 0; k < 4 && !p.jogo.J.fim; k++) { anda(p, [[45, 54], [45, 86]], 1); anda(p, [[75, 54], [76, 80]], 1); p.ate(900); } return p.ate(100); },
};

// as fases de NOVAS, que entraram depois
Object.assign(agua, {
  Barragem: (p) => { p.usa('Cavar'); p.t([[46, 70], [112, 66]], 3); p.t([[46, 77], [112, 74]], 3); return p.ate(5000); },
  'Duas águas': (p) => { p.usa('Cavar'); p.t([[46, 98], [58, 92], [78, 58], [106, 26]], 3); return p.ate(6000); },
  Passarela: (p) => { p.usa('Pedra fria'); p.peca(65, 94); p.quadros(900); p.peca(117, 85, [65, 94]); return p.ate(5000); },
});
Object.assign(eletricidade, {
  Bomba: (p) => { p.usa('Fio'); p.t([[62, 44], [68, 50], [101, 50], [101, 58]]); p.t([[113, 44], [122, 40], [122, 14], [53, 14], [53, 56], [74, 58]]); return p.ate(5000); },
  Varal: (p) => { p.usa('Fio'); p.t([[70, 136], [70, 92], [76, 92]]); p.t([[101, 92], [112, 92], [112, 66]]); p.t([[124, 136], [124, 92], [130, 92]]); p.t([[155, 92], [162, 92], [162, 66]]); return p.ate(2000); },
  'Contramão': (p) => { p.usa('Pilha'); p.peca(76, 33); p.usa('Fio'); p.t([[81, 144], [98, 144]]); return p.ate(2000); },
  Chaleira: (p) => { p.usa('Fio'); p.t([[64, 80], [74, 70], [74, 30]]); return p.ate(5000); },
  'Ladrão': (p) => { p.usa('Borracha'); p.t([[58, 72], [118, 72]]); return p.ate(2000); },
});

Object.assign(planta, {
  Jardim: (p) => { p.usa('Parede'); p.t([[150, 126], [98, 100]]); return p.ate(5000); },
  'Maré baixa': (p) => { p.usa('Cipó'); p.t([[52, 60], [52, 78], [68, 76], [69, 44]]); p.t([[124, 60], [124, 78], [108, 76], [107, 44]]); return p.ate(9000); },
});
Object.assign(fogo, {
  Degelo: (p) => { p.usa('Fogo'); for (let k = 0; k < 6 && !p.jogo.J.fim; k++) { p.segura(117, 103, 30); p.quadros(80); } return p.ate(3000); },
  'Fogão': (p) => { p.usa('Parede'); p.t([[64, 100], [100, 116]]); p.quadros(200); p.usa('Cipó'); p.t([[28, 41], [44, 62], [90, 90], [124, 86], [146, 84]]); return p.ate(3000); },
  Esmeril: (p) => { p.usa('Parede'); p.t([[72, 101], [90, 101]]); return p.ate(3000); },
});

Object.assign(vento, {
  Cachoeira: (p) => { rampas(p, [[28, 33], [40, 39], [49, 49], [56, 63]]); return p.ate(4000); },
  'Dragão': (p) => { p.usa('Soprar'); for (let k = 0; k < 14 && !p.jogo.J.fim; k++) { p.t([[20, 56], [44, 72], [70, 96]], 5); p.quadros(20); p.t([[64, 92], [96, 92], [120, 76]], 5); p.quadros(30); } return p.ate(1000); },
  Fumaceira: (p) => { p.usa('Parede'); p.t([[36, 102], [36, 156]]); return p.ate(3000); },
  Abrigo: (p) => { rampas(p, [[84, 62], [84, 94]]); return p.ate(5000); },
});
Object.assign(luz, {
  'Meio-dia': (p) => { espelho(p, [82, 146], [0, -1], [22, 113], 8, abriu(0)); espelho(p, [95, 112], [0, -1], [154, 113], 8, abriu(1)); return p.ate(1000); },
  'Dois vitrais': (p) => { espelho(p, [28, 100], [1, 0], [52, 125], 9, passa(88, 128, 88, 186, 1)); const h = alturaDaCor(p, 88, 1); espelho(p, [88, h], [60, h - 100], [156, 40], 12, abriu(0)); return p.ate(1000); },
});

Object.assign(metal, {
  Moeda: (p) => { entalha(p, disco(42, 142, 10)); despeja(p, 42, 146); return p.ate(4000); },
  Calha: (p) => { entalha(p, [[62, 80], [118, 76]]); for (const [x, h] of [[74, 80], [92, 79], [110, 78], [74, 81]]) despeja(p, x, h); return p.ate(4000); },
  Espeto: (p) => { entalha(p, [[50, 148], [88, 148], [126, 148]], [[88, 148], [88, 110]]); despeja(p, 88, 146); return p.ate(4000); },
});
Object.assign(lava, {
  'Duas saídas': (p) => { anda(p, [[110, 45], [110, 84]], 1); p.quadros(700); for (let k = 0; k < 6 && !p.jogo.J.fim; k++) { anda(p, [[56, 58], [28, 51]], 1); p.ate(900); } return p.ate(100); },
  'Rojão': (p) => { for (let k = 0; k < 6 && !p.jogo.J.fim; k++) { frio(p, 88, 68, 160); p.quadros(500); } return p.ate(500); },
});

const forca = {
  Moinho: (p) => { rampas(p, [[24, 126], [112, 92]]); return p.ate(2500); },
  Leque: (p) => { rampas(p, [[52, 152], [29, 136]]); return p.ate(3000); },
  Recado: (p) => { espelho(p, [40, 150], [1, 0], [40, 40], 11, () => p.jogo.comps.some((c) => c && c.k === 7 && c.sol > 6)); p.quadros(200); espelho(p, [116, 150], [0, 1], [154, 107], 11, abriu(0)); return p.ate(1500); },
  Soma: (p) => { rampas(p, [[62, 104], [30, 92]]); return p.ate(2500); },
  'Telefone sem fio': (p) => { rampas(p, [[52, 154], [29, 140]], [[96, 118], [112, 108], [128, 92], [138, 74]]); return p.ate(3000); },
  Caldeira: (p) => { p.quadros(300); anda(p, [[24, 102], [48, 66]], 1); return p.ate(6000); },
  Viga: (p) => { entalha(p, [[44, 120], [130, 120]], [[88, 144], [88, 120]]); despeja(p, 88, 133); return p.ate(3000); },
  Rodízio: (p) => { rampas(p, [[34, 164], [56, 158], [78, 142], [97, 122]], [[34, 38], [58, 44], [78, 56], [97, 73]]); return p.ate(3000); },
  Eclusa: (p) => { espelho(p, [146, 158], [1, 0], [146, 140], 11, () => p.jogo.comps.some((c) => c && c.k === 7 && c.sol > 6)); voltas(p, 70, 108, 96, 5, [[50, 102]], [[118, 110], [126, 102]]); return p.ate(4000); },
  Ninho: (p) => { p.quadros(300); lapida(p, [[36, 136], [72, 114]]); return p.ate(3000); },
  Gruta: (p) => { rampas(p, [[84, 66], [93, 57], [105, 57], [115, 65]]); p.quadros(200); lapida(p, [[28, 144], [60, 122]]); return p.ate(3500); },
};

// o dedo que cava, a escora que se ajusta ao vão, a terra que se despeja e a chama que coze
export const cava = (p, ...l) => { p.usa('Cavar'); for (const r of l) { p.t(r, 2); p.quadros(4); } };
export const escora = (p, x, h) => { p.usa('Escora'); p.segura(x, h, 3); p.quadros(6); };
// cava aos poucos, um palmo na frente do tatu, que vem atrás do dedo: ninguém escora nada
export const acompanha = (p, x0, x1, h = 49, atras = 14, n = 1500) => {
  const t = p.jogo.terra.tatus[0]; p.usa('Cavar'); let x = x0, parado = 0;
  for (let k = 0; k < n && !p.jogo.J.fim; k += 4) { if (x <= x1 && (t.x + atras >= x || (parado += 4) > 90)) { p.t([[x, h], [x, h + 4]], 2); x += 5; parado = 0; } else p.quadros(4); }
};
export const joga = (p, x, h, n) => { p.usa('Terra'); p.segura(x, h, n); };
export const chama = (p, pts) => { p.usa('Fogo'); p.t(pts, 1); };
// quem erra um pouco olha e passa o dedo de novo onde sobrou terra
const insiste = (p, vezes, faz, espera = 500) => { for (let k = 0; k < vezes && !p.jogo.J.fim; k++) { faz(k); p.ate(espera); } return p.ate(3000); };
const terra = {
  'Túnel': (p) => { cava(p, [[70, 49], [104, 49]]); return p.ate(2500); },
  Escora: (p) => { cava(p, [[40, 49], [62, 49]]); escora(p, 58, 48); cava(p, [[60, 49], [84, 49]]); escora(p, 82, 48); cava(p, [[84, 49], [108, 49]]); escora(p, 106, 48); cava(p, [[108, 49], [136, 49]]); return insiste(p, 3, (k) => { if (k) cava(p, [[44, 49], [136, 49]]); }, 1600); },
  Arco: (p) => insiste(p, 2, () => cava(p, [[48, 49], [87, 86], [126, 49]]), 2600),
  Monte: (p) => { joga(p, 100, 100, 400); return p.ate(4000); },
  'Matacão': (p) => { for (let h = 92; h > 34; h -= 7) { const x = 66 + (92 - h) * 0.55; cava(p, [[x, h], [104, h]]); if (p.jogo.J.fim) break; } return p.ate(2500); },
  Desvio: (p) => { p.usa('Parede'); p.t([[56, 77], [128, 54]], 2); return insiste(p, 2, () => { for (let h = 104; h > 80; h -= 6) cava(p, [[38 + (104 - h) * 0.7, h], [64, h]]); }); },
  Elevador: (p) => { cava(p, [[88, 78], [88, 60]]); return p.ate(5000); },
  Queda: (p) => insiste(p, 2, () => { for (let h = 131; h > 100; h -= 6) cava(p, [[84 + (131 - h) * 0.4, h], [125, h]]); }),
  Lama: (p) => { p.usa('Água'); for (let k = 0; k < 16 && !p.jogo.J.fim; k++) { p.segura(k % 2 ? 58 : 90, 144, 30); p.quadros(260); } return p.ate(2000); },
  Forno: (p) => { const vai = (x) => { cava(p, [[x, 50], [x + 14, 50]]); chama(p, [[x + 2, 50], [x + 14, 50]]); p.quadros(120); }; for (let x = 48; x < 124; x += 14) vai(x); return insiste(p, 2, (k) => { if (k) cava(p, [[48, 49], [128, 49]]); }, 3000); },
  Aqueduto: (p) => { chama(p, [[46, 99], [86, 89], [128, 79]]); chama(p, [[128, 79], [86, 89], [46, 99]]); p.quadros(200); p.usa('Água'); p.segura(30, 104, 1300); return p.ate(4000); },
  Mina: (p) => { const t = () => p.jogo.terra.tatus[0]; for (let k = 0; k < 4000 && t().x < 84; k++) { if (k === 2) p.segura(88, 100, 1); p.quadros(1); } cava(p, [[94, 49], [118, 49]]); p.usa('Escora'); p.peca(114, 48, [36, 76]); cava(p, [[116, 49], [148, 49]]); p.usa('Escora'); p.peca(142, 48, [60, 76]); cava(p, [[144, 49], [160, 49]]); return insiste(p, 3, (k) => { if (k) cava(p, [[94, 49], [160, 49]]); }, 1600); },
  Aterro: (p) => { cava(p, [[56, 110], [72, 104]], [[54, 104], [72, 98]], [[54, 98], [72, 92]], [[52, 92], [72, 86]], [[56, 86], [72, 80]]); p.quadros(300); return insiste(p, 3, (k) => { joga(p, 104, 66, k ? 40 : 120); joga(p, 70, 66, k ? 40 : 120); }, 700); },
};

const duplas = {
  Trepadeira: (p) => { reflete(p, [24, 170], [-1, 0], [24, 110], 15, passa(14, 125, 34, 125)); reflete(p, [24, 110], [0, -1], [150, 110], 15, passa(120, 100, 120, 120)); reflete(p, [150, 110], [1, 0], [150, 68], 15, passa(140, 80, 160, 80)); reflete(p, [150, 68], [0, -1], [40, 68], 15, passa(60, 58, 60, 78)); return p.ate(5000); },
  'Arco-íris': (p) => { rampas(p, [[52, 166], [118, 142]]); return p.ate(2500); },
  Guindaste: (p) => { voltas(p, 74, 102, 114, 4, [[56, 136], [64, 128]], [[110, 126], [121, 136]]); return p.ate(2500); },
  Soprano: (p) => { for (let k = 0; k < 8 && !p.jogo.metal.sinos[0].tocou; k++) { frio(p, 40, 130, 240); p.quadros(300); } return p.ate(2000); },
  Dique: (p) => { rampas(p, [[116, 148], [142, 178]]); return p.ate(4000); },
  'Fundição': (p) => { p.quadros(200); anda(p, [[24, 138], [72, 103]], 1); return p.ate(4000); },
  Salmoura: (p) => { rampas(p, [[62, 150], [112, 116]]); return p.ate(4000); },
  Barca: (p) => { rampas(p, [[5, 82], [22, 104], [48, 104]]); return p.ate(3000); },
  'Porta de gelo': (p) => { reflete(p, [30, 168], [-1, 0], [30, 84], 15, passa(20, 110, 40, 110)); reflete(p, [30, 84], [0, -1], [154, 83], 15, passa(90, 74, 90, 92)); return p.ate(4000); },
  Florada: (p) => { reflete(p, [159, 112], [1, 0], [159, 172], 11, passa(149, 140, 169, 140)); reflete(p, [159, 172], [0, 1], [120, 172], 11, passa(142, 160, 142, 184)); return p.ate(4000); },
};

// Reação em cadeia: monta tudo, solta e só olha. Se não deu, De novo, apaga e monta outra vez, como a pessoa faria.
const cadeiaDe = (monta, max) => (p) => {
  for (let k = 0; k < 4; k++) {
    if (k) { p.usa('De novo'); p.quadros(5); p.usa('Apagar'); const d = p.jogo.J.def; for (const [x0, h0, x1, h1] of [d.zona, d.zona2].filter(Boolean)) for (let h = h0; h <= h1; h += 3) p.t([[x0, h], [x1, h]], 12); }
    monta(p, k); p.usa('Soltar'); if (p.ate(max) !== 'segue') break;
  }
  return p.jogo.J.fim || 'segue';
};
const parede = (p, ...l) => { p.usa('Parede'); for (const pts of l) p.t(pts, 6); };
const quase = {
  'Um palmo': (p) => { parede(p, [[48, 118], [36, 110]]); return p.ate(2500); },
  'Dois copos': (p) => { parede(p, [[93, 112], [60, 98]]); p.quadros(1500); p.usa('Apagar'); for (let h = 94; h < 118; h += 3) p.t([[56, h], [98, h]], 12); parede(p, [[83, 112], [116, 98]]); return p.ate(2500); },
  'Uma tábua': (p) => {
    const t = () => p.jogo.terra.tatus[0].x, passou = (x) => { for (let k = 0; k < 6000 && t() < x; k++) p.quadros(1); }; let antes = null;
    for (const v of [[29, 53, 99], [81, 105, 85], [133, 157, 71]]) {
      if (antes) { passou(antes[1] + 2); p.usa('Apagar'); for (const d of [-2, 2]) p.t([[antes[0] - 4, antes[2] + d], [antes[1] + 5, antes[2] + d]], 8); }
      parede(p, [[v[0], v[2]], [v[1], v[2]]]); antes = v;
    }
    return p.ate(4000);
  },
  'Um espelho': (p) => { p.usa('Espelho'); p.t([[86, 94], [98, 106]]); return p.ate(1500); },
  'Fósforo': (p) => { p.usa('Fogo'); p.t([[60, 102], [64, 102]]); return p.ate(4000); },
  'Duas trincas': (p) => { p.usa('Pedra fria'); p.peca(83, 160); p.quadros(1800); p.t([[83, 160], [100, 130], [137, 98]]); return p.ate(4000); },
  'Luz emprestada': (p) => { p.usa('Fio'); p.t([[58, 50], [40, 38]]); p.quadros(2500); p.usa('Apagar'); p.t([[56, 49], [42, 40]], 20); p.usa('Fio'); p.t([[58, 50], [84, 62]]); return p.ate(1500); },
  'Dois palmos': (p) => { p.usa('Cavar'); p.t([[67, 152], [54, 152]], 10); p.t([[50, 126], [63, 126]], 10); return p.ate(6000); },
  'Uma semente': (p) => { p.usa('Semente'); p.segura(27, 58, 2); return p.ate(6000); },
  'Mãos vazias': (p) => {
    p.usa('Apagar'); p.t([[69, 136], [69, 95]], 20); p.t([[66, 95], [66, 136]], 20); p.t([[20, 111], [50, 127]], 20); p.t([[50, 129], [20, 115]], 20); 
    parede(p, [[36, 122], [86, 88]]); return p.ate(3000);
  },
};
const grande = {
  Octeto: (p) => { entalha(p, [[138, 151], [158, 151]], [[148, 164], [148, 151]]); despeja(p, 148, 158); p.quadros(200); p.usa('Cipó'); p.t([[60, 122], [80, 110], [103, 114]]); for (let h = 162; h > 142; h -= 5) cava(p, [[32, h], [48, h]]); return p.ate(4000); },
  Septeto: (p) => { for (let h = 106; h > 72; h -= 5) cava(p, [[31, h], [49, h]]); p.quadros(1200); rampas(p, [[106, 94], [131, 84]]); p.quadros(600); reflete(p, [84, 170], [-1, 0], [84, 138], 9, passa(80, 150, 88, 150)); return p.ate(3000); },
  Sexteto: (p) => { for (let k = 0; k < 6 && p.jogo.metal.pratos[0].d < 10; k++) { frio(p, 18, 120, 240); p.quadros(300); } rampas(p, [[86, 138], [108, 122]]); return p.ate(4000); },
  Trio: (p) => { p.usa('Cipó'); p.t([[96, 46], [96, 90], [94, 120]]); p.quadros(2500); for (let k = 0; k < 4 && !p.jogo.J.fim; k++) { p.t([[42, 68], [28, 63], [14, 60]]); p.ate(700); } return p.ate(1500); },
  Quarteto: (p) => { rampas(p, [[28, 66], [48, 50]]); p.usa('Fio'); p.t([[29, 115], [34, 120], [34, 146], [26, 149]]); return p.ate(6000); },
  Quinteto: (p) => { reflete(p, [96, 176], [1, 0], [96, 149], 14, passa(86, 164, 106, 164)); reflete(p, [96, 149], [0, -1], [150, 149], 14, passa(120, 142, 120, 156)); p.usa('Semente'); p.segura(24, 50, 2); p.quadros(60); rampas(p, [[54, 88], [34, 72]]); for (let k = 0; k < 2; k++) { p.quadros(900); if (p.jogo.plantas.length || p.jogo.J.fim) break; p.usa('Semente'); p.segura(24, 50, 2); } return p.ate(8000); },
  'Tudo reage': (p) => {
    for (let h = 72; h > 50; h -= 4) cava(p, [[78, h], [116, h]]);
    rampas(p, [[159, 61], [139, 50]]); p.quadros(300); reflete(p, [103, 175], [-1, 0], [103, 60], 12, passa(97, 75, 109, 75));
    lapida(p, [[26, 154], [56, 134]]); return p.ate(3000);
  },
};
const cadeia = {
  Partida: cadeiaDe((p) => rampas(p, [[42, 148], [64, 124]], [[166, 96], [142, 78]]), 900),
  'Três sinos': cadeiaDe((p) => rampas(p, [[42, 146], [74, 134]], [[92, 100], [56, 86]], [[42, 58], [118, 38]]), 1500),
  Caco: cadeiaDe((p) => { rampas(p, [[42, 144], [74, 108]], [[160, 92], [142, 66]]); espelho(p, [38, 90], [0, 1], [80, 60], 11); }, 1500),
  Estopim: cadeiaDe((p) => { p.usa('Cipó'); p.t([[20, 54], [40, 90], [60, 124]]); rampas(p, [[50, 84], [90, 62]]); }, 2500),
  Regata: cadeiaDe((p) => { rampas(p, [[88, 172], [15, 152]]); p.usa('Fio'); p.t([[11, 112], [11, 100]]); p.t([[31, 112], [31, 98]]); }, 2000),
  'Peso leve': cadeiaDe((p) => { rampas(p, [[42, 148], [60, 126]], [[98, 104], [144, 66]]); espelho(p, [66, 70], [1, 0], [66, 20], 11); }, 2000),
  'Cubo de gelo': cadeiaDe((p) => { rampas(p, [[160, 112], [122, 84]], [[90, 80], [64, 50]]); reflete(p, [24, 136], [0, 1], [70, 136], 14, passa(50, 126, 50, 146, 7, 5)); }, 2500),
  'Faísca': cadeiaDe((p) => { rampas(p, [[56, 142], [28, 104]], [[114, 92], [146, 56]]); p.usa('Cipó'); p.t([[108, 48], [106, 102], [128, 112]]); }, 3000),
  Passagem: cadeiaDe((p, k) => { if (!k) { cava(p, [[34, 49], [60, 49]]); escora(p, 54, 48); cava(p, [[58, 49], [84, 49]]); escora(p, 74, 48); cava(p, [[82, 49], [92, 49]]); } rampas(p, [[42, 146], [92, 122]]); }, 1500),
  'Um empurrão': cadeiaDe((p) => rampas(p, [[42, 144], [68, 126]], [[40, 62], [55, 46]], [[146, 108], [119, 84]]), 1500),
};

export const SOLUCOES = { agua, planta, eletricidade, fogo, vento, luz, metal, lava, terra, forca, duplas, cadeia, quase, grande };
