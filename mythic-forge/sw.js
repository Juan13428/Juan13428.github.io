const CACHE='mythic-forge-V0.7.6';
const ROOT=new URL('./',self.location.href);
const ASSETS=['./','index.html','style.css','manifest.webmanifest','icon-192.png','icon-512.png','data.js','engine.js','upgrade.js','ui.js','research-data.js','research.js','discovery-data.js','discovery.js','assembly-data.js','assembly.js','pixel-art.js','expedition-data.js','expedition.js','shop-data.js','shop.js','facilities-data.js','facilities.js','save-transfer.js','game-shell.js','game-shell.css'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mythic-forge-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r;}).catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'?await caches.match('./'):Response.error())||Response.error()));});
