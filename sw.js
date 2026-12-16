// Service worker : permet d'installer l'application et d'y jouer sans connexion
// (après une première visite en ligne). Changer VERSION pour forcer une mise à jour.
const VERSION = 'tipont974-v20';
const COQUILLE = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(cles => Promise.all(cles.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // la page d'abord sur le réseau (pour recevoir les mises à jour), sinon la copie
    e.respondWith(fetch(req).then(rep => {
      const copie = rep.clone(); caches.open(VERSION).then(c => c.put(req, copie));
      return rep;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
  } else if (url.hostname === 'cdn.jsdelivr.net') {
    // bibliothèques (versions figées) : la copie d'abord
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(rep => {
      if (rep.ok || rep.type === 'opaque') { const copie = rep.clone(); caches.open(VERSION).then(c => c.put(req, copie)); }
      return rep;
    })));
  }
});
