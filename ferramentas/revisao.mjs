// Fotografa e mede todas as telas em todos os tamanhos, para os agentes de revisão (.claude/agents).
//   node ferramentas/revisao.mjs PASTA [parte do nome do tamanho] [parte do nome da tela]
// SITE=caminho/index.html revisa outra versão da página; NAVEGADOR=webkit usa o motor do Safari, se instalado.
import { mkdir, writeFile } from 'node:fs/promises';
import { TAMANHOS, abre, assenta, desliga, liga, mede, telas } from '../testes/navegador/pagina.js';

const [pasta = 'revisao', qualTamanho = '', qualTela = ''] = process.argv.slice(2);
const arquivo = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\W+/g, '-');
await mkdir(pasta, { recursive: true });
await liga();
const medidas = {};
async function revisa(tamanho, area) {
  const m = medidas[tamanho] = {};
  let p = await abre(area);
  if (p.morta) {                              // não abre neste tamanho: abre em pé e gira, para ver o resto
    m.naoAbre = p.erros;
    await p.screenshot({ path: `${pasta}/${arquivo(tamanho)}_nao-abre.png` });
    await p.fecha(); p = await abre(TAMANHOS['celular em pé']); await p.gira(area);
  }
  for (const { nome, vai } of await telas(p)) {
    if (!nome.includes(qualTela)) continue;
    await vai(); await assenta(p); await p.waitForTimeout(500);   // a luz e a dica terminam de aparecer
    await p.screenshot({ path: `${pasta}/${arquivo(tamanho)}_${arquivo(nome)}.png` });
    m[nome] = await mede(p);
  }
  if (p.erros.length) m.erros = p.erros;
  await p.fecha();
}
const fila = Object.entries(TAMANHOS).filter(([t]) => t.includes(qualTamanho));
await Promise.all(Array.from({ length: 4 }, async () => { for (let v; (v = fila.shift());) await revisa(...v); }));
await desliga();
await writeFile(`${pasta}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(`imagens e medidas.json em ${pasta}`);
