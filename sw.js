// Copia sul telefono per aprire l'app anche senza rete; con la rete prende sempre la versione nuova.
const C='casa-ef0a91dc85', F=["./", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "salotto.html", "vendor/addons/controls/OrbitControls.js", "vendor/addons/geometries/RoundedBoxGeometry.js", "vendor/addons/objects/Reflector.js", "vendor/three.module.js"];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&!r.redirected){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
