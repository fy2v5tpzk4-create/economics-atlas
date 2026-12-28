const name='economics-atlas-BUILD_HASH'
const entry=new URL('./index.html',self.location.href).href
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.add(entry))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('economics-atlas-')&&k!==name)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&[entry,new URL('./',entry).href].includes(e.request.url))
 e.respondWith(caches.open(name).then(async cache=>await cache.match(entry)||fetch(e.request)))
})
