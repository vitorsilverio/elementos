// Lê catalogo/*.json, joga todas as fases, escreve ELEMENTOS.md e põe na página os dados do bestiário.
// Com --resumo, só mostra a lista "Falta apresentar" e não grava nada. Nunca reprova: é um lembrete.
import { readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fase } from '../testes/pagina.js';
import { SOLUCOES } from '../testes/solucoes.js';

const ler = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const CAPS = { agua: 'Água', planta: 'Planta', fogo: 'Fogo', eletricidade: 'Eletricidade', vento: 'Vento', luz: 'Luz', metal: 'Metal', lava: 'Lava', terra: 'Terra', forca: 'Força', duplas: 'Duplas', cadeia: 'Reação em cadeia', quase: 'Quase nada', grande: 'Grande final' };
const numeros = (() => {                    // os códigos dos materiais e das peças, tirados da própria página
  const s = ler('site/index.html'), n = {};
  for (const m of s.matchAll(/\b([A-Z]{3,})=(\d+)(?=[,;])/g)) n[m[1]] ??= +m[2];
  return n;
})();

// O que uma fase tem agora: no cenário, na paleta ou em cena.
function tem(p, codigo) {
  const { jogo } = p, [tipo, nome] = codigo.includes(':') ? codigo.split(':') : ['', codigo], d = jogo.J.def;
  const paleta = [...p.w.document.querySelectorAll('#paleta button')].map((b) => b.textContent);
  if (tipo === 'ferr') return paleta.includes(nome);
  if (tipo === 'peca') return jogo.comps.some((c) => c && c.k === numeros[nome]) || paleta.includes({ LUPA: 'Lupa', PILHA: 'Pilha', LAMPADA: 'Lâmpada', MOTOR: 'Motor', PRISMA: 'Prisma' }[nome]);
  if (nome === 'nuvens' || nome === 'plantas' || nome === 'imas') return jogo[nome].length > 0;
  if (tipo === 'vento') {
    const v = jogo.vento;
    if (nome === 'sopra') return v.respiros.length + v.sopros.length > 0;
    return nome === 'mar' ? jogo.mat.some((m, i) => m === numeros.AGUA && jogo.dat[i] & 2) : v[nome].length > 0;
  }
  if (tipo === 'luz') {
    const { luz } = jogo;
    if (nome === 'fachos') return luz.fachos.length > 0;
    if (nome === 'girassol' || nome === 'tulipa') return luz.corolas.some((o) => (o.cor === 7) === (nome === 'girassol'));
    if (nome === 'vitral') return jogo.mat.some((m, i) => m === numeros.VIDRO && jogo.vel[i]);
    if (nome === 'cores') return luz.cores.some((c) => c && c < 7);
    return jogo.mat.some((m, i) => m === numeros.CONCHA && jogo.dat[i] > 7);
  }
  if (tipo === 'terra') return nome === 'matacao' ? jogo.metal.pecas.some((o) => o.rocha) : nome === 'toca' ? !!jogo.terra.toca : jogo.terra.tatus.length > 0;
  if (tipo === 'lava') return nome === 'pedregulho' ? jogo.metal.pecas.some((o) => o.pedra) : jogo.lava.bocas.some((b) => b.press > 10);
  if (nome === 'sementes') return jogo.sementes.length > 0 || paleta.includes('Semente');
  if (nome === 'fogueira') return !!jogo.J.fog;            // a lenha sozinha também faz o vaso da flor
  if (nome === 'sol') return !!(d.sois || d.sol);
  return p.conta(numeros[nome]) > 0 || paleta.includes({ AREIA: 'Areia', AGUA: 'Água', PLANTA: 'Cipó', LIMALHA: 'Pó de ferro', FOGO: 'Fogo', PAREDE: 'Parede', FIO: 'Fio', CONCHA: 'Pó de concha', FUNDIDO: 'Metal', SOLTA: 'Terra' }[nome]);
}

function joga(cap, nome, elementos) {       // ids que a fase mostra no começo e enquanto é resolvida
  const p = fase(cap, nome), vistos = new Set();
  const olha = () => { for (const e of elementos) if (e.codigo && !vistos.has(e.id) && tem(p, e.codigo)) vistos.add(e.id); };
  olha(); const { quadros } = p; let k = 0;
  p.quadros = (n) => { while (n-- > 0) { quadros(1); if (++k % 25 === 0) olha(); } };
  SOLUCOES[cap][nome]?.(p); olha();
  if (!vistos.has('fogo') && !vistos.has('brasa')) vistos.delete('cinza');   // o entulho da rocha partida usa o mesmo material
  return [...vistos];
}

export async function usos(elementos) {     // id do elemento → fases em que aparece, na ordem do jogo. Um capítulo por processador
  const onde = Object.fromEntries(elementos.map((e) => [e.id, []])), { jogo } = fase('agua', 'Rampa');
  const lista = jogo.CAPITULOS.flatMap((c) => c.fases.map((f) => [c.id, f.nome]));
  const caps = [...new Set(lista.map(([c]) => c))].map((c) => lista.filter(([d]) => d === c));
  const partes = await Promise.all(caps.map((fases) => new Promise((ok, falha) => {
    new Worker(new URL(import.meta.url), { workerData: { fases, elementos } }).on('message', ok).on('error', falha);
  })));
  for (const [cap, nome, ids] of partes.flat()) for (const id of ids) onde[id].push({ cap, nome });
  return { lista, onde };
}

// Fase de apresentação: "Nome", no próprio capítulo, ou "capitulo:Nome", quando estreia antes dele.
const estreia = (e) => (e.apresentado?.includes(':') ? e.apresentado.split(':') : [e.capitulo, e.apresentado]);

export function pendencias(elementos, { lista, onde }) {
  const ordem = (f) => lista.findIndex(([c, n]) => c === f.cap && n === f.nome);
  return elementos.flatMap((e) => {
    const u = onde[e.id]; if (!u.length || e.semFase) return [];   // semFase: alguém decidiu que ele não precisa de fase própria, e o campo diz quem
    const nova = e.apresentado && lista.findIndex(([c, n]) => c === estreia(e)[0] && n === estreia(e)[1]);
    const antes = e.apresentado ? u.filter((f) => ordem(f) < nova) : u;
    return antes.length ? [{ e, antes }] : [];
  });
}

const fases = (l) => Object.entries(Object.groupBy(l, (f) => CAPS[f.cap])).map(([c, f]) => `${c} (${f.map((x) => x.nome).join(', ')})`).join('; ');

// O campo "livre" diz como o elemento se põe no modo livre: "f:Ferramenta", "m:MATERIAL", "c:número em CODIGO", "p:PECA" ou "o:objeto:cor", e depois de | o nome, se for outro.
const comNumero = (v) => (Array.isArray(v) ? v.map(comNumero) : v.replace(/^([mp]):([A-Z]+)/, (_, t, m) => `${t}:${numeros[m]}`));

const VIVOS = ['agua', 'nascente', 'vapor', 'nuvem', 'sol', 'fogo', 'fumaca', 'faisca', 'planta', 'areia', 'brasa', 'surpresa-eletricidade', 'vento', 'respiradouro', 'cata-vento', 'pluma', 'agua-do-mar', 'facho', 'cores', 'surpresa-luz', 'metal', 'sino', 'surpresa-metal', 'lava', 'pressao', 'roda', 'ventilador', 'painel', 'holofote', 'surpresa-forca', 'tatu', 'lama'];   // fichas que se mexem
export function paraPagina(elementos, surpresas, reacoes, onde) {   // o que o bestiário precisa, e só dos elementos que já estão no jogo
  const e = elementos.filter((x) => x.situacao === 'no jogo').map((x) => {
    const [tipo, v] = x.figura.split(':'), s = surpresas.find((y) => y.id === x.id);
    const em = x.surpresa || !x.codigo ? [`${x.capitulo}:${x.apresentado}`] : onde[x.id].map((f) => `${f.cap}:${f.nome}`);
    return { id: x.id, g: x.capitulo, nome: x.nome, faz: s?.faz ?? x.faz, fig: v ? [tipo, tipo === 'm' ? numeros[v] : v] : ['d', tipo], em, ...(s && { oculto: s.nome }), ...(VIVOS.includes(x.id) && { vivo: 1 }), ...(x.livre && { lv: comNumero(x.livre) }) };
  });
  return { e, r: reacoes };
}
export function embute(pagina, dados) {
  return pagina.replace(/\/\*catálogo\*\/.*?\/\*fim do catálogo\*\//s, () => `/*catálogo*/${JSON.stringify(dados)}/*fim do catálogo*/`);
}

async function main() {
  const elementos = JSON.parse(ler('catalogo/elementos.json')), u = await usos(elementos), falta = pendencias(elementos, u);
  const lembrete = falta.length
    ? falta.map(({ e, antes }) => `- **${e.nome}**, de ${CAPS[e.capitulo]}: ${e.apresentado ? `só é apresentado em ${estreia(e)[1]}, mas já aparece em` : 'aparece em'} ${fases(antes)}.`).join('\n')
    : 'Nada: todo elemento em uso tem a sua fase de apresentação.';
  const sem = elementos.filter((e) => e.semFase).map((e) => `\nSem fase própria: **${e.nome}**, de ${CAPS[e.capitulo]}, por ${e.semFase}.\n`).join('');
  if (process.argv.includes('--resumo')) { console.log(`## Falta apresentar\n\n${lembrete}\n\nÉ só um lembrete: não impede nada.`); return; }
  const linhas = (cap) => elementos.filter((e) => e.capitulo === cap).map((e) => {
    const depois = u.onde[e.id].filter((f) => f.nome !== estreia(e)[1] || f.cap !== estreia(e)[0]);
    return `| ${e.nome} | ${e.categoria} | ${e.apresentado?.replace(/^(\w+):(.+)/, (_, c, n) => `${n}, em ${CAPS[c]}`) ?? (e.situacao === 'no jogo' ? '**falta**' : '')} | ${fases(depois)} | ${e.situacao} |`;
  }).join('\n');
  const pagina = ler('site/index.html');
  writeFileSync(new URL('../site/index.html', import.meta.url), embute(pagina, paraPagina(elementos, JSON.parse(ler('catalogo/surpresas.json')).slice(1), JSON.parse(ler('catalogo/reacoes.json')), u.onde)));
  writeFileSync(new URL('../ELEMENTOS.md', import.meta.url), `# Elementos do jogo

Todo material, ferramenta, componente e efeito, no capítulo a que pertence. "Surpresa" é o que o capítulo esconde: descubra jogando.

Esta página é escrita por \`npm run catalogo\`, que joga todas as fases. Para mudar algo, edite \`catalogo/elementos.json\`.

## Falta apresentar

Usar um elemento antes da hora é permitido. Esta lista só lembra de fazer a fase que o apresenta.

${lembrete}
${sem}${Object.entries(CAPS).filter(([c]) => elementos.some((e) => e.capitulo === c)).map(([c, n]) => `
## ${n}

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
${linhas(c)}
`).join('')}`);
}
if (isMainThread) await main();
else parentPort.postMessage(workerData.fases.map(([c, n]) => [c, n, joga(c, n, workerData.elementos)]));
