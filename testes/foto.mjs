import { liga, desliga, abre } from './navegador/pagina.js';
await liga();
const p = await abre([320, 551], { isMobile: true, firme: true });
const ve = () => p.evaluate(() => { const d = document.getElementById('dica'), r = d.getBoundingClientRect(), t = document.getElementById('tela').getBoundingClientRect(); return { t: d.textContent, o: getComputedStyle(d).opacity, m: [(r.left + r.right) / 2, (r.top + r.bottom) / 2], v: [t.left + t.width * .36, t.bottom - t.height * .22], tocou: jogo.J?.tocou }; });
await p.evaluate(() => jogo.vai('fase', jogo.acha('agua', 'Dois furos'))); let u = ''; const ini = Date.now(); const a = await ve(); setTimeout(() => p.mouse.click(...a.v), 1500);
while (Date.now() - ini < 30000) { const b = await ve(), k = b.t + '|' + (b.o > .5); if (k !== u) { console.log('LINHA', ((Date.now() - ini) / 1000).toFixed(1), k); u = k; } await p.waitForTimeout(150); }
console.log('ERROS', JSON.stringify(p.erros)); await desliga();
