// O fio é fino: vapor, fumaça e nuvem passam por ele, de pé, deitado ou encapado. Água e areia pousam nele, e parede continua segurando tudo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase, livre } from './pagina.js';

const [PAREDE, AREIA, FUMACA, VAPOR, FIO, ENCAPADO] = [1, 2, 7, 8, 9, 10];
// uma caixa de pedra aberta em cima, com uma tampa a 30 células do fundo; devolve quanto do gás passou dela
function passou(tampa, grossa, gas, quadros = 90) {
  const p = livre({ largura: 320, altura: 390, semente: 3 }), { W, H } = p.jogo; p.jogo.limpa(); const poe = (x, h, m, d = 200) => p.jogo.poe((H - 1 - h) * W + x, m, d);
  for (let h = 0; h < 120; h++) { poe(60, h, PAREDE); poe(110, h, PAREDE); } for (let x = 61; x < 110; x++) for (let k = 0; k < grossa; k++) if (tampa) poe(x, 30 + k, tampa);
  for (let x = 61; x < 110; x++) for (let h = 16; h < 24; h++) poe(x, h, gas);
  let alto = 0; for (let k = 0; k < quadros; k++) { p.jogo.passo(); let n = 0; for (let h = 31 + grossa; h < 160; h++) for (let x = 61; x < 110; x++) if (p.jogo.mat[(H - 1 - h) * W + x] === gas) n++; alto = Math.max(alto, n); }
  assert.deepEqual(p.erros, []); return alto;
}

test('vapor e fumaça atravessam o fio, também o encapado, quase como se ele não estivesse lá', () => {
  for (const gas of [VAPOR, FUMACA]) {
    const solto = passou(0, 1, gas); assert.ok(solto > 100, `sem tampa: ${solto}`);
    for (const m of [FIO, ENCAPADO]) for (const g of [1, 3]) { const n = passou(m, g, gas); assert.ok(n > solto * 0.6, `gás ${gas}, fio ${m} de ${g}: passaram ${n} de ${solto}`); }
    assert.equal(passou(PAREDE, 1, gas), 0, 'a parede segura');
  }
});

test('fio não vira goteira: o vapor que passa por ele não condensa ali', () => {
  const p = livre({ largura: 320, altura: 390, semente: 5 }), { W, H } = p.jogo; p.jogo.limpa(); for (let x = 20; x < 150; x++) p.jogo.poe((H - 61) * W + x, FIO, 0);
  for (let x = 40; x < 130; x++) for (let h = 40; h < 46; h++) p.jogo.poe((H - 1 - h) * W + x, VAPOR, 250); for (let k = 0; k < 70; k++) p.jogo.passo(); assert.equal(p.conta(3), 0); assert.equal(p.jogo.nuvens.length, 0);
});

test('areia continua pousando no fio', () => {
  const p = livre({ largura: 320, altura: 390, semente: 3 }), { W, H } = p.jogo; p.jogo.limpa(); for (let x = 60; x < 110; x++) p.jogo.poe((H - 31) * W + x, FIO, 0); for (let x = 80; x < 88; x++) for (let h = 34; h < 40; h++) p.jogo.poe((H - 1 - h) * W + x, AREIA, 0);
  for (let k = 0; k < 120; k++) p.jogo.passo(); let n = 0; for (let x = 60; x < 110; x++) for (let h = 31; h < 50; h++) if (p.jogo.mat[(H - 1 - h) * W + x] === AREIA) n++; assert.ok(n > 40, `ficaram ${n} em cima`);
});

// A nuvem ficava presa e chovendo embaixo do fio da Chaleira, entre a prateleira da pilha e o fio que desce (visto num celular de 320 x 551).
const CHALEIRA = [...abre().jogo.CAPITULOS].find((c) => c.id === 'eletricidade').fases.findIndex((f) => f.nome === 'Chaleira') + 1;
const TRACOS = {
  comum: [[64, 80], [74, 70], [74, 30]],
  'em curva, até perto do fio de baixo, dentro da água': [[64, 80], [66, 78], [69, 54], [75, 40], [84, 30], [94, 27], [104, 26]],
  'em curva, até o meio da água': [[64, 80], [67, 64], [72, 46], [80, 34], [90, 26]],
};
for (const [nome, traco] of Object.entries(TRACOS)) test(`na Chaleira, com o fio ${nome}, nenhuma nuvem fica parada embaixo do fio`, () => {
  for (const [semente, altura] of [[7, 390], [21, 390], [21, 551], [28, 551]]) {
    const p = fase('eletricidade', CHALEIRA, { largura: 320, altura, semente }), { W, mat } = p.jogo; p.usa('Fio'); p.t(traco);
    const antes = new Map(), presa = new Map(); let pior = 0;
    for (let k = 0; k < 900 && !p.jogo.J.fim; k++) {
      p.quadros(1);
      for (const n of p.jogo.nuvens) {
        const x = n.x | 0, a = antes.get(n) || [-9, -9]; let y = n.y | 0, fio = false;
        for (let c = 0; c < 30 && y > 0 && mat[y * W + x] !== PAREDE && !fio; c++, y--) fio = mat[y * W + x] === FIO;
        const q = fio && Math.abs(n.x - a[0]) < 0.06 && Math.abs(n.y - a[1]) < 0.06 ? (presa.get(n) || 0) + 1 : 0;
        presa.set(n, q); antes.set(n, [n.x, n.y]); pior = Math.max(pior, q);
      }
    }
    assert.ok(pior < 6, `semente ${semente}, altura ${altura}: parada por ${pior} quadros`); assert.deepEqual(p.erros, []);
  }
});

test('a chuva não apaga o fio: a gota só nasce onde há ar', () => {
  const p = livre({ largura: 320, altura: 390, semente: 5 }), { W, H } = p.jogo; p.jogo.limpa(); for (const h of [100, 104, 108]) for (let x = 20; x < 150; x++) p.jogo.poe((H - 1 - h) * W + x, FIO, 0);
  const antes = p.conta(FIO); p.jogo.nuvens.push({ x: 85, y: H - 112, m: 60, vao: 40, chove: 1, parada: 0, vx: 0, g: 0, s: 1 }); let agua = 0; for (let k = 0; k < 400; k++) { p.jogo.passo(); agua = Math.max(agua, p.conta(3)); }
  assert.ok(agua > 10, `choveu ${agua}`); assert.equal(p.conta(FIO), antes);
});

// O fio grudava sozinho na ponta de dentro da água: a corrente ia toda por ele, a água esfriava e a fase parava, sem a pessoa entender por quê.
test('na Chaleira, o dedo que vai até o fundo da água não fecha o circuito pelo fio, e a fase é vencida', () => {
  const FUNDOS = [TRACOS['em curva, até perto do fio de baixo, dentro da água'], [[64, 80], [104, 60], [104, 14]], [[64, 80], [80, 40], [100, 20], [106, 10]], [[64, 80], [98, 30], [98, 16], [110, 16]]];
  for (const [k, traco] of FUNDOS.entries()) for (const semente of [7, 14, 21, 28]) {
    const p = fase('eletricidade', CHALEIRA, { largura: 320, altura: 390, semente }); p.usa('Fio'); p.t(traco);
    assert.equal(p.ate(3000), 'ganhou', `traço ${k}, semente ${semente}`);
  }
});
