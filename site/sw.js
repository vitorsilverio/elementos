// Guarda o jogo no aparelho, para ele abrir sem internet. A rede vem sempre primeiro: o guardado só vale quando ela falta.
const CAIXA = 'elementos-1', JOGO = './', ESPERA = 5000;   // ESPERA: com sinal que não anda, abre o guardado depois disso
const BASE = [JOGO, 'manifest.webmanifest', 'manifest.en.webmanifest', 'icones/192.png', 'icones/512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CAIXA).then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('elementos-') && k !== CAIXA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url), pagina = q.mode === 'navigate', aqui = new URL('./', self.registration.scope);
  if (q.method !== 'GET' || u.origin !== aqui.origin || !u.pathname.startsWith(aqui.pathname)) return;
  if (pagina && u.pathname !== aqui.pathname && u.pathname !== aqui.pathname + 'index.html') return;
  const chave = pagina ? JOGO : u.origin + u.pathname;   // o link de uma criação vem depois do #, e não chega aqui
  const som = /\.mp3$/.test(u.pathname);   // o tocador de música pede em pedaços, e pedaço não dá para guardar: baixa inteiro
  const rede = fetch(pagina ? aqui.href : som ? chave : q, { cache: 'no-cache' }).then(async (r) => {
    if (r.status === 200) await caches.open(CAIXA).then((c) => c.put(chave, r.clone())).catch(() => {});   // aparelho cheio: joga sem guardar
    return r;
  });
  const guardado = () => caches.match(chave), demora = new Promise((ok) => setTimeout(ok, ESPERA));
  e.waitUntil(rede.catch(() => {}));
  const pedaco = async (r) => {   // de onde o tocador parou em diante
    const de = +(som && /^bytes=(\d+)-/.exec(q.headers.get('range'))?.[1]); if (!de || r.status !== 200) return r;
    const b = await r.arrayBuffer(); return new Response(b.slice(de), { status: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': `bytes ${de}-${b.byteLength - 1}/${b.byteLength}`, 'content-length': String(b.byteLength - de) } });
  };
  e.respondWith(Promise.race([rede, demora.then(guardado).then((r) => r || rede)]).then((r) => (r.status < 500 ? r : guardado().then((g) => g || r)), () => guardado().then((r) => r || Response.error())).then(pedaco));
});
