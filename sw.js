/* DeutschGeo PWA cache v4: cache same-origin app shell, not remote fonts. */
const CACHE_NAME="deutschgeo-v8";
const PREFIX="deutschgeo-";
const SHELL=[
  "./","./index.html","./css/style.css",
  "./css/v4-theme.css","./css/v4-home.css","./css/v4-mobile.css",
  "./css/v5-icons.css","./css/v5-motion.css","./css/v6-legibility.css","./css/v7-responsive-icons.css",
  "./js/core/vocabulary.js","./js/core/srs.js","./js/ui-layout.js","./js/ui-home.js","./js/main.js","./js/ui-motion.js",
  "./json/vocabulary.json","./json/daily_phrases.json",
  "./json/achievements.json","./manifest.json",
  "./img/icon-192.png","./img/icon-512.png",
  "./assets/png/student.png","./assets/png/brandenburg-gate.png","./assets/png/microphone.png",
  "./assets/png/ui/illustrated-icons.png"
];
self.addEventListener("install",event=>{
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL))
      .then(()=>self.skipWaiting())
  );
});
self.addEventListener("activate",event=>{
  event.waitUntil(
    caches.keys().then(names=>Promise.all(
      names.filter(name=>name.startsWith(PREFIX)&&name!==CACHE_NAME).map(name=>caches.delete(name))
    )).then(()=>self.clients.claim())
  );
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(request.mode==="navigate"){
    event.respondWith(
      fetch(request).then(response=>{
        if(response.ok){
          const copy=response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.put("./index.html",copy)));
        }
        return response;
      }).catch(()=>caches.match("./index.html"))
    );
    return;
  }
  event.respondWith(
    caches.match(request).then(hit=>hit||fetch(request).then(response=>{
      if(response.ok){
        const copy=response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.put(request,copy)));
      }
      return response;
    }))
  );
});
