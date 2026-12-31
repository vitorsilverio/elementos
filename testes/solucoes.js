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

export const SOLUCOES = { agua, planta, fogo };
