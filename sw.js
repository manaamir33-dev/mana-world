/* sw.js: the gym has bad signal. Fresh from the net when it answers, from the phone when it doesn't. */
const C='mana-1228220753',BIG=/body\.(bin|gz)|three\.js|fonts\//;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mana-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||/\/ranosha\//.test(u.pathname))return;
  const net=()=>fetch(e.request,BIG.test(u.pathname)?{}:{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r});
  if(BIG.test(u.pathname)){e.respondWith(caches.match(e.request).then(r=>r||net()));return}
  e.respondWith(new Promise(ok=>{let done=0;const late=setTimeout(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>{if(r&&!done){done=1;ok(r)}}),3500);
    net().then(r=>{clearTimeout(late);if(!done){done=1;ok(r)}}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>{clearTimeout(late);if(!done){done=1;ok(r||Response.error())}}))}))});
