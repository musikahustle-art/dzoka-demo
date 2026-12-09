/* Dzoka offline helper. Registered only when a visitor taps "Save for offline" on the toolkit map.
   Network first (so new deploys always win), cache as a fallback. Same-origin GET only; never caches map tiles or APIs. */
var C="dzoka-offline-v1";
var CORE=["./","index.html","style.css","app.js","data.js","credits.js","toolkit.js","plan.js","voice.js","fonts/manrope-latin-var.woff2","brand/dzoka-icon.svg","brand/dzoka-icon-light.svg"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(CORE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==self.location.origin||r.headers.has("range"))return;
 if(!/\.(html|css|js|woff2|svg|webp)$|\/$/.test(u.pathname))return;
 e.respondWith(fetch(r).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res}).catch(function(){return caches.match(r).then(function(m){return m||caches.match("index.html")})}))});
