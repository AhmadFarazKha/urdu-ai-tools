// Urdu AI Tools service worker — offline app shell, stale-while-revalidate
const CACHE = "urdu-ai-tools-v1";
const CORE = [
  "./", "./index.html", "./manifest.webmanifest", "./icon.svg",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png",
  "./assets/style.css", "./assets/app.js", "./assets/home.js", "./assets/tools2.js"
];
const TOOLS = ["amount-words","background-remover","cnic-one-page","compress-pdf","cv-builder","gratuity","hijri","image-compress","image-to-text-ocr","images-to-pdf","inpage-to-unicode","invoice","land","pdf-merge","pdf-to-jpg","pdf-to-word","photo-resize","pta-tax","qr-generator","roman-urdu","salary-slip","salary-tax","split-pdf","urdu-fixer","urdu-keyboard","word-counter","zakat"]
  .map(t => "./tools/" + t + ".html");

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.concat(TOOLS)).catch(() => c.addAll(CORE))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Same-origin: stale-while-revalidate (offline works, updates in background)
  if (url.origin === self.location.origin) {
    e.respondWith(caches.open(CACHE).then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const network = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => cached);
      return cached || network;
    }));
    return;
  }
  // Cross-origin CDN libs/fonts: cache-first after first load
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(req);
    if (cached) return cached;
    try { const res = await fetch(req); if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res; }
    catch (err) { return cached; }
  }));
});
