const cache='velvet-1.1',files=['./','index.html','game.js','back.svg','court11.svg','court12.svg','court13.svg','logo.svg','leaf.svg','felt.svg','icon.png','manifest.webmanifest']
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('velvet-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET'&&files.some(f=>new URL(f,self.location).href===e.request.url))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))}
