// الإنترنت أولًا، ولو مفصول يفتح من النسخة المحفوظة
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const ok = u.origin === location.origin || /(^|\.)gstatic\.com$|fonts\.googleapis\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || !ok) return;
  e.respondWith(caches.open('marmina').then(c =>
    fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }).catch(() => c.match(e.request))));
});
