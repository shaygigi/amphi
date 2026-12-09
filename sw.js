/* =========================================================================
   AMPHI — Service worker : rend l'application installable et utilisable
   sans réseau. Les fichiers de l'application sont mis en cache à
   l'installation ; les polices Google sont gardées après le premier chargement.
   La page (index.html) est toujours redemandée au serveur quand il y a du réseau :
   une nouvelle version mise sur GitHub apparaît donc tout de suite. Sans réseau,
   c'est la copie gardée en mémoire qui s'ouvre. Changer VERSION à chaque mise à jour.
   ========================================================================= */
const VERSION = 'amphi-v12';
const FICHIERS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  // cache: 'reload' : on prend les fichiers sur le serveur, jamais une vieille copie du navigateur
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Polices : on sert le cache tout de suite et on le met à jour en arrière-plan
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(VERSION + '-polices').then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // La page elle-même : d'abord le réseau (version à jour), sinon la copie hors-ligne
  if (url.origin === location.origin && (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html'))) {
    e.respondWith(fetch(req.url, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copie = r.clone(); caches.open(VERSION).then(c => c.put('./index.html', copie)); }
      return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // Autres fichiers de l'application : d'abord le cache, sinon le réseau
  if (url.origin === location.origin) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const copie = r.clone(); caches.open(VERSION).then(c => c.put(req, copie)); }
      return r;
    }).catch(() => caches.match('./index.html'))));
  }
});
