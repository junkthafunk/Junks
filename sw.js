'use strict';
// Static game shell only. The five save slots remain in localStorage.
const CACHE='junks-shell-v173';
const BASE=new URL('./',self.registration.scope);
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const assets=new Set(files.map(x=>new URL(x,BASE).href));
const index=new URL('index.html',BASE).href;
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([...assets])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('junks-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
 if(request.mode==='navigate'&&(u.pathname===BASE.pathname||u.pathname===new URL(index).pathname)){
  event.respondWith(fetch(request,{cache:"no-store"}).then(async response=>{
   if(response.ok){try{const cache=await caches.open(CACHE);await cache.put(index,response.clone());}catch{}}
   return response;
  }).catch(async()=>await caches.match(index)||Response.error()));
 }else if(assets.has(u.href)){
  event.respondWith(caches.match(request).then(hit=>hit||fetch(request)));
 }
});
