// Change the release name whenever the static build changes.
const release='gymtap-shell-v16'
const files=['./','./app.js','./exercises.js','./anatomy.js','./stations.js','./figure.js','./insights.js','./training.css','./moves.js','./petals.js','./style.css','./branch.svg','./bough.svg','./flower.svg','./manifest.webmanifest','./icon180.png','./icon192.png','./icon512.png']
const base=self.registration.scope
const urls=files.map(file=>new URL(file,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(release)
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('gymtap-shell-')&&k!==release).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{
 if(event.data!=='check-offline'||!event.ports[0])return
 event.waitUntil((async()=>{
  const cache=await caches.open(release)
  const keys=new Set((await cache.keys()).map(r=>r.url))
  event.ports[0].postMessage(urls.every(u=>keys.has(u)))
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search='';url.hash=''
 const path=url.href===new URL('index.html',base).href?base:url.href
 if(!urls.includes(path))return
 event.respondWith((async()=>{
  const c=await caches.open(release)
  const hit=await c.match(path)
  if(hit)return hit
  const res=await fetch(path)
  if(res.ok&&!res.redirected)await c.put(path,res.clone()).catch(()=>{})
  return res
 })())
})
