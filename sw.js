// ネット優先（更新がすぐ届く）。取得できないときだけキャッシュを使う。
const C='phys-drill-v32';
const FILES=['./','index.html','style.css','calc.js','graph.js','sym.js','data_kiso.js','data_phys.js','data_kiso2.js','data_phys2.js','data_kiso3.js','data_phys3.js','data_kiso4.js','data_phys4.js','data_kiso5.js','data_phys5.js','data_kiso6.js','data_phys6.js','data_phys7.js','data_phys8.js','data_kiso7.js','data_kiso8.js','data_kiso9.js','data_kiso10.js','data_phys11.js','data_phys9.js','data_phys10.js','fixunits.js','fx.js','app.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','icon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./'))))});
