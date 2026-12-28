/* The platform lives at /play/ now. This takes the old address's offline copies away and stops. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sevenrealms-')).map(n=>caches.delete(n)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll({type:'window'})).then(c=>Promise.all(c.filter(w=>/\/install\/(index\.html)?([?#]|$)/.test(w.url)).map(w=>w.navigate(w.url.replace('/install','/play')).catch(()=>{}))))));
