const V='paulo-10';// As poses do Paulo são guardadas logo na instalação, para aparecerem mesmo sem internet.
const POSES='capacete saindo aponta espera oi prancheta susto folga joia joia2 festa'.split(' ').map(p=>`img/paulo/b-${p}.webp`).concat('img/paulo/folga.webp','img/paulo/joia2.webp','img/moto.webp');
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.all(POSES.map(p=>c.add(p).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('paulo-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const c=x.clone();caches.open(V).then(k=>k.put(r,c))}return x}).catch(()=>caches.match(r)))});
