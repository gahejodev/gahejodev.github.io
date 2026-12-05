const CACHE="zeeroz-academy-v3";
const SHELL=["./","./index.html","./platform.css","./platform.js","./manifest.webmanifest","./offline.html","./icons/icon-192.svg","./icons/icon-512.svg"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).catch(()=>{}))});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("zeeroz-academy-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("message",event=>{if(event.data?.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("fetch",event=>{
 const req=event.request;if(req.method!=="GET")return;
 const url=new URL(req.url);if(url.origin!==self.location.origin)return;
 if(url.pathname.includes("/content/courses/")||url.pathname.includes("firebase-init.js"))return;
 if(req.mode==="navigate"){
  event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return response}).catch(async()=>await caches.match(req)||await caches.match("./offline.html")));
  return;
 }
 if(["style","script","image","font"].includes(req.destination)||url.pathname.endsWith(".webmanifest")){
  event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{if(response.ok)caches.open(CACHE).then(c=>c.put(req,response.clone()));return response})));
 }
});
