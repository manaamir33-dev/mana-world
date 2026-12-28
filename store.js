/* store.js: where his numbers live. Always on the phone first; then synced to whichever backend is there.
   Log shape: logs[date] = {rows:{'<item>:<row>':{d:1,t:ms,kg,reps,sec,cm,lvl}}, note:{v,t}, effort:{v,t}, minutes:{v,t}, end:{v,t}} */
const Store=(()=>{
const KEY='mana.v1';let mem={logs:{}},coach={},over={},subs=[],be=null,dirty=new Set(),busy=false,tm=0,state='phone';
try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&x.logs)mem=x;(JSON.parse(localStorage.getItem(KEY+'.dirty')||'[]')).forEach(d=>dirty.add(d))}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem));localStorage.setItem(KEY+'.dirty',JSON.stringify([...dirty]));return true}catch(e){return false}};
const say=()=>subs.forEach(f=>f());
const newer=(a,b)=>((b?.t||0)>(a?.t||0)?b:a);
function merge(a={},b={}){const o={rows:{...(a.rows||{})}};for(const k in b.rows||{})o.rows[k]=newer(o.rows[k],b.rows[k]);for(const k of['note','effort','minutes','end'])if(a[k]||b[k])o[k]=newer(a[k],b[k]);return o}
function put(date,fn){const l=merge(mem.logs[date]||{},{});fn(l);mem.logs[date]=l;dirty.add(date);const ok=keep();clearTimeout(tm);tm=setTimeout(flush,700);say();return ok}
async function flush(){if(!be||busy||!dirty.size)return;busy=true;const d=[...dirty][0];const sent=JSON.stringify(mem.logs[d]);
  try{const got=await be.save(d,JSON.parse(sent));if(got)mem.logs[d]=merge(mem.logs[d],got);if(JSON.stringify(mem.logs[d])===sent||got)dirty.delete(d);keep();state='synced';busy=false;say();if(dirty.size)flush()}
  catch(e){busy=false;state='phone';say();setTimeout(flush,15000)}}
function take(date,l){const m=merge(mem.logs[date]||{},l);if(JSON.stringify(m)!==JSON.stringify(l))dirty.add(date);mem.logs[date]=m;keep();say();if(dirty.size)flush()}
async function artifact(){ // private artifact: its own database
  const c=window.claude;if(!c||!c.use)return null;let db=null;try{db=await c.use('db')}catch(e){}if(!db)return null;
  const err=()=>{state='phone';say()};
  db.collection('logs').onSnapshot(s=>{if(!s.metadata.fromCache)state='synced';s.docs.forEach(d=>take(d.id,JSON.parse(JSON.stringify(d.data()))));say()},err);
  db.collection('coach').onSnapshot(s=>{coach={};s.docs.forEach(d=>coach[d.id]=d.data());say()},()=>{});
  db.collection('days').onSnapshot(s=>{over={};s.docs.forEach(d=>over[d.id]=d.data());say()},()=>{});
  return{save:async(d,l)=>{await db.doc('logs/'+d).set(l)}}}
function connect(b){be=b;if(b){state='synced';flush()}say()}
artifact().then(b=>b&&connect(b));
addEventListener('online',()=>flush());
return{on:f=>subs.push(f),log:d=>mem.logs[d]||{rows:{}},logs:()=>mem.logs,put,take,connect,merge,coach:d=>coach[d],day:d=>over[d],setExtra(c,o){coach=c||coach;over=o||over;say()},state:()=>state,pending:()=>dirty.size,
 last(item,row,f,before){const ds=Object.keys(mem.logs).filter(d=>d<before).sort().reverse();for(const d of ds){const r=mem.logs[d].rows?.[item+':'+row];if(r&&r.d&&r[f]!=null&&r[f]!=='')return{v:r[f],date:d}}return null}}
})();
