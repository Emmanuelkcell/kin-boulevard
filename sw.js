/* Kin Boulevard : jeu hors ligne et mises à jour.
   À CHAQUE nouvelle version mise en ligne, augmente ce numéro.
   Sans ça, les joueurs qui ont déjà le jeu gardent l'ancienne version. */
const VERSION = 1;

const PREFIXE = 'kinblvd-', CACHE = PREFIXE + VERSION;
const FICHIERS = ['./', 'index.html', 'manifest.json', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-maskable-512.png', 'icones/icone-apple-180.png'];

/* Tout est téléchargé avant que la version soit proposée. 'reload' évite une vieille copie du navigateur. */
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))));
});

/* On efface seulement les anciens fichiers du jeu. La sauvegarde est dans localStorage, jamais touchée ici. */
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith(PREFIXE) && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

/* Le joueur a touché « Nouvelle version disponible », ou le jeu demande son numéro. */
self.addEventListener('message', e => {
  if (e.data === 'installer') self.skipWaiting();
  if (e.data === 'version' && e.source) e.source.postMessage({ version: VERSION });
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const page = r.mode === 'navigate' && [new URL('./', location).pathname, new URL('index.html', location).pathname].includes(new URL(r.url).pathname);
    return await c.match(page ? 'index.html' : r, { ignoreSearch: true }) || fetch(r);
  }));
});
