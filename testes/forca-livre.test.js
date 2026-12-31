import test from 'node:test';import assert from 'node:assert/strict';import {nova,toque,risco,falhas} from './criar.js';
test('máquinas do Força no modo livre e no link',()=>{
 const p=nova(),{H}=p.jogo;const lig=(k)=>p.jogo.comps.filter(c=>c&&c.k===k);
 toque(p,'Holofote',60,120);toque(p,'Ventilador',90,60);toque(p,'Roda',40,60);toque(p,'Painel de luz',140,100);
 assert.deepEqual([6,7,8,9].map(k=>lig(k).length),[1,1,1,1]);assert.equal(p.jogo.luz.fachos.length,1);assert.equal(p.jogo.vento.respiros.length,1);
 const h=lig(8)[0];risco(p,'Fio',[[h.x-1,h.y+PEC(p,8)-3],[20,h.y+PEC(p,8)-3],[20,180],[60,180]]);p.quadros(60);
 const l=p.jogo.livre,b=[...l.serializa(l.retrata())],q=nova(2);q.jogo.livre.poeCena(q.jogo.livre.desserializa(q.w.Uint8Array.from(b)).cena);q.quadros(30);
 assert.equal(q.jogo.luz.fachos.length,1);assert.equal(q.jogo.vento.respiros.length,1);assert.deepEqual([6,7,8,9].map(k=>q.jogo.comps.filter(c=>c&&c.k===k).length),[1,1,1,1]);
 p.usa('Apagar');for(let v=0;v<3;v++)for(let y=2;y<H;y+=9){p.ev('pointerdown',0,y);p.ev('pointermove',175,y);p.ev('pointerup',175,y)}
 assert.equal(p.jogo.luz.fachos.length+p.jogo.vento.respiros.length,0);assert.deepEqual([...falhas(p),...falhas(q)],[]);});
const PEC=(p,k)=>p.jogo.livre.PECAS[k].h;
