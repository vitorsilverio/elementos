// O botão Soltar: um toque só, sem nada montado não vence, e De novo devolve o que a pessoa montou.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fase } from './pagina.js';
import { SOLUCOES, cava, escora } from './solucoes.js';

const [PAREDE, FIO, TERRA, ESCORA] = [1, 9, 24, 47];
const rotulo = (p) => p.w.document.getElementById('soltar').textContent;
const risca = (p, nome, ...l) => { p.usa(nome); for (const r of l) p.t(r); };

for (const n of Object.keys(SOLUCOES.cadeia)) test(`cadeia ${n}: sem montar nada não vence, nem parada nem solta`, () => {
  const p = fase('cadeia', n, { semente: 7 }); p.segura(5, 190, 2);
  assert.notEqual(p.ate(900), 'ganhou'); p.usa('Soltar'); assert.notEqual(p.ate(1500), 'ganhou');
});

test('depois de Soltar o dedo não faz mais nada, e De novo devolve a montagem', () => {
  const p = fase('cadeia', 'Partida'); p.quadros(5); const limpo = p.conta(PAREDE); assert.equal(rotulo(p), 'Soltar');
  risca(p, 'Parede', [[42, 148], [64, 124]]); const montado = p.conta(PAREDE), cota = p.jogo.J.cota[4]; assert.ok(montado > limpo + 60);
  p.usa('Soltar'); assert.equal(rotulo(p), 'De novo'); p.quadros(60);
  risca(p, 'Parede', [[166, 96], [142, 78]]); assert.equal(p.conta(PAREDE), montado); assert.equal(p.jogo.J.cota[4], cota);
  p.usa('De novo'); assert.equal(rotulo(p), 'Soltar'); p.quadros(5); assert.equal(p.conta(PAREDE), montado); assert.equal(p.jogo.J.cota[4], cota);
  risca(p, 'Parede', [[166, 96], [142, 78]]); p.usa('Soltar'); assert.equal(p.ate(1500), 'ganhou');
});

test('fio, espelho, túnel e escora também voltam', () => {
  const a = fase('cadeia', 'Regata'); a.quadros(5); risca(a, 'Fio', [[11, 112], [11, 100]]); const fio = a.conta(FIO); a.usa('Soltar'); a.quadros(30); a.usa('De novo'); assert.equal(a.conta(FIO), fio);
  const b = fase('cadeia', 'Peso leve'); b.quadros(5); risca(b, 'Espelho', [[58, 78], [74, 62]]); b.usa('Soltar'); b.quadros(30); b.usa('De novo'); assert.equal(b.jogo.luz.espelhos.filter((e) => !e.fixo).length, 1);
  const c = fase('cadeia', 'Passagem'); c.quadros(5); cava(c, [[34, 49], [60, 49]]); escora(c, 54, 48); const antes = [c.conta(TERRA), c.conta(ESCORA)];
  c.usa('Soltar'); c.quadros(200); c.usa('De novo'); assert.deepEqual([c.conta(TERRA), c.conta(ESCORA)], antes);
});

test('Recomeçar volta ao Soltar', () => {
  const p = fase('cadeia', 'Partida'); p.quadros(5); p.usa('Soltar'); p.quadros(30); p.botao('limpar'); p.quadros(5); assert.equal(rotulo(p), 'Soltar'); assert.equal(p.w.document.body.hasAttribute('data-solto'), false);
});
