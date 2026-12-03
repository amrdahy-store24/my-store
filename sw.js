// Tekmoo service worker — شبكة أولاً، والكاش بس لما النت يقطع
const C = 'tekmoo-v3';
const SHELL = ['/', '/index.html', '/style.css', '/app.js', '/i18n.js', '/categories.js', '/favicon.svg', '/icon-192.png', '/icon-512.png', '/manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.startsWith('/api/') || u.pathname.startsWith('/img/') || u.pathname === '/healthz') return;
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match('/index.html') || caches.match('/')))
  );
});

self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let t = 'تِكمو', b = 'وصلك طلب جديد، افتح الأدمن وشوفه', url = '/', tag = 'new-order';
    try { const sub = await self.registration.pushManager.getSubscription(), r = await fetch('/api/push/latest' + (sub ? '?e=' + encodeURIComponent(sub.endpoint) : ''), { cache: 'no-store' }), j = await r.json(); t = j.title || t; b = j.body || b; url = /^\/(p\/\d+)?$/.test(j.url || '') ? j.url : '/'; if (url !== '/' || /منتج|منتجات/.test(t + b)) tag = 'new-product'; } catch {}
    await self.registration.showNotification(t, { body: b, icon: '/icon-192.png', badge: '/icon-192.png', tag, renotify: true, dir: 'rtl', lang: 'ar', vibrate: [200, 100, 200], data: { url } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const url = (e.notification.data && e.notification.data.url) || '/'; for (const c of l) { if ('navigate' in c) return c.navigate(url).then(x => (x || c).focus()).catch(() => c.focus()); if ('focus' in c) return c.focus(); } return self.clients.openWindow(url); }));
});
