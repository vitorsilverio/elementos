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

export const SOLUCOES = { agua, planta, eletricidade, fogo };
