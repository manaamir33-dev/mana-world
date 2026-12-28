/* النسخة الجديدة من النت الأول، والمحفوظة لو مفيش نت. الصور والخطوط من الموبايل على طول. */
const C='rn-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rn-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(registration.scope))return;
 const put=r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r};
 if(/\.(webp|woff2|png)$/.test(u.pathname))e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(put)));
 else e.respondWith(fetch(e.request,{cache:'no-cache'}).then(put).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||Response.error())))});
