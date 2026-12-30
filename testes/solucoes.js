// Uma solução conhecida para cada fase, por capítulo. Contém spoilers.
const fogo = {
  1: (p) => { p.usa('Planta'); p.t([[107, 91], [85, 86]]); p.t([[51, 87], [34, 70], [20, 57]]); return p.ate(3000); },
  2: (p) => { p.usa('Parede'); p.t([[122, 82], [122, 102]]); p.usa('Fogo'); p.segura(106, 60, 25); return p.ate(4000); },
  3: (p) => {
    p.usa('Fogo'); p.segura(108, 69, 25); p.quadros(150);
    for (let k = 0; k < 14 && !p.jogo.J.fim; k++) { p.t([[80, 25], [130, 25]], 3); p.quadros(120); }
    return p.ate(3000);
  },
  4: (p) => { p.usa('Fogo'); for (let k = 0; k < 9 && !p.jogo.J.fim; k++) { p.segura(67, 124, 14); p.segura(109, 124, 14); } return p.ate(2500); },
  5: (p) => { p.usa('Fio'); p.t([[52, 39], [62, 39], [70, 52], [98, 52], [98, 62], [20, 62], [20, 39], [25, 39]]); return p.ate(3000); },
  6: (p) => { p.usa('Motor'); p.peca(75, 68); p.quadros(120); p.usa('Parede'); p.t([[67, 85], [84, 85]]); return p.ate(4000); },
  7: (p) => { p.usa('Lupa'); p.peca(104, 80); return p.ate(3000); },
  8: (p) => {
    p.usa('Planta'); p.t([[77, 61], [78, 89]]);
    p.usa('Fio'); p.t([[42, 35], [58, 35], [72, 41], [72, 50], [11, 50], [11, 35], [15, 35]]);
    return p.ate(5000);
  },
};

const agua = {
  1: (p) => { p.usa('Parede'); p.t([[60, 92], [130, 68]]); return p.ate(3000); },
  2: (p) => { p.usa('Cavar'); p.t([[126, 60], [122, 74], [100, 86], [56, 100], [54, 136]], 3); return p.ate(4000); },
  3: (p) => { p.usa('Areia'); for (let k = 0; k < 12 && !p.jogo.J.fim; k++) { p.segura(116, 112, 30); p.quadros(60); } return p.ate(3000); },
  4: (p) => { p.usa('Parede'); p.t([[22, 62], [88, 32]]); return p.ate(5000); },
  5: (p) => { p.usa('Parede'); p.t([[107, 150], [107, 118]]); return p.ate(5000); },
  6: (p) => {
    p.usa('Pedra fria'); p.peca(62, 44); p.quadros(500);
    p.peca(113, 44, [62, 44]); return p.ate(5000);
  },
  7: (p) => { p.usa('Água'); p.segura(94, 140, 60); p.usa('Pedra fria'); p.peca(94, 136); return p.ate(5000); },
  8: (p) => { p.usa('Parede'); p.t([[18, 76], [66, 32]]); p.usa('Pedra fria'); p.peca(134, 142); return p.ate(9000); },
};

export const SOLUCOES = { agua, fogo };
