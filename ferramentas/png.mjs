// Um PNG a partir dos pontos: 3 canais (sem transparência) ou 4.
import { crc32, deflateSync } from 'node:zlib';
export function png(largura, altura, canais, cor) {   // cor(x, y): a lista de canais daquele ponto
  const linhas = Buffer.alloc((largura * canais + 1) * altura);
  for (let y = 0; y < altura; y++) for (let x = 0; x < largura; x++) linhas.set(cor(x, y), y * (largura * canais + 1) + 1 + x * canais);
  const bloco = (tipo, d) => { const c = Buffer.concat([Buffer.from(tipo), d]), n = Buffer.alloc(4), s = Buffer.alloc(4); n.writeUInt32BE(d.length); s.writeUInt32BE(crc32(c)); return Buffer.concat([n, c, s]); };
  const cab = Buffer.alloc(13); cab.writeUInt32BE(largura, 0); cab.writeUInt32BE(altura, 4); cab.set([8, canais === 4 ? 6 : 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', cab), bloco('IDAT', deflateSync(linhas, { level: 9 })), bloco('IEND', Buffer.alloc(0))]);
}
