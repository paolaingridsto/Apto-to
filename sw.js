/* Service worker do app da Apto: guarda só a "moldura" (ícones e esta página).
   Os dados NÃO passam por aqui — ficam no Google (Apps Script / Drive). */
var CACHE = 'apto-v1';
var ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ARQUIVOS); }));
  self.skipWaiting();
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }));
  self.clients.claim();
});
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(e.request.method !== 'GET' || u.origin !== self.location.origin) return;   // o app do Google não passa pelo cache
  e.respondWith(fetch(e.request).then(function(r){
    var copia = r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, copia); });
    return r;
  }).catch(function(){ return caches.match(e.request); }));
});
