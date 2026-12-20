// Guarda a página do portal no aparelho: abre na hora e se atualiza sozinha em segundo plano.
const CACHE = 'e4s-portal-20261219v15';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest?v=2', 'icon-192-v2.png', 'favicon-32-v2.png', 'apple-touch-icon-v2.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // dados do aluno nunca passam por aqui
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: u.pathname.endsWith('/') || u.pathname.endsWith('index.html') }).then(salvo => {
    const rede = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => salvo);
    return salvo || rede;
  })));
});
// v15 · Novidades da escola: o aviso chega vazio (sem dados) e o texto vem do portal, só desta inscrição.
const API = 'https://script.google.com/macros/s/AKfycbx6UqJxNfp20SDhf-_7R9GbslwmUWfXw7ZjTCPqFeU0jAsdsbplzYWKgBMVS3scb1SVhA/exec';
self.addEventListener('push', e => {
  const padrao = { titulo: 'English 4Sure', texto: 'Tem novidade da escola para você no portal.', link: './' };
  e.waitUntil(self.registration.pushManager.getSubscription().then(sub => sub ? fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'novidadePush', args: [sub.endpoint] }) })
    .then(r => r.json()).then(r => (r && r.ok && r.v) || padrao) : padrao).catch(() => padrao)
    .then(v => self.registration.showNotification(v.titulo || padrao.titulo, { body: v.texto || padrao.texto, icon: 'icon-192-v2.png', badge: 'favicon-32-v2.png', tag: 'e4s-novidade', data: { link: v.link || './' } })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const alvo = new URL((e.notification.data && e.notification.data.link) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(x => x.url === alvo); if (w) return w.focus();
    return clients.openWindow(alvo);
  }));
});
