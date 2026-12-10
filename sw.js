/* Service worker de Voz: la app abre sin internet y se actualiza sola.
   Solo atiende sus propios archivos; otras apps del mismo sitio (como /portugues/) quedan afuera. */
const V = "voz-shell-v12";
const SHELL = ["./", "index.html", "app.css", "app.js", "data.js", "conf.js", "priors.js", "sizes.js", "mouth.js", "sounds.js", "convos.js", "extra.js", "plus.js", "plus3.js", "plus4.js", "dict.json", "engine.js", "worker.js", "manifest.webmanifest",
  "icons/icon.svg", "icons/icon-192.png", "icons/apple-touch-icon.png",
  "fonts/bricolage-grotesque-latin-500-normal.woff2", "fonts/bricolage-grotesque-latin-700-normal.woff2",
  "fonts/atkinson-hyperlegible-latin-400-normal.woff2", "fonts/atkinson-hyperlegible-latin-700-normal.woff2",
  "vendor/transformers.min.js", "vendor/ort-wasm-simd-threaded.asyncify.mjs"];
const OWN = new Set(SHELL.map((p) => new URL(p, self.location.href).pathname));
/* Al instalar se baja todo de nuevo, sin pasar por la caché del navegador, para no mezclar versiones. */
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(SHELL.map((p) => fetch(new Request(p, { cache: "reload" })).then((r) => { if (!r.ok) throw new Error(p); return c.put(p, r); })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("voz-shell-") && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !OWN.has(u.pathname)) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(u.href, { cache: "no-cache", credentials: "same-origin" }).then((r) => { if (r.ok) { const c = r.clone(); caches.open(V).then((ca) => ca.put("./", c)); } return r; }).catch(() => caches.match("./")));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => {
    const net = fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(V).then((ca) => ca.put(e.request, c)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
