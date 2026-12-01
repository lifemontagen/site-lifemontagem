const VERSAO = 'life-v1';
const PAGINAS = ['./', 'index.html', 'orcamento.html', 'trabalhos.html', 'avaliacoes.html', 'duvidas.html', 'privacidade.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(PAGINAS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Só o próprio site. O painel /admin e serviços externos (Supabase, fontes, GA) vão direto na rede, sem cache.
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/admin')) return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) caches.open(VERSAO).then(c => c.put(e.request, r.clone()));
        return r;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
