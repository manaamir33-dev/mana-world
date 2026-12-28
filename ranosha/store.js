/* store.js: كل حاجة بتتحفظ على الموبايل الأول، وبعدها على السيرفر ورا الكود. المفتاح اللي تحت عام، ومن غير الكود ما بيفتحش حاجة. */
const Store=(()=>{
const API='https://ecskijiruwesuwveheil.supabase.co/rest/v1/rpc/',PUB='sb_publishable_Uqx0HiIy5SNBFIZgW5n5ag_IOrvqiGP';
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('rn.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('rn.'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('rn.'+k)}catch{}}};
const COL=['days','sessions','ideas','app','review'];
let token=ls.get('token',null),role=ls.get('role',null),srv=ls.get('srv',{}),pend=ls.get('pend',{}),since=ls.get('since',null),busy={},off=false,subs=[],pics={};
for(const c of COL)srv[c]??={};
const say=()=>subs.forEach(f=>f());
async function rpc(fn,body,ms=15000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
 try{const r=await fetch(API+fn,{method:'POST',headers:{apikey:PUB,'Content-Type':'application/json'},body:JSON.stringify(body),signal:c.signal});if(!r.ok)throw Error('http '+r.status);const x=await r.text();return x?JSON.parse(x):null}finally{clearTimeout(t)}}
const get=(c,id)=>({...srv[c][id],...pend[c+'/'+id]});
const ids=c=>[...new Set([...Object.keys(srv[c]),...Object.keys(pend).filter(k=>k.startsWith(c+'/')).map(k=>k.slice(c.length+1))])];
function wipe(){token=role=since=null;srv={};pend={};pics={};for(const c of COL)srv[c]={};['token','role','srv','pend','since','drafts','run'].forEach(ls.del)}
function put(c,id,patch){if(role!=='her')return;const k=c+'/'+id;pend[k]={...pend[k],...patch};ls.set('pend',pend);flush(k)}
async function flush(k){
 if(!token||!since||busy[k]||!pend[k])return;const[c,id]=k.split('/'),sent=pend[k],body={...srv[c][id],...sent};busy[k]=1;
 try{const r=await rpc('rn_put',{token,col:c,id,data:body});busy[k]=0;if(r===null){wipe();say();return}
  if(r){srv[c][id]=body;const cur=pend[k]||{},left={};for(const f in cur)if(cur[f]!==sent[f])left[f]=cur[f];if(Object.keys(left).length)pend[k]=left;else delete pend[k];ls.set('pend',pend);ls.set('srv',srv);if(off){off=false;say()}if(pend[k])flush(k)}}
 catch{busy[k]=0;if(!off){off=true;say()}setTimeout(()=>flush(k),9000)}}
let syncing=false;
async function sync(){if(!token||syncing)return;syncing=true;
 try{const x=await rpc('rn_sync',{token,since});syncing=false;if(!x){wipe();say();return}
  const first=!since;let ch=first||off;role=x.role;since=x.now;off=false;
  for(const[c,id,d]of x.docs)if(srv[c]&&JSON.stringify(srv[c][id])!==JSON.stringify(d)){srv[c][id]=d;ch=true}
  ls.set('role',role);ls.set('since',since);ls.set('srv',srv);for(const k in pend)flush(k);if(ch)say()}
 catch{syncing=false;if(!off){off=true;say()}}}
async function open(fn,b){const x=await rpc(fn,b,20000);if(!x||x.err)return x?.err||'no';wipe();token=x.token;role=x.role;ls.set('token',token);ls.set('role',role);await sync();return'ok'}
setInterval(()=>{if(!document.hidden)sync()},20000);
addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});addEventListener('online',sync);
return{ls,get,ids,put,sync,on:f=>subs.push(f),role:()=>role,signed:()=>!!token,ready:()=>!!since,off:()=>off,pending:()=>Object.keys(pend).length,
 enter:code=>open('rn_enter',{code}),join:(invite,code)=>open('rn_join',{invite,code}),
 async leave(){const t=token;wipe();say();try{await rpc('rn_leave',{token:t})}catch{}},
 hook:key=>rpc('rn_hook',key?{token,key}:{token}),
 upload:data=>rpc('rn_pic_put',{token,data},60000),
 pic(id){return pics[id]??=rpc('rn_pic',{token,id},40000).then(d=>{if(!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d||''))throw 0;return d}).catch(()=>{delete pics[id];return null})}}
})();
