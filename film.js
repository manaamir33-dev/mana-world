/* film.js: the picture behind every screen. One 3D hall for the whole app, or the drawn figure where a phone can't run it.
   Uses Rig (poses) and M (movements). */
const Rig=window.Rig,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FILE='body.bin?v=1867a28c',ZIP='body.gz?v=1867a28c',D2=Math.PI/180;
export const film={ready:false,mode:'none',play:!still,speed:1,def:null,t:0,cam0:[0,8],yaw:0,visible:true,onsay:null,onready:null,
  ins:()=>({l:.06,r:.06,t:.16,b:.4})};
const F=film;let cv,st,reachOf,c,pts=[],W=0,H=0,fade=0,target=1,pend=null,dirty=1,flash=0,trailOK=true,fig2,cur=null,want=null,moveT=1,heroK=0,slowest=0,n=0,sum=0,dprMax=2,dpr=2,skip=0,kb=new Map();
/* the body: the packed copy where the phone can open it (half the size), the plain one elsewhere */
async function load(){if(window.DecompressionStream)try{const r=await fetch(ZIP);if(r.ok){const b=await r.arrayBuffer(),z=new Uint8Array(b,0,2);/* some servers unpack it on the way */if(z[0]!=0x1f||z[1]!=0x8b)return b;return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}}catch(e){}
  const r=await fetch(FILE);if(!r.ok)throw Error(r.status);return r.arrayBuffer()}
/* start: fetch the body, build the hall. If anything fails, the drawn figure takes over */
export async function start(canvas){cv=canvas;
  size();addEventListener('resize',()=>{size();F.reframe()});requestAnimationFrame(loop);
  try{if(/[?&]flat\b/.test(location.search))throw 0;
    const t=document.createElement('canvas');const g=t.getContext('webgl2')||t.getContext('webgl');if(!g)throw Error('no webgl');g.getExtension('WEBGL_lose_context')?.loseContext();
    const[mod,buf]=await Promise.all([import('./stage.js?v=1228215359'),load()]);
    reachOf=mod.reachOf;const big=Math.max(screen.width,screen.height)*(devicePixelRatio||1)>1700;
    st=mod.makeStage(cv,buf,{shadow:big?1536:1024,mirror:512});
    st.r.debug.onShaderError=(g,p,v,f)=>{F.why='shader '+(g.getShaderInfoLog(f)||g.getShaderInfoLog(v)||'').slice(0,160);setTimeout(()=>flat(true))};
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();flat(true)});F.mode='3d'}
  catch(e){F.why=String(e&&e.message||e);flat()}
  if(/[?&]why/.test(location.search)){const p=document.createElement('pre');p.style.cssText='position:fixed;z-index:9;top:60px;left:8px;font:12px monospace;direction:ltr';document.body.append(p);const g=st&&st.r.getContext(),x=g&&g.getExtension('WEBGL_debug_renderer_info');setInterval(()=>p.textContent=[F.mode,F.why||'',F.fps||0,dpr,st?.lite||0,x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'',F.loadMs].join(' | '),500)}
  size();F.ready=true;F.loadMs=Math.round(performance.now());if(pend){const p=pend;pend=null;F.show(...p)}F.onready?.()}
function flat(swap){st=null;if(swap||cv.getContext('2d')==null){const x=cv.cloneNode();cv.replaceWith(x);cv=x}F.mode='2d';F.ready=true;if(F.def&&swap)F.show(F.key,F.def,F.o)}
function size(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;if(w==W&&h==H&&st&&st._d==dpr)return;W=w;H=h;dprMax=Math.min(devicePixelRatio||1,2);dpr=Math.min(dpr,dprMax);
  if(st){st.size(W,H,dpr);st._d=dpr}else if(F.mode=='2d'){const r=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(W*r);cv.height=Math.round(H*r)}dirty=1}
/* show a movement. The light goes down on the old one and comes up on the new one */
F.show=(key,def,o={})=>{F.key=key;F.def=def;F.o=o;if(!F.ready){pend=[key,def,o];return}
  if(cur&&fade>.05&&!o.cut){want=()=>set(key,def,o);target=0}else{want=null;set(key,def,o);target=1}};
function set(key,def,o){const d=o.bad?{...def,...def.bad}:def,same=cur&&cur.key==key&&cur.hero==!!o.hero;cur={key,d,o,hero:!!o.hero,bad:!!o.bad};c=Rig.compile(d);if(!same||!o.keep){F.t=0}F.yaw=same&&o.keep?F.yaw:0;
  if(still){const g=c.seg[Math.min(1,c.seg.length-1)];F.t=g.t0+g.d*.98}
  if(st){const id=key+(o.bad?'!':'');pts=kb.get(id)||reachOf(c,d).map(([p,r])=>[p,r+(d.wide||0)]);kb.set(id,pts);st.wear(d);st.bad(!!o.bad)}else fig2=null;
  F.reframe();dirty=1}
let insN=null,insT=null;
F.reframe=(snap=true)=>{if(!cur)return;size();insT=F.ins();if(snap||!insN||still)insN={...insT};const ins=insN,cm=cur.o.cam||cur.d.cam||[0,8];if(st)st.frame(cm[0]+F.yaw,cm[1],pts,ins,{min:cur.d.focus?150:cur.o.min||400});else{const m=Rig.camera(cm[0]+F.yaw,cm[1]);fig2={m,b:Rig.bounds(c,m,cur.d,{bad:cur.bad}),ins}}dirty=1};
/* the free room changed (the clock came or went): glide there */
F.settle=()=>{if(cur&&F.ready)insT=F.ins()};
F.flash=()=>{flash=1;dirty=1};
F.beats=()=>c?c.seg.length:0;
/* one still picture of a movement, for the library */
F.snap=(key,def,w,h)=>{if(!F.ready)return null;const cc=Rig.compile(def),g=cc.seg[Math.min(1,cc.seg.length-1)],J=Rig.at(cc,g.t0+g.d*.98),out=document.createElement('canvas'),k=Math.min(devicePixelRatio||1,2);out.width=w*k;out.height=h*k;const x=out.getContext('2d');
  if(st){st.size(w*k,h*k,1);st._d=0;st.pose(J);st.wear(def);st.bad(false);st.gear(def.eq?def.eq(J,J.q||{}):[]);st.glow(hl(def,J),.85);st.trail(null);const cm=def.cam||[0,8];st.r.toneMappingExposure=1.25;st.frame(cm[0],cm[1],[...['Hd','p','T','KR','KL','AR','AL','OR','OL','ER','EL','WR','WL'].map(q=>[J[q],q=='Hd'?13:q=='p'||q=='T'?14:7])],{l:.05,r:.05,t:.06,b:.06},{min:def.focus?150:300});st.render();x.drawImage(st.r.domElement,0,0,out.width,out.height);W=0;cur=null;fade=0}
  else{const cm=Rig.camera(def.cam?.[0]??0,def.cam?.[1]??10);x.setTransform(k,0,0,k,0,0);Rig.paint(x,J,def,cm,Rig.bounds(cc,cm,def,{}),w,h,{c:cc,dark:true,bg:'#0b0e16',pad:5})}
  return out};
const hl=(d,J)=>cur?.bad&&d==cur.d?[]:(typeof d.hl=='function'?d.hl(J):d.hl)||[];
const ease=(a,b,k)=>a+(b-a)*k;
function draw(dt){const d=cur.d,J=Rig.at(c,F.t);J.time=F.t;
  if(F.onsay)F.onsay(J,cur);
  if(st){st.pose(J);st.gear(d.eq?d.eq(J,J.q||{}):[]);st.glow(hl(d,J),.92*Math.min(1,J.h??1)*(.9+.1*Math.sin(F.t*3)));
    const T=c.T,tw=d.tw||.55;if(d.trail&&!cur.bad&&F.t>.02){const n=26,p=[];let len=0;for(let i=n;i>=0;i--){const u=F.t-tw*i/n;if(u<0&&!cur.loop)continue;p.push(Rig.at(c,(u+T*4)%T)[d.trail])}for(let i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]);
      const v=len/tw,k=Math.max(0,Math.min(1,(v-90)/160));if(k>.02&&p.length>3){st.trail(p,k)}else st.trail(null)}else st.trail(null);
    st.r.toneMappingExposure=1.12*fade*fade*(3-2*fade)*(1+flash*.5);st.render()}
  else{const x=cv.getContext('2d'),r=cv.width/W;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);const i=fig2.ins;x.setTransform(r,0,0,r,W*i.l*r,H*i.t*r);x.globalAlpha=1;Rig.paint(x,J,d,fig2.m,fig2.b,W*(1-i.l-i.r),H*(1-i.t-i.b),{bad:cur.bad,c,dark:true,bg:'#07090f',pad:6,ring:cur.bad&&d.ring});cv.style.opacity=fade}}
let last=0;function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000,dt=Math.min(.05,raw);last=now;if(document.hidden||!F.ready||!cur&&!want)return;
  if(fade!=target){fade=target>fade?Math.min(1,fade+dt/.55):Math.max(0,fade-dt/.16);dirty=1;if(!fade&&want){const w=want;want=null;w();target=1}}
  if(!cur||!F.visible&&fade==target)return;
  if(insT&&insN&&cur){let far=0;for(const k in insT){const d=insT[k]-insN[k];if(Math.abs(d)>.0015){insN[k]+=d*Math.min(1,dt*7);far=1}}if(far){F.reframe(false)}}
  if(flash>0){flash=Math.max(0,flash-dt/.45);dirty=1}
  if(F.play&&target){let s=F.speed;if(cur.hero){/* he hangs in the air a moment */const q=F.t/c.T;s=q>.37&&q<.62?.42:1}F.t+=dt*s;if(F.t>=c.T)F.t%=c.T;dirty=1}
  if(!dirty)return;dirty=0;draw(dt);
  /* if the phone can't keep up, draw a little coarser (30 a second is a phone saving power, not a slow one) */
  if(st&&raw<.25){sum+=raw;if(++n>=50){const a=sum/n;n=sum=0;F.fps=Math.round(1/a);if(a>1/27&&dpr>1.25){dpr=Math.max(1.25,dpr-.35);size();F.reframe()}else if(a>1/24&&!st.lite){st.lite=1}else if(a>1/12&&st.lite){if(++slowest>2){F.why='slow';flat(true)}}}}}
/* turn him with a finger */
export function drag(el,tap){let x=null,y0,mv;el.addEventListener('pointerdown',e=>{x=e.clientX;y0=F.yaw;mv=0});
  el.addEventListener('pointermove',e=>{if(x==null)return;const d=e.clientX-x;if(!mv&&Math.abs(d)>7){mv=1;try{el.setPointerCapture(e.pointerId)}catch(_){}}if(mv){F.yaw=y0-d*.55;F.reframe()}});
  const up=()=>{if(x!=null&&!mv)tap?.();x=null};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',()=>x=null)}
