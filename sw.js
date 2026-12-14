const cacheName='fullbody-v7'
const shell=['./','index.html','manifest.json','icon.png']
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^fullbody-v[1-6]$/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const res=await fetch(req)
   if(res.ok){
    if(shell.some(path=>new URL(path,self.registration.scope).href===req.url))await cache.put(req,res.clone()).catch(()=>{})
    return res
   }
   return (await cache.match(req,{ignoreSearch:true}))||res
  }catch{
   return (await cache.match(req,{ignoreSearch:true}))||(req.mode==='navigate'?await cache.match('index.html'):Response.error())
  }
 })())
})
