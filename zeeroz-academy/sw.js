const CACHE="zeeroz-academy-v13";
const SHELL=["./","./index.html","./platform.css?v=20261227-contrast2","./platform.js","./hero-redesign.css","./homepage-posters.css","./hero-redesign.js","./learning-tools.css","./vocabulary-doctor.html","./vocabulary-doctor.js","./public-preview.html","./public-preview.js","./public-course-preview.html","./public-course-preview.js","./manifest.webmanifest","./offline.html","./icons/icon-192.svg","./icons/icon-512.svg","./jobs.html","./jobs.css","./jobs.js","./jobs-data.json","./jobs-cover.js","./assets/images/subjects/biology.svg","./assets/images/subjects/chemistry.svg","./assets/images/subjects/physics.svg","./assets/images/subjects/mathematics.svg","./assets/images/subjects/computer-science.svg","./assets/images/subjects/general-science.svg","./assets/images/subjects/test-preparation.svg"];

self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).catch(()=>{}));
});
self.addEventListener("activate",event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith("zeeroz-academy-")&&key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener("message",event=>{
  if(event.data?.type==="SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET") return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin) return;
  if(url.pathname.includes("/content/courses/")||url.pathname.includes("firebase-init.js")) return;

  // Always prefer the live website for page and application-code updates.
  // Keep the last good response as an offline fallback.
  if(request.mode==="navigate"||["style","script"].includes(request.destination)){
    event.respondWith(
      fetch(request).then(response=>{
        if(response.ok){
          const copy=response.clone();
          caches.open(CACHE).then(cache=>cache.put(request,copy));
        }
        return response;
      }).catch(async()=>await caches.match(request)||await caches.match("./offline.html"))
    );
    return;
  }

  // Media and manifest assets can use cache-first for fast repeat visits.
  if(["image","font"].includes(request.destination)||url.pathname.endsWith(".webmanifest")){
    event.respondWith(
      caches.match(request).then(cached=>cached||fetch(request).then(response=>{
        if(response.ok) caches.open(CACHE).then(cache=>cache.put(request,response.clone()));
        return response;
      }))
    );
  }
});
