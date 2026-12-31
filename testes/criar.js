// O que os testes do modo livre usam para criar cenas: pelo menu, com o dedo, como o jogador.
import { livre } from './pagina.js';

export const toque = (p, nome, x, y) => { p.usa(nome); p.ev('pointerdown', x, y); p.quadros(3); p.ev('pointerup', x, y); };
export const risco = (p, nome, l) => { p.usa(nome); p.traco(l); };
export const nova = (semente = 1) => livre({ largura: 320, altura: 390, semente });
export const falhas = (p) => p.erros.map((e) => e?.stack || String(e));

// Descobre tudo, para os testes poderem usar também o que o menu esconde.
export function sabeTudo(p) { p.jogo.placar.anota('e', p.jogo.BESTIARIO.e.map((e) => e.id)); }

export const CENAS = {
  jardim(p) {
    const { H } = p.jogo;
    risco(p, 'Terra', [[5, H - 3], [90, H - 3]]); risco(p, 'Terra', [[5, H - 9], [90, H - 9]]);
    toque(p, 'Flor de vaso', 30, H - 60); toque(p, 'Fogueira', 120, H - 40); toque(p, 'Raio de sol', 60, 20); toque(p, 'Semente', 62, H - 30);
    toque(p, 'Cata-vento', 140, 80); toque(p, 'Respiradouro', 20, 80); toque(p, 'Pluma', 85, H - 30);
    p.quadros(40); risco(p, 'Água', [[60, H - 60], [64, H - 60]]); p.quadros(400);
  },
  luz(p) {
    const { H } = p.jogo;
    toque(p, 'Prego', 60, 60); toque(p, 'Facho de luz', 10, 120); toque(p, 'Girassol', 130, H - 20); toque(p, 'Tulipa azul', 100, H - 20); toque(p, 'Tulipa vermelha', 150, H - 20);
    risco(p, 'Vitral azul', [[60, 110], [60, 130]]); risco(p, 'Espelho', [[90, 130], [110, 110]]); risco(p, 'Molde', [[20, 150], [80, 200]]);
    toque(p, 'Sino', 130, 40); toque(p, 'Prato de peso', 120, H - 10); p.quadros(150);
  },
  lava(p) {
    const { H } = p.jogo;
    risco(p, 'Parede', [[10, H - 60], [70, H - 40]]); toque(p, 'Fenda que pinga', 40, 30); toque(p, 'Fenda que sobe', 130, H - 5);
    risco(p, 'Metal', [[90, 60], [130, 60]]); risco(p, 'Pedra de lava', [[100, 100], [150, 100]]); risco(p, 'Palha', [[90, 140], [130, 140]]); risco(p, 'Pedra em brasa', [[90, 160], [130, 160]]);
    risco(p, 'Rocha rachada', [[140, 120], [140, 160]]); risco(p, 'Fio encapado', [[10, 20], [160, 20]]); risco(p, 'Vitral verde', [[150, 30], [150, 80]]); p.quadros(200);
  },
  circuito(p) {
    risco(p, 'Fio', [[30, 90], [146, 90], [146, 180], [30, 180], [30, 90]]); toque(p, 'Pilha', 88, 183); toque(p, 'Lâmpada', 60, 86); toque(p, 'Motor', 115, 93);
    risco(p, 'Areia', [[100, 20], [130, 20]]); p.quadros(120);
  },
};
