const cache='siapa-paling-2'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','index.html','game.js','icon.svg','192.png','512.png','manifest.webmanifest'])))
self.onfetch=e=>{if(e.request.method==='GET'&&!e.request.url.endsWith('api'))e.respondWith(caches.open(cache).then(async c=>await c.match(e.request)||fetch(e.request)))}
