/* عند نشر أي تعديل: غيّر رقم الإصدار هنا ليظهر إشعار التحديث */
const VERSION = "3.0";
const PREFIX = "ibadat2027-", CACHE = PREFIX + VERSION;
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("message", e => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) ||
    (e.request.mode === "navigate" && await c.match("index.html")) ||
    fetch(e.request)));
});
