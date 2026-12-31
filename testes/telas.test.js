import test from 'node:test';
import assert from 'node:assert/strict';
import { abre, fase } from './pagina.js';
import { SOLUCOES } from './solucoes.js';

const texto = (p, id) => p.w.document.getElementById(id).textContent;

test('perder, recomeçar, vencer, guardar recorde e seguir', () => {
  const p = fase('fogo', 'Sol', { semente: 1 });
  p.usa('Lupa'); p.peca(76, 111);
  assert.equal(p.ate(1500), 'perdeu');
  p.quadros(60);
  assert.equal(texto(p, 'fimt'), 'A flor queimou');
  p.botao('denovo'); p.quadros(2);
  assert.equal(p.jogo.J.fim, '');
  assert.equal(SOLUCOES.fogo['Sol'](p), 'ganhou');
  p.quadros(130);
  assert.equal(texto(p, 'fimt'), 'Fase resolvida!');
  assert.ok(JSON.parse(p.w.localStorage.getItem('elementos:fogo')).Sol.tempo >= 0);
  p.botao('proxima'); p.quadros(2);
  assert.match(texto(p, 'alvo'), /^9\. Acenda a fogueira com o sol/);
  p.botao('voltar'); p.quadros(2);
  assert.equal(p.w.document.body.dataset.tela, 'capitulo');
  assert.equal(p.w.document.querySelectorAll('#fases .ok').length, 1);
});

test('o recorde fica com o melhor de cada partida', () => {
  const { jogo } = fase('fogo', 'Pavio');
  jogo.placar.grava(jogo.acha('fogo', 'Pavio'), { tempo: 20, material: 50 });
  jogo.placar.grava(jogo.acha('fogo', 'Pavio'), { tempo: 30, material: 40 });
  const { tempo, material } = jogo.placar.de(jogo.acha('fogo', 'Pavio'));
  assert.deepEqual([tempo, material], [20, 40]);
});

test('a lupa posta pode ser pega de volta', () => {
  const p = fase('fogo', 'Sol', { semente: 3 });
  p.usa('Lupa'); p.peca(104, 130); p.quadros(60); p.peca(104, 80, [104, 130]);
  assert.equal(p.ate(2000), 'ganhou');
});

test('mudar a altura da tela no meio da fase não a quebra', () => {
  const p = fase('fogo', 'Atrito', { semente: 5 });
  p.quadros(30); p.area.altura = 480; p.jogo.mede(); p.quadros(30);
  assert.equal(SOLUCOES.fogo['Atrito'](p), 'ganhou');
});

test('fase refeita: continua resolvida, e o tempo antigo sai só quando ela é vencida de novo', () => {
  const { jogo } = fase('planta', 'Tronco'), f = jogo.acha('planta', 'Tronco'), { placar } = jogo;
  placar.dados.planta = { Tronco: { tempo: 4, material: 60 } };
  assert.equal(placar.de(f).tempo, 4);
  placar.grava(f, { tempo: 23, material: 90 }); assert.deepEqual([placar.de(f).tempo, placar.de(f).material], [23, 60]);
  placar.grava(f, { tempo: 30, material: 90 }); assert.equal(placar.de(f).tempo, 23);
});

test('recordes salvos antes de o jogo se chamar Elementos continuam valendo', () => {
  const { w, jogo } = fase('fogo', 'Pavio');
  w.localStorage.removeItem('elementos:fogo');
  w.localStorage.setItem('caixa-viva:fogo', JSON.stringify({ Pavio: { tempo: 9, material: 88 } }));
  jogo.placar.ler();
  assert.equal(jogo.placar.de(jogo.acha('fogo', 'Pavio')).tempo, 9);
  jogo.placar.grava(jogo.acha('fogo', 'Sol'), { tempo: 2, material: 100 });
  jogo.placar.ler();
  assert.equal(jogo.placar.de(jogo.acha('fogo', 'Pavio')).tempo, 9);
});

// Quem jogou o site antes do capítulo da Água tem isto no aparelho.
const SALVO = { Pavio: { tempo: 12, material: 40 }, Chuva: { tempo: 33, material: 51 }, 'Tudo junto': { tempo: 48, material: 77 } };
const comSalvo = () => {
  const { w, jogo } = fase('fogo', 'Pavio');
  w.localStorage.setItem('elementos:fogo', JSON.stringify(SALVO)); jogo.placar.ler();
  return { w, jogo, le: () => JSON.parse(w.localStorage.getItem('elementos:fogo')) };
};

test('o capítulo novo não mexe nos recordes do Fogo', () => {
  const { jogo, le } = comSalvo(), { placar, acha } = jogo;
  assert.deepEqual({ ...placar.de(acha('fogo', 'Chuva')) }, SALVO.Chuva);
  assert.equal(placar.de(acha('agua', 'Rampa')), undefined);
  placar.grava(acha('agua', 'Rampa'), { tempo: 5, material: 9 });
  assert.deepEqual(le(), SALVO);
  placar.grava(acha('fogo', 'Atalho'), { tempo: 7, material: 30 });
  assert.deepEqual(le(), { ...SALVO, Atalho: { tempo: 7, material: 30 } });
});

test('trocar a ordem dos capítulos e das fases não mexe nos recordes', () => {
  const { w, jogo, le } = comSalvo(), { placar, acha, CAPITULOS } = jogo;
  placar.grava(acha('agua', 'Canal'), { tempo: 5, material: 9 });
  const canal = acha('agua', 'Canal'), chuva = acha('fogo', 'Chuva');
  CAPITULOS.reverse(); for (const c of CAPITULOS) c.fases.reverse();
  placar.ler(); jogo.vai('capitulo', CAPITULOS.find((c) => c.id === 'fogo'));
  assert.deepEqual(le(), SALVO);
  assert.equal(placar.de(canal).tempo, 5);
  assert.deepEqual({ ...placar.de(chuva) }, SALVO.Chuva);
  assert.equal(w.document.querySelectorAll('#fases .ok').length, 3);
  jogo.vai('fase', chuva);
  assert.match(w.document.getElementById('alvo').textContent, /^8\. Faça chover/);
});

test('ids e nomes que guardam recordes não mudam', () => {
  const { jogo } = fase('fogo', 'Pavio');
  assert.deepEqual([...jogo.acha('fogo', 'Pavio').cap.fases].map((f) => f.nome).sort(),
    ['Ampulheta', 'Atalho', 'Atrito', 'Chuva', 'Curto', 'Motor', 'Pavio', 'Sol', 'Tudo junto', 'Vidraça']);
  for (const c of jogo.CAPITULOS) assert.equal(new Set(c.fases.map((f) => f.nome)).size, c.fases.length);
});

const visiveis = (d, raiz) => [...d.querySelectorAll(`${raiz} button`)].map((b) => b.textContent);
test('o início tem Iniciar ou Continuar e as portas das outras telas, sem os capítulos', () => {
  const nova = abre(), d = nova.w.document;
  nova.jogo.vai('menu');
  assert.deepEqual(visiveis(d, '#menu'), ['IniciarÁgua, fase 1', 'Com som', 'Ver capítulos', 'Bestiário', 'Opções', 'Modo livre']);
  const salvo = comSalvo(); salvo.jogo.vai('menu'); assert.match(texto(salvo, 'jogar'), /^Continuar/);
  for (const b of d.querySelectorAll('#portas button')) { b.click(); assert.notEqual(d.body.dataset.tela, 'menu', b.textContent); nova.jogo.vai('menu'); }   // porta que não abre nada não entra
});

test('a cena do início aparece inteira, em pé, deitado e no computador', () => {
  const CENA = 172;                          // linhas do chão até o alto da peça mais alta
  for (const [largura, altura] of [[360, 330], [360, 250], [308, 226], [1366, 420], [412, 520]]) {
    const { jogo, w } = abre({ largura, altura }); jogo.vai('menu');
    const t = w.document.getElementById('tela'), celula = parseFloat(t.style.width) / jogo.W;
    let alto = 0; for (let y = 0; y < jogo.H && !alto; y++) for (let x = 0; x < jogo.W; x++) if (jogo.mat[y * jogo.W + x]) { alto = jogo.H - y; break; }
    assert.ok(alto > 160 && alto <= CENA, `a cena tem ${alto} linhas`);
    assert.ok(alto * celula <= altura + 0.5 && parseFloat(t.style.width) <= largura + 0.5, `${largura} x ${altura}: ${alto * celula} px`);
  }
});

test('Ver capítulos mostra só os que existem, na ordem, com o quanto falta', () => {
  const { w, jogo } = comSalvo(), d = w.document;
  jogo.vai('menu'); d.getElementById('vercap').click();
  assert.deepEqual([...d.querySelectorAll('#cartoes button')].map((b) => b.textContent), ['Água9 fases', 'Planta11 fases', 'Fogo3 de 10 fases', 'Eletricidade9 fases', 'Vento11 fases', 'Luz12 fases', 'Metal11 fases', 'Lava12 fases', 'Terra13 fases', 'Força11 fases', 'Duplas10 fases', 'Reação em cadeia10 fases', 'Quase nada10 fases']);
  jogo.vai('menu'); assert.equal(texto({ w }, 'jogar'), 'ContinuarÁgua, fase 1');
  d.getElementById('jogar').click();
  assert.equal(jogo.J.def, jogo.acha('agua', 'Rampa'));
  for (const f of jogo.CAPITULOS.flatMap((c) => [...c.fases])) jogo.placar.grava(f, { tempo: 9, material: 9 });
  jogo.vai('capitulos');
  assert.deepEqual([...d.querySelectorAll('#cartoes span')].map((b) => b.textContent), Array(jogo.CAPITULOS.length).fill('Completo'));
  jogo.vai('menu');
  assert.equal(texto({ w }, 'jogar'), 'Jogar de novo');
});

test('a tela do capítulo mostra as fases com os recordes', () => {
  const { w, jogo } = comSalvo(), d = w.document;
  jogo.vai('capitulos'); d.getElementById('cap-fogo').click();
  assert.equal(d.body.dataset.tela, 'capitulo');
  assert.equal(texto({ w }, 'capt'), 'Fogo');
  assert.equal(d.querySelectorAll('#fases button').length, 10);
  assert.equal(texto({ w }, 'fogo3'), '3Chuva0:33 e 51%');
  assert.equal(texto({ w }, 'fogo2'), '2Atalho');
});

// O histórico anda por conta própria: espera ele chegar ao nível da tela, em vez de um tempo fixo.
const NIVEL = { menu: 0, livre: 1, capitulos: 1, capitulo: 2, fase: 3 };
const ate = async (cond, oQue) => { for (let k = 0; k < 400; k++) { if (cond()) return; await new Promise((r) => setTimeout(r, 10)); } assert.fail(`não aconteceu em 4 s: ${oQue}`); };
const assenta = (w) => (tela) => ate(() => { const m = w.document.body.dataset.tela; return (!tela || m === tela) && (w.history.state?.nivel || 0) === NIVEL[m]; }, `histórico na tela ${tela || 'atual'}`);

test('o Voltar do aparelho sobe um nível, igual ao botão da página, e só sai do jogo no início', async () => {
  const { w, jogo } = comSalvo(), d = w.document, tela = () => d.body.dataset.tela, espera = assenta(w);
  jogo.vai('menu'); await espera('menu');
  d.getElementById('jogar').click();          // Continuar pula direto para a fase, mas Voltar passa pelo capítulo
  assert.equal(tela(), 'fase');
  w.history.back(); await espera('capitulo');
  w.history.back(); await espera('capitulos');
  w.history.back(); await espera('menu');
  w.history.forward(); await espera('capitulos');
  w.history.forward(); await espera('capitulo');
  d.getElementById('agua2').click(); d.getElementById('voltar').click(); await espera('capitulo');
  d.getElementById('voltar').click(); await espera('capitulos');
  d.getElementById('voltar').click(); await espera('menu');
  d.getElementById('livre').click(); assert.equal(tela(), 'livre');
  w.history.back(); await espera('menu');
  // passar de fase não empilha: um Voltar basta para chegar ao capítulo
  jogo.vai('fase', jogo.acha('agua', 'Rampa')); jogo.vai('fase', jogo.acha('agua', 'Canal')); jogo.vai('fase', jogo.acha('agua', 'Poços'));
  w.history.back(); await espera('capitulo');
});

test('tocar em Voltar e logo em outra fase: a volta atrasada não tira ninguém da fase', async () => {
  const { w, jogo } = comSalvo(), d = w.document, tela = () => d.body.dataset.tela, espera = assenta(w), toca = (id) => d.getElementById(id).click();
  jogo.vai('menu'); await espera('menu');
  const go = w.history.go.bind(w.history); let chegou = 0;
  w.history.go = (n) => setTimeout(() => go(n), 120);
  w.addEventListener('popstate', () => chegou++);
  toca('jogar'); assert.equal(jogo.J.def.nome, 'Rampa');
  toca('voltar'); toca('agua3');              // antes de o histórico andar
  assert.equal(jogo.J.def.nome, 'Poços');
  await ate(() => chegou === 1, 'a volta atrasada'); await espera('fase');
  assert.equal(jogo.J.def.nome, 'Poços');
  assert.equal(w.history.state.n, 'Poços');
  w.history.back(); await espera('capitulo');
  // duas voltas seguidas e, no meio delas, outro capítulo
  toca('agua2'); toca('voltar'); toca('voltar'); toca('cap-fogo');
  await ate(() => chegou >= 3, 'a segunda volta atrasada'); await espera('capitulo');
  assert.equal(d.getElementById('capt').textContent, 'Fogo');
  assert.equal(w.history.state.c, 'fogo');
  w.history.back(); await espera('capitulos');
  w.history.back(); await espera('menu');
});

test('sem histórico do navegador, os botões da página continuam funcionando', () => {
  const { w, jogo } = fase('agua', 'Rampa'), d = w.document;
  w.history.pushState = w.history.replaceState = w.history.go = () => { throw new Error('bloqueado'); };
  d.getElementById('voltar').click(); assert.equal(d.body.dataset.tela, 'capitulo');
  d.getElementById('agua3').click(); assert.equal(jogo.J.def.nome, 'Poços');
  d.getElementById('voltar').click(); d.getElementById('voltar').click(); assert.equal(d.body.dataset.tela, 'capitulos');
  d.getElementById('voltar').click(); assert.equal(d.body.dataset.tela, 'menu');
});

test('toda fase do jogo tem uma solução nos testes', () => {
  const { jogo } = fase('fogo', 'Pavio');
  assert.deepEqual([...jogo.CAPITULOS].flatMap((c) => [...c.fases].map((f) => `${c.id} ${f.nome}`)).sort(),
    Object.entries(SOLUCOES).flatMap(([c, l]) => Object.keys(l).map((n) => `${c} ${n}`)).sort());
});

test('tocar no objetivo não troca o texto dele', () => {
  const { w, jogo } = fase('agua', 'Rampa'), alvo = w.document.getElementById('alvo'), antes = alvo.textContent;
  alvo.click(); jogo.mede(); assert.equal(alvo.textContent, antes);
});

test('leitor de tela: fim de fase, material e troca de tela são ditos', () => {
  const p = fase('fogo', 'Sol', { semente: 3 }), d = p.w.document, fala = d.getElementById('fala');
  const lupa = d.querySelector('#paleta button');
  p.quadros(2); assert.equal(lupa.getAttribute('aria-label'), 'Lupa, resta 100%');
  assert.equal(SOLUCOES.fogo.Sol(p), 'ganhou'); assert.equal(lupa.getAttribute('aria-label'), 'Lupa, acabou');
  p.quadros(120); assert.match(fala.textContent, /^Fase resolvida!\. .+Recorde/); assert.equal(d.activeElement.id, 'proxima');
  d.getElementById('proxima').click(); assert.equal(fala.textContent, ''); assert.equal(d.activeElement.id, 'alvo');
  d.getElementById('voltar').click(); assert.equal(d.activeElement.id, 'capt');
  d.getElementById('voltar').click(); assert.equal(d.activeElement.id, 'capst');
  d.getElementById('voltar').click(); assert.equal(d.activeElement.id, 'topo');
});

test('o aviso de tela pequena tem saída', () => {
  const p = fase('agua', 'Rampa', { largura: 320, altura: 120 }), d = p.w.document;
  p.quadros(2); assert.ok(d.body.hasAttribute('data-apertado')); assert.equal(d.getElementById('sair').textContent, 'Fases');
  d.getElementById('sair').click(); assert.equal(d.body.dataset.tela, 'capitulo'); assert.ok(!d.body.hasAttribute('data-apertado'));
});

test('todo botão fixo tem um ícone e o nome escrito, e o leitor de tela lê só o nome', () => {
  const p = comSalvo(), d = p.w.document;
  for (const m of ['menu', 'capitulos', 'opcoes', 'creditos', 'livre']) {
    p.jogo.vai(m);
    for (const b of d.querySelectorAll('[data-i]')) {
      assert.equal([...b.querySelectorAll('svg[aria-hidden=true] path')].filter((e) => !e.closest('.marca')).length, 1, b.id); assert.ok(b.textContent.trim(), b.id);
      assert.equal(b.getAttribute('aria-label'), null, b.id); assert.ok(b.querySelector('path').getAttribute('d').length > 20, b.id);
    }
  }
});

test('nenhuma fase abre com Apagar na mão, e ele vem por último', () => {
  const p = abre(), l = [];
  for (const c of p.jogo.CAPITULOS) for (const f of c.fases) {
    p.jogo.vai('fase', p.jogo.acha(c.id, f.nome)); p.quadros(1);
    const b = [...p.w.document.querySelectorAll('#paleta button:not(#soltar)')], nome = (x) => x?.textContent;
    if (nome(b.find((x) => x.getAttribute('aria-pressed') === 'true')) !== nome(b[0]) || nome(b[0]) === 'Apagar' || b.slice(0, -1).some((x) => nome(x) === 'Apagar')) l.push(`${c.id} ${f.nome}`);
  }
  assert.deepEqual(l, []);
});
