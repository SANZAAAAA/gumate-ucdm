// Cache only this demo's own static resources. No uploads, requests or account data are written here.
const id='gumate-3c25d60ae042';
const known=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
const local=p=>new URL(p,self.registration.scope).href;
const allowed=known.map(local);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(id);
 await Promise.all(allowed.map(async u=>{
   const res=await fetch(u,{credentials:'same-origin'});
   if(!res.ok||res.redirected)return;
   if((u===allowed[0]||u===allowed[1])&&!(await res.clone().text()).includes('window.guMateBack'))return;
   await cache.put(u,res);
 }));await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('gumate-')&&k!==id)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);url.hash='';url.search='';
 if(e.request.method!=='GET'||!allowed.includes(url.href))return;
 e.respondWith(fetch(e.request).catch(async()=>{const cache=await caches.open(id);return (await cache.match(url.href))||Response.error()}))
});