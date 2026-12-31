// O feixe de vento: anda reto, dobra inteiro numa rampa, se divide numa parede e só mexe no que é do capítulo dele.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';

const forca = (p, x, h) => { const { ax, ay } = p.jogo.vento, i = (p.jogo.H - 1 - h) * p.jogo.W + x; return [ax[i], -ay[i]]; };   // para a direita, para cima
const linha = (p, x0, h0, x1, h1) => { let n = 0; for (let x = x0; x <= x1; x++) for (let h = h0; h <= h1; h++) if (Math.hypot(...forca(p, x, h)) > 0.2) n++; return n; };
const parede = (p, ...l) => { p.usa('Parede'); for (const r of l) p.t(r); p.quadros(4); };

test('sem nada na frente, o vento vai reto e não alarga', () => {
  const p = fase('vento', 'Brisa'); p.quadros(80);
  assert.equal(linha(p, 40, 40, 40, 100), linha(p, 140, 40, 140, 100));
  assert.ok(forca(p, 100, 60)[0] > 0.7); assert.equal(Math.abs(forca(p, 100, 60)[1]) < 0.01, true);
});

test('a rampa vira o feixe sem o espremer, e a curva suave gasta pouco', () => {
  const p = fase('vento', 'Brisa'); p.quadros(80);
  const antes = linha(p, 40, 40, 40, 90);
  parede(p, [[64, 46], [84, 48], [98, 56], [108, 70], [114, 88], [116, 112]]);
  const depois = linha(p, 88, 124, 132, 124); assert.ok(depois >= antes * 0.75, `${antes} raias viraram ${depois}`);
  const [, sobe] = [80, 90, 96, 100, 104, 108].map((x) => forca(p, x, 124)).sort((a, b) => b[1] - a[1])[0];
  assert.ok(sobe > 0.55, `sobrou ${sobe}`);
});

test('parede de frente manda metade para cada lado', () => {
  const p = fase('vento', 'Partilha'); p.quadros(60); parede(p, [[130, 144], [130, 58]]);
  const cima = linha(p, 108, 135, 128, 135), baixo = linha(p, 108, 66, 128, 66);
  assert.ok(cima >= 6 && baixo >= 6 && Math.abs(cima - baixo) <= 4, `${cima} para cima e ${baixo} para baixo`);
});

test('nenhuma raia atravessa parede', () => {
  for (const n of ['Partilha', 'Duna', 'Temporal']) {
    const p = fase('vento', n); p.quadros(200);
    const { ax, ay } = p.jogo.vento; let dentro = 0;
    for (let i = 0; i < p.jogo.mat.length; i++) if (p.jogo.mat[i] === 1 && (ax[i] || ay[i])) dentro++;
    assert.equal(dentro, 0, n);
  }
});

test('apagar devolve só a parede que a pessoa desenhou', () => {
  const p = fase('vento', 'Brisa'), pedra = p.conta(1), cota = { ...p.jogo.J.cota };
  parede(p, [[70, 60], [100, 60]]); assert.ok(p.conta(1) > pedra);
  p.usa('Apagar'); for (const h of [58, 60, 62]) p.t([[66, h], [104, h]], 2);
  assert.equal(p.conta(1), pedra); assert.deepEqual({ ...p.jogo.J.cota }, cota);
  p.t([[60, 34], [60, 36]]); assert.equal(p.conta(1), pedra);
});

test('o sopro acaba, e fora da moldura não sai', () => {
  const p = fase('vento', 'Sopro'); p.usa('Soprar');
  const [k] = Object.keys(p.jogo.J.cota); p.t([[90, 185], [120, 185]]); assert.equal(p.jogo.vento.sopros.length, 0);
  p.t([[40, 150], [70, 150]]); assert.equal(p.jogo.vento.sopros.length, 1); assert.ok(p.jogo.J.cota[k] < 1800);
  p.quadros(60); assert.equal(p.jogo.vento.sopros.length, 0); assert.ok(p.jogo.vento.ax.every((v) => v === 0));
  p.jogo.J.cota[k] = 0; p.t([[40, 150], [70, 150]]); assert.equal(p.jogo.vento.sopros.length, 0);
});

test('a flor não bebe água do mar', () => {
  const p = fase('vento', 'Maresia'), { jogo } = p; p.segura(5, 190, 2);
  for (let k = 0; k < 40; k++) { for (let x = 121; x < 136; x++) { const i = (jogo.H - 1 - 66) * jogo.W + x; if (jogo.mat[i] === 0) jogo.poe(i, 3, 2); } p.quadros(10); }
  assert.equal(jogo.J.bebeu, 0);
});

test('girar o celular mantém respiradouro, cata-vento e plumas no lugar', () => {
  for (const n of ['Brisa', 'Pluma']) {
    const p = fase('vento', n, { altura: 430 }); p.quadros(120);
    const alto = () => { const v = p.jogo.vento; return [...v.respiros, ...v.cataventos, ...v.dentes].map((o) => p.jogo.H - o.y); }, antes = alto();
    p.area.altura = 700; p.jogo.mede(); p.quadros(1); assert.deepEqual(alto(), antes, n); p.quadros(60); assert.deepEqual(p.erros, []);
  }
});

test('nos outros capítulos não venta', () => {
  for (const [c, n] of [['fogo', 'Pavio'], ['agua', 'Rampa'], ['eletricidade', 'Volta']]) { const p = fase(c, n); p.quadros(60); assert.ok(p.jogo.vento.ax.every((v) => v === 0), n); }
});
