// Como a planta de verdade se comporta, fora da solução das fases.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';

const CAULE = 26, SEIVA = 25, BORRACHA = 11, TERRA = 24;
const regada = (n, q, opcoes) => { const p = fase('planta', n, opcoes); p.segura(5, 5, 1); p.quadros(q); return p; };
const largura = (p, h) => { const { jogo } = p, y = jogo.H - 1 - h; let n = 0; for (let x = 0; x < jogo.W; x++) n += jogo.mat[y * jogo.W + x] === CAULE; return n; };

test('o caule engrossa embaixo e vira tronco, e a ponta floresce no sol', () => {
  const p = regada('Janela', 120), fino = largura(p, 33);
  p.quadros(420);
  assert.ok(largura(p, 33) >= fino + 2, `${fino} para ${largura(p, 33)}`);
  assert.equal(p.jogo.abertas().length, 1);
  assert.ok(p.jogo.dat.some((d, i) => p.jogo.mat[i] === CAULE && d & 128), 'nenhum trecho virou tronco');
});

test('sem água a semente brota e para', () => {
  const p = fase('planta', 'Semente'); p.usa('Semente'); p.segura(129, 60, 2); p.quadros(900);
  assert.equal(p.jogo.plantas.length, 1);
  assert.equal(p.jogo.plantas[0].ramos[0].p.length, 1);
});

test('ponta verde cortada vira duas; tronco cortado sangra e a seiva vira borracha', () => {
  const p = regada('Poda', 210), planta = p.jogo.plantas[0];
  p.usa('Cortar'); const [x, y] = planta.ramos[0].p.at(-6), h = p.jogo.H - 1 - y;
  p.t([[x - 6, h - 12], [x + 6, h + 12]], 3);
  assert.equal(planta.ramos.length, 3);
  const q = fase('planta', 'Vazamento'); q.usa('Cortar'); q.t([[70, 80], [70, 130]], 3); q.quadros(60);
  assert.equal(q.jogo.plantas[0].ramos.length, 1);
  assert.ok(q.conta(SEIVA) > 0);
  q.quadros(1200);
  assert.equal(q.conta(SEIVA), 0);
  assert.ok(q.conta(BORRACHA) > 60);
});

test('a semente boia e só brota na terra', () => {   // com o lado baixo do poço fechado: sem isso, a água transborda e a leva embora, que é o problema da fase
  for (const semente of [1, 2, 8, 10, 12, 16]) {
    const p = fase('planta', 'Boia', { semente }), s = p.jogo.sementes[0], fundo = s.y;
    p.usa('Parede'); p.t([[22, 51], [22, 74]]);
    p.usa('Água'); for (let k = 0; k < 3; k++) { p.segura(38, 90, 40); p.quadros(80); }
    assert.ok(s.y < fundo - 6, `sorteio ${semente}: ${fundo} para ${s.y}`);
    assert.equal(p.jogo.plantas.length, 0);
  }
});

test('mudar a altura da tela leva a planta junto', () => {
  const p = regada('Janela', 200), { jogo } = p, ramo = jogo.plantas[0].ramos[0], alto = (e) => jogo.H - e[1], antes = alto(ramo.p[3]);
  p.area.altura = 700; jogo.mede(); p.quadros(5);
  assert.ok(Math.abs(alto(ramo.p[3]) - antes) < 0.01);
  p.usa('Parede'); p.t([[20, 130], [56, 130]]);
  assert.ok(['ganhou', 'perdeu'].includes(p.ate(3000)));
  assert.deepEqual(p.erros, []);
});

test('o caule não come a terra nem a pedra', () => {
  const p = fase('planta', 'Janela'), terra = p.conta(TERRA), pedra = p.conta(1);
  p.segura(5, 5, 1); p.quadros(500);
  assert.equal(p.conta(TERRA), terra);
  assert.equal(p.conta(1), pedra);
});

test('a área pode mudar de tamanho ao entrar numa fase', () => {   // no celular, a paleta da fase tem outra altura
  const p = fase('planta', 'Semente');
  for (const c of p.jogo.CAPITULOS) for (const f of c.fases) {
    p.area.altura = p.area.altura === 570 ? 480 : 570;
    p.jogo.vai('fase', f); p.quadros(3);
    assert.equal(p.jogo.J.def, f);
  }
  assert.deepEqual(p.erros, []);
});
