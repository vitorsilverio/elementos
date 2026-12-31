// Apoie: o código Pix segue o Manual do BR Code, o QR code se lê de volta, e só a chave aleatória é aceita
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { abre } from './pagina.js';
import { leQR } from './qr.js';

const $ = (p, id) => p.w.document.getElementById(id), espera = () => new Promise((ok) => setTimeout(ok, 5));
// lê o código como um banco leria: identificador, tamanho e valor, sem usar nada do jogo
function campos(t) { const r = {}; for (let k = 0; k < t.length;) { const id = t.slice(k, k + 2), n = +t.slice(k + 2, k + 4); assert.match(t.slice(k, k + 4), /^\d{4}$/); assert.ok(k + 4 + n <= t.length); r[id] = t.slice(k + 4, k + 4 + n); k += 4 + n; } return r; }

test('o código sai igual ao exemplo do Banco Central, com o mesmo CRC', () => {
  const { jogo } = abre();
  assert.equal(jogo.codigoPix({ chave: '123e4567-e12b-12d1-a456-426655440000', nome: 'Fulano de Tal', cidade: 'BRASILIA' }),
    '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D');
});

test('o QR code do jogo se lê de volta, com a chave certa letra por letra, sem valor fixo e com o nome sem acento', () => {
  const p = abre(), { jogo } = p, a = jogo.apoio; if (!a.temPix) return;
  const t = jogo.codigoPix(a), q = jogo.qrcode(t, ''), lido = leQR(q.m, q.n); assert.equal(lido.texto, t); assert.equal(lido.erros, 0);
  const c = campos(lido.texto), conta = campos(c['26']); assert.deepEqual([...conta['01']], [...a.chave]); assert.equal(conta['00'], 'br.gov.bcb.pix'); assert.equal(c['54'], undefined);
  assert.equal(c['59'], 'Vitor Silverio Rodrigues'); assert.ok(c['59'].length <= 25 && c['60'].length <= 15 && c['60'].length > 0); assert.equal(c['63'], jogo.crc16(t.slice(0, -4))); assert.match(t, /^[ -~]+$/);
  assert.ok($(p, 'qrpix').width >= (q.n + 8) * 4);
});

test('CPF, CNPJ, telefone, e-mail e chave com erro de digitação não são aceitos, e sem chave o botão some', () => {
  const { jogo } = abre(), a = jogo.apoio;
  for (const c of ['', '12345678909', '123.456.789-09', '12345678000195', '+5511999998888', '11999998888', 'alguem@exemplo.com', '123e4567-e12b-12d1-a456-42665544000', '123e4567e12b12d1a456426655440000', ' 123e4567-e12b-12d1-a456-426655440000']) assert.equal(a.chaveBoa(c), false, c);
  assert.ok(!a.chave || a.chaveBoa(a.chave), 'a chave do jogo tem de ser a aleatória');
});

test('Apoie se abre dos Créditos e de Opções, copia o código e a chave, volta para os Créditos, e não aparece em mais lugar nenhum', async () => {
  const p = abre({ largura: 320, altura: 390 }), d = p.w.document; if (!p.jogo.apoio.temPix) return;
  let foi = ''; Object.defineProperty(p.w.navigator, 'clipboard', { value: { writeText: async (t) => { foi = t; } } });
  p.jogo.vai('creditos'); $(p, 'apoiar').click(); assert.equal(d.body.dataset.tela, 'apoio'); assert.match($(p, 'pixp').textContent, /Vítor Silvério Rodrigues/); assert.equal($(p, 'gh').hidden, !p.jogo.apoio.temSponsors);
  if (p.jogo.apoio.temSponsors) { const a = $(p, 'sponsors'); assert.equal(a.href, p.jogo.apoio.sponsors); assert.equal(a.target, '_blank'); assert.match(a.rel, /noopener/); assert.match(readFileSync(new URL('../.github/FUNDING.yml', import.meta.url), 'utf8'), new RegExp(`^github: ${a.href.split('/').at(-1)}$`, 'm')); }
  $(p, 'copiapix').click(); await espera(); assert.equal(foi, p.jogo.codigoPix(p.jogo.apoio)); assert.equal($(p, 'copiapix').textContent, 'Código copiado');
  $(p, 'copiachave').click(); await espera(); assert.equal(foi, p.jogo.apoio.chave); assert.equal($(p, 'pixe').hidden, true);
  p.w.navigator.clipboard.writeText = async () => { throw new Error('não'); }; $(p, 'copiapix').click(); await espera(); assert.equal($(p, 'pixe').hidden, false); assert.equal($(p, 'pixe').value, p.jogo.codigoPix(p.jogo.apoio));
  $(p, 'voltar').click(); assert.equal(d.body.dataset.tela, 'creditos'); p.jogo.vai('opcoes'); $(p, 'abreapoio').click(); assert.equal(d.body.dataset.tela, 'apoio');
  const fora = [...d.querySelectorAll('body *')].filter((e) => !e.closest('#creditos,#opcoes,#apoio,script,style') && !e.children.length && /apoi|\bpix\b/i.test(e.textContent)); assert.deepEqual(fora.map((e) => e.outerHTML), []); assert.deepEqual(p.erros, []);
});
