// Errou, desfez o erro e tentou de novo: a mesma solução ainda vence. Cada engano é um que uma pessoa cometeria.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES, anda, despeja, disco, entalha, frio } from './solucoes.js';
import { veloz } from './novas.js';

const fio = (p, ...l) => { p.usa('Fio'); for (const r of l) p.t(r); };
const apaga = (p, ...l) => { p.usa('Apagar'); for (const r of l) for (const e of [-2, 0, 2]) p.t(r.map(([x, h]) => [x + e, h + e]), 2); };
const errado = (p, ...l) => { fio(p, ...l); p.quadros(300); apaga(p, ...l); };

const ENGANOS = {
  agua: {
    Barragem: (p) => { p.usa('Cavar'); p.t([[46, 104], [112, 104]], 3); p.quadros(400); },
    'Duas águas': (p) => { p.usa('Cavar'); p.t([[46, 98], [60, 92], [106, 82]], 3); p.quadros(400); },
    Passarela: (p) => { p.usa('Pedra fria'); p.peca(92, 108); p.quadros(300); p.peca(65, 94, [92, 108]); p.quadros(5); p.peca(92, 118, [65, 94]); p.quadros(60); p.solucao = (q) => { q.peca(65, 94, [92, 118]); q.quadros(900); q.peca(117, 85, [65, 94]); return q.ate(5000); }; },
  },
  eletricidade: {
    Bomba: (p) => errado(p, [[62, 44], [62, 50], [74, 58]], [[113, 44], [113, 50], [101, 58]]),
    Varal: (p) => errado(p, [[70, 136], [70, 92], [76, 92]], [[101, 92], [128, 92]]),
    'Contramão': (p) => { p.usa('Pilha'); p.peca(89, 145); p.quadros(120); p.solucao = (q) => { q.usa('Pilha'); q.peca(76, 33, [89, 145]); fio(q, [[81, 144], [98, 144]]); return q.ate(2000); }; },
    Chaleira: (p) => errado(p, [[64, 80], [100, 84]]),
    'Ladrão': (p) => { p.usa('Borracha'); p.t([[58, 72], [78, 72]]); p.quadros(120); },
  },
  planta: {
    Jardim: (p) => { p.usa('Parede'); p.t([[146, 118], [132, 108]]); p.quadros(300); apaga(p, [[148, 120], [130, 106]]); },
    'Maré baixa': (p) => { p.usa('Cipó'); p.t([[52, 70], [52, 82], [60, 84]]); p.quadros(300); },
  },
  fogo: {
    Degelo: (p) => { p.usa('Fogo'); p.segura(57, 103, 30); p.quadros(300); },
    'Fogão': (p) => { p.usa('Parede'); p.t([[118, 110], [128, 112]]); p.quadros(200); },
    Esmeril: (p) => { p.usa('Parede'); p.t([[72, 107], [90, 107]]); p.quadros(300); p.usa('Apagar'); for (const e of [-3, 0, 3]) p.t([[68, 107 + e], [94, 107 + e]], 2); },
  },
  vento: {
    Cachoeira: (p) => { const r = [[24, 36], [40, 38], [56, 46]]; p.usa('Parede'); p.t(r); p.quadros(300); apaga(p, r); },
    'Dragão': (p) => { p.usa('Soprar'); p.t([[60, 60], [20, 60]], 5); p.quadros(200); },
    Fumaceira: (p) => { const r = [[36, 136], [36, 160]]; p.usa('Parede'); p.t(r); p.quadros(300); apaga(p, r); },
    Abrigo: (p) => { const r = [[60, 58], [60, 74]]; p.usa('Parede'); p.t(r); p.quadros(300); apaga(p, r); },
  },
  luz: {
    'Meio-dia': (p) => { p.usa('Espelho'); p.t([[78, 124], [98, 104]]); p.quadros(200); apaga(p, [[84, 120], [94, 108]]); },
    'Dois vitrais': (p) => { p.usa('Espelho'); p.t([[80, 92], [96, 108]]); p.quadros(200); apaga(p, [[84, 96], [92, 104]]); },
  },
  metal: {
    Moeda: (p) => { entalha(p, disco(42, 142, 5)); despeja(p, 42, 142); p.quadros(700); },
    Calha: (p) => { entalha(p, [[80, 78], [118, 76]]); despeja(p, 98, 78); p.quadros(700); },
    Espeto: (p) => { entalha(p, [[78, 140], [98, 140]]); despeja(p, 88, 140); p.quadros(700); p.usa('Apagar'); for (const x of [80, 88, 96]) for (const h of [34, 42, 50]) p.segura(x, h, 2); },
  },
  lava: {
    'Duas saídas': (p) => { anda(p, [[98, 42], [98, 70]], 1); p.quadros(400); p.usa('Apagar'); for (const e of [-3, 0, 3]) p.t([[98 + e, 42], [98 + e, 74]], 2); },
    'Rojão': (p) => { frio(p, 108, 66, 60); p.quadros(300); },
  },
};
for (const [cap, l] of Object.entries(ENGANOS)) for (const [n, erra] of Object.entries(l)) for (const semente of [2, 9]) test(`${cap} ${n}: errar, desfazer e ainda vencer (sorteio ${semente})`, () => {
  const p = veloz(fase(cap, n, { semente })); erra(p);
  assert.equal(p.jogo.J.fim, '', p.jogo.J.motivo);
  assert.equal((p.solucao || SOLUCOES[cap][n])(p), 'ganhou', p.jogo.J.motivo);
});
