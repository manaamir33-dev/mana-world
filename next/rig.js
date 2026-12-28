/* rig.js: a small 3D body drawn as shaded capsules. No knowledge of workouts here.
   World: x = where he faces, y = up, z = his right side. Centimetres, floor at y = 0. */
const Rig = (() => {
const D2R = Math.PI/180;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len=a=>Math.hypot(a[0],a[1],a[2]), norm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l]},
 lerp=(a,b,t)=>a+(b-a)*t, lerp3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// matrices are {f,u,r}: images of forward, up, right
const app=(m,v)=>add(add(mul(m.f,v[0]),mul(m.u,v[1])),mul(m.r,v[2]));
const I={f:[1,0,0],u:[0,1,0],r:[0,0,1]};
const mmul=(a,b)=>({f:app(a,b.f),u:app(a,b.u),r:app(a,b.r)});
const yawM=d=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return{f:[c,0,-s],u:[0,1,0],r:[s,0,c]}};
const pitM=d=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return{f:[c,-s,0],u:[s,c,0],r:[0,0,1]}}; // + leans forward
const rolM=d=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return{f:[1,0,0],u:[0,c,s],r:[0,-s,c]}}; // + leans to his right
const rotAx=(v,ax,d)=>{const c=Math.cos(d*D2R),s=Math.sin(d*D2R);return add(add(mul(v,c),mul(cross(ax,v),s)),mul(ax,dot(ax,v)*(1-c)))};
const slerp=(a,b,t)=>{a=norm(a);b=norm(b);let c=Math.max(-1,Math.min(1,dot(a,b))),o=Math.acos(c);if(o<1e-4)return b;
  if(Math.PI-o<1e-3){const k=norm(Math.abs(a[1])<.9?cross(a,[0,1,0]):cross(a,[1,0,0]));return rotAx(a,k,180*t)}
  const s=Math.sin(o);return add(mul(a,Math.sin((1-t)*o)/s),mul(b,Math.sin(t*o)/s))};

// body, for a 176 cm adult (standard segment ratios)
const B={hipW:9,thigh:43,shank:43,ankle:7.2,ball:13,waist:15,chest:36,shW:18.5,neck:8,uarm:32,farm:26};

/* ---- pose -> joints ---- */
const SIDE={R:1,L:-1};
function bend(root,l1,l2,target,pole){ // two-bone solve, returns joint and end
  let d=sub(target,root),L=len(d);const mx=l1+l2-.02,mn=Math.abs(l1-l2)+2;let reach=0;
  if(L>mx){reach=L-mx;d=mul(norm(d),mx);L=mx} if(L<mn){d=mul(norm(d),mn);L=mn}
  const n=norm(d);let p=sub(pole,mul(n,dot(pole,n)));if(len(p)<1e-3)p=Math.abs(n[1])<.9?[0,1,0]:[1,0,0],p=sub(p,mul(n,dot(p,n)));p=norm(p);
  const a=(l1*l1+L*L-l2*l2)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  return{mid:add(root,add(mul(n,a),mul(p,h))),end:add(root,d),pole:p,reach};
}
function limbDir(m,side,az,el){ // direction and the "front" of the limb
  const h=add(mul(m.f,Math.cos(az*D2R)),mul(m.r,side*Math.sin(az*D2R))),s=Math.sin(el*D2R),c=Math.cos(el*D2R);
  return{d:add(mul(h,s),mul(m.u,-c)),fr:add(mul(h,c),mul(m.u,s))};
}
function footAxes(yaw,heel){const y=yawM(yaw),c=Math.cos(heel*D2R),s=Math.sin(heel*D2R);
  return{t:add(mul(y.f,c),[0,-s,0]),u:add(mul(y.f,s),[0,c,0])}}
function plantAnkle(g){const ax=footAxes(g.yaw||0,g.heel||0),ball=[g.g[0]+yawM(g.yaw||0).f[0]*B.ball,(g.y||0)+(g.up||0),g.g[1]+yawM(g.yaw||0).f[2]*B.ball];
  // heel raise turns about the ball of the foot
  return{A:add(ball,add(mul(ax.t,-B.ball),mul(ax.u,B.ankle))),t:ax.t,u:ax.u}}
function solveLeg(s,side,P,H,q0){
  if(s.g){const f=plantAnkle(s),pole=s.kn||add(f.t,[0,.25,0]);const b=bend(H,B.thigh,B.shank,f.A,pole);
    return{A:b.end,K:b.mid,pole:b.pole,t:f.t,u:f.u,reach:b.reach,fix:1}}
  if(s.a){const a=typeof s.a=='function'?s.a(q0||{},side):s.a,b=bend(H,B.thigh,B.shank,a,s.kn||P.f);const t=norm(s.t||P.f);let u=s.u||[0,1,0];u=norm(sub(u,mul(t,dot(u,t))));
    return{A:b.end,K:b.mid,pole:b.pole,t,u,reach:b.reach,fix:1}}
  const m=s.w?yawM(s.w===1?0:s.w):P,q=limbDir(m,side,s.az||0,s.el||0);const fr=rotAx(q.fr,q.d,side*(s.rot||0));
  const ax=norm(cross(fr,q.d)),K=add(H,mul(q.d,B.thigh)),sd=rotAx(q.d,ax,s.k||0),A=add(K,mul(sd,B.shank));
  // shank front, then the foot at (90 + an) from the shank
  const sf=rotAx(fr,ax,s.k||0),t=norm(add(mul(sf,Math.cos((s.an||0)*D2R)),mul(sd,Math.sin((s.an||0)*D2R)))),u=norm(add(mul(sd,-Math.cos((s.an||0)*D2R)),mul(sf,Math.sin((s.an||0)*D2R))));
  let pole=fr;return{A,K,pole,t,u,reach:0,fix:0}}
function solveArm(s,side,C,S,J){
  if(s.a||s.c){let a=s.c?add(J.T,app(C,s.c)):typeof s.a=='function'?s.a(J,side):s.a;const kn=s.c?app(C,s.kn||[-.3,-1,side*.5]):(s.kn||[0,-1,0]);
    const b=bend(S,B.uarm,B.farm,a,kn);const hf=s.hf?norm(s.c?app(C,s.hf):s.hf):norm(sub(b.end,b.mid));return{E:b.mid,W:b.end,pole:b.pole,h:hf,open:!!(s.hf||s.open),reach:b.reach,fix:!s.c}}
  const q=limbDir(C,side,s.az||0,s.el||0),fr=rotAx(q.fr,q.d,side*(s.rot||0)),ax=norm(cross(fr,q.d));
  const E=add(S,mul(q.d,B.uarm)),fd=rotAx(q.d,ax,-(s.e||0)),W=add(E,mul(fd,B.farm));
  return{E,W,pole:mul(fr,-1),h:s.wr?norm(rotAx(fd,ax,-s.wr)):fd,open:!!s.open,reach:0,fix:0}}

function autoY(p,kb){ // put the hips so every planted leg reaches, with the asked knee bend
  const m=mmul(mmul(yawM(p.rot[0]),pitM(p.rot[1])),rolM(p.rot[2])),k=kb??(p.kb||4);let y=1e9;
  const L=Math.sqrt(B.thigh**2+B.shank**2-2*B.thigh*B.shank*Math.cos((180-k)*D2R));
  for(const s of['R','L']){if(!p[s]||!p[s].g)continue;const f=plantAnkle({...p[s],up:0}),o=app(m,[0,0,SIDE[s]*B.hipW]);
    const hx=p.p[0]+o[0]-f.A[0],hz=p.p[2]+o[2]-f.A[2];y=Math.min(y,f.A[1]+Math.sqrt(Math.max(1,L*L-hx*hx-hz*hz))-o[1])}
  return y}

function joints(p,raw){
  const P=mmul(mmul(yawM(p.rot[0]),pitM(p.rot[1])),rolM(p.rot[2])),sp=p.sp||[0,0,0];
  const C=mmul(P,mmul(yawM(sp[2]||0),mmul(pitM(sp[0]||0),rolM(sp[1]||0)))),c=p.p[1]==null?[p.p[0],autoY(p),p.p[2]]:p.p;
  const J={P,C,p:c,f:P.f,pose:p};J.X=add(c,mul(P.u,B.waist));J.T=add(J.X,mul(C.u,B.chest));
  J.N=add(J.T,mul(C.u,2));const hd=p.hd||[0,0,0],Hm=mmul(C,mmul(yawM(hd[1]||0),mmul(pitM(hd[0]||0),rolM(hd[2]||0))));J.Hm=Hm;
  J.Hd=add(J.N,add(mul(C.u,B.neck*.7),mul(Hm.u,12.5)));
  for(const s of['R','L']){const z=SIDE[s];J['H'+s]=add(c,mul(P.r,z*B.hipW));J['S'+s]=add(J.T,add(mul(C.r,z*B.shW),mul(C.u,-3)));}
  return J}
function finish(J,legs,arms){
  for(const s of['R','L']){const l=legs[s];J['K'+s]=l.K;J['A'+s]=l.A;J['t'+s]=l.t;J['u'+s]=l.u;J['kp'+s]=l.pole;
    J['B'+s]=add(l.A,add(mul(l.t,B.ball),mul(l.u,-B.ankle+2.4)));J['O'+s]=add(l.A,add(mul(l.t,B.ball+6),mul(l.u,-B.ankle+2)));}
  for(const s of['R','L']){const a=typeof arms=='function'?arms(s):arms[s];J['E'+s]=a.E;J['W'+s]=a.W;J['h'+s]=a.h;J['open'+s]=a.open;J['ep'+s]=a.pole;
    J['F'+s]=add(a.W,mul(a.h,a.open?9:6));}
  return J}

const nums=(a,b,t)=>{if(a==null||b==null)return t<.5?a:b;if(typeof a=='number'&&typeof b=='number')return lerp(a,b,t);if(Array.isArray(a)&&Array.isArray(b))return a.map((x,i)=>nums(x,b[i],t));return t<.5?a:b};
const kind=s=>s.g?'g':s.a?'a':s.c?'c':'k';
function mixSpec(a,b,t){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
    if(k=='lift')continue;const d=(k=='az'||k=='el'||k=='rot'||k=='k'||k=='an'||k=='e'||k=='wr'||k=='yaw'||k=='heel'||k=='y')?0:undefined;
    o[k]=nums(a[k]??d,b[k]??d,t)}
  if(a.g&&b.g){const mv=Math.hypot(a.g[0]-b.g[0],a.g[1]-b.g[1]);if(mv>2||b.lift)o.up=Math.sin(Math.PI*t)*(b.lift??Math.min(7,mv*.25))}
  return o}
const slim=l=>l;
function mixSolved(a,b,t,ra,rb,rn){ // blend two solved limbs about their root
  const da=sub(a.end,ra),db=sub(b.end,rb),L=lerp(len(da),len(db),t);
  return{end:(a.fix&&b.fix)?lerp3(a.end,b.end,t):add(rn,mul(slerp(da,db,t),L)),pole:slerp(a.pole,b.pole,t),t:slerp(a.t,b.t,t),u:a.u?slerp(a.u,b.u,t):0}}

function poseAt(A,Bp,t){ // interpolate two full poses and solve
  const full=p=>({...p,p:[p.p[0],p.p[1]==null?autoY(p):p.p[1],p.p[2]]});
  const bothAuto=A.p[1]==null&&Bp.p[1]==null;
  const a=full(A),b=full(Bp),n={p:nums(a.p,b.p,t),rot:nums(a.rot,b.rot,t),sp:nums(a.sp||[0,0,0],b.sp||[0,0,0],t),hd:nums(a.hd||[0,0,0],b.hd||[0,0,0],t),
    kb:nums(A.kb||4,Bp.kb||4,t),sup:A.sup,shoes:Bp.shoes,ko:nums(A.ko||0,Bp.ko||0,t),q:{}};
  for(const k in{...a.q,...b.q})n.q[k]=nums(a.q?.[k]??0,b.q?.[k]??0,t);
  if(Bp.hop)n.p[1]+=Math.sin(Math.PI*t)*Bp.hop;
  const Ja=joints(a),Jb=joints(b),same={};
  for(const s of['R','L'])if(kind(A[s])==kind(Bp[s])&&typeof A[s].a!='function'&&typeof Bp[s].a!='function')same[s]=n[s]=mixSpec(A[s],Bp[s],t);
  if(bothAuto){const np={...n,p:[n.p[0],null,n.p[2]]},g=['R','L'].filter(s=>A[s].g||Bp[s].g);
    if(g.length&&g.every(s=>n[s]&&n[s].g))n.p[1]=autoY(np);else if(g.some(s=>n[s]&&n[s].g))n.p[1]=Math.min(n.p[1],autoY(np,1.5))}
  const J=joints(n);J.q=n.q;const legs={};
  for(const s of['R','L']){const z=SIDE[s];
    if(same[s])legs[s]=solveLeg(n[s],z,J.P,J['H'+s],n.q);
    else if(typeof A[s].a=='function'&&A[s].a===Bp[s].a)legs[s]=solveLeg(Bp[s],z,J.P,J['H'+s],n.q);
    else{const x=solveLeg(A[s],z,Ja.P,Ja['H'+s],a.q),y=solveLeg(Bp[s],z,Jb.P,Jb['H'+s],b.q);x.end=x.A;y.end=y.A;
      const m=mixSolved(x,y,t,Ja['H'+s],Jb['H'+s],J['H'+s]);if(Bp[s].lift)m.end[1]+=Math.sin(Math.PI*t)*Bp[s].lift;
      const k=bend(J['H'+s],B.thigh,B.shank,m.end,m.pole),tt=norm(m.t),u=norm(sub(m.u,mul(tt,dot(m.u,tt))));legs[s]={A:k.end,K:k.mid,pole:k.pole,t:tt,u,reach:k.reach,fix:0}}}
  J.reach=Math.max(legs.R.reach,legs.L.reach);
  // hands may refer to solved legs
  for(const s of['R','L']){J['K'+s]=legs[s].K;J['A'+s]=legs[s].A;J['t'+s]=legs[s].t;J['u'+s]=legs[s].u}
  const lj=(Jx,p)=>{for(const s of['R','L']){const l=solveLeg(p[s],SIDE[s],Jx.P,Jx['H'+s],p.q);Jx['K'+s]=l.K;Jx['A'+s]=l.A;Jx['t'+s]=l.t;Jx['u'+s]=l.u}Jx.q=p.q||{};return Jx};
  lj(Ja,a);lj(Jb,b);
  const arms={};for(const s of['R','L']){const z=SIDE[s],x=A['a'+s],y=Bp['a'+s];
    if(kind(x)==kind(y)&&typeof x.a!='function'&&typeof y.a!='function')arms[s]=solveArm(mixSpec(x,y,t),z,J.C,J['S'+s],J);
    else if(typeof x.a=='function'&&x.a===y.a)arms[s]=solveArm(mixSpec({...x,a:[0,0,0]},{...y,a:[0,0,0]},t),z,J.C,J['S'+s],J),arms[s]=solveArm({...mixSpec({...x,a:0},{...y,a:0},t),a:x.a},z,J.C,J['S'+s],J);
    else{const u=solveArm(x,z,Ja.C,Ja['S'+s],Ja),v=solveArm(y,z,Jb.C,Jb['S'+s],Jb);u.end=u.W;v.end=v.W;u.t=u.h;v.t=v.h;
      const m=mixSolved(u,v,t,Ja['S'+s],Jb['S'+s],J['S'+s]),k=bend(J['S'+s],B.uarm,B.farm,m.end,m.pole);arms[s]={E:k.mid,W:k.end,h:norm(m.t),open:t<.5?u.open:v.open,pole:k.pole,reach:k.reach}}
    J.reachA=Math.max(J.reachA||0,arms[s].reach)}
  return finish(J,legs,arms)}

/* ---- timeline ---- */
const EASE={io:t=>t<.5?2*t*t:1-(-2*t+2)**2/2,lin:t=>t,out:t=>1-(1-t)**3,in:t=>t*t,snap:t=>1-(1-t)**4};
function compile(def){ // keyframes inherit from the one before; the last returns to the first
  let prev=def.base;const ks=def.k.map(k=>{const {t,say,e,h,...po}=k;const full={...prev,...po,q:{...(prev.q||{}),...(po.q||{})}};
      prev=full;return{t:t??1,say,e:e||'io',h:h??1,pose:full}});
  let T=0;const seg=ks.map((k,i)=>{const s={a:ks[(i-1+ks.length)%ks.length],b:k,t0:T,d:k.t};T+=k.t;return s});
  return{seg,T,def}}
function at(c,time){let t=((time%c.T)+c.T)%c.T;let i=c.seg.findIndex(s=>t<s.t0+s.d);if(i<0)i=c.seg.length-1;const s=c.seg[i],u=s.d?Math.min(1,(t-s.t0)/s.d):1;
  const J=poseAt(s.a.pose,s.b.pose,EASE[s.b.e](u));J.say=s.b.say;J.u=u;J.i=i;J.h=lerp(s.a.h,s.b.h,EASE.io(u));J.left=s.d*(1-u);J.d=s.d;J.time=t;return J}

/* ---- camera and shapes ---- */
function camera(y,p){const cy=Math.cos(y*D2R),sy=Math.sin(y*D2R),cp=Math.cos(p*D2R),sp=Math.sin(p*D2R);
  const D=[sy*cp,sp,cy*cp],R=[cy,0,-sy];return{D,R,U:cross(D,R)}}
const N=26,CIRC=Array.from({length:N},(_,i)=>[Math.cos(i/N*2*Math.PI),Math.sin(i/N*2*Math.PI)]);
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const h=[];
  for(const p of pts){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}const l=h.length+1;
  for(let i=pts.length-2;i>=0;i--){const p=pts[i];while(h.length>=l&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}h.pop();return h}
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),toH=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const x=hx(a),y=hx(b);return toH(x.map((v,i)=>lerp(v,y[i],t)))};

const PAL={skin:'#cf9670',top:'#f3efe9',shorts:'#2a2426',belt:'#0c0a0b',hair:'#1c1413',work:'#ff4a1c',shoe:'#f3efe9',
  metal:'#b9b2ab',dark:'#4a4144',pad:'#7c1a26',mat:'#1b3fd1',mat2:'#2349e0',rim:'#122a92',wall:'#d9d3cb',band:'#ffc21a',wood:'#a98058',fault:'#ff2d3f'};
const GREY={...PAL,mat:'#a3182b',mat2:'#b31d33',rim:'#6d0f1d',skin:'#a8a09b',top:'#cfcac5',shorts:'#393437',hair:'#2b2728',shoe:'#cfcac5'};

function scene(J,def,cam,o={}){ // -> list of shapes in screen units, back to front
  const pal={...(o.bad?GREY:PAL),...(o.dark?{wall:'#2c2a33',dark:'#5b5560'}:{})},out=[],shadow=[];const pr=v=>[dot(v,cam.R),-dot(v,cam.U)],dp=v=>dot(v,cam.D);
  const base=dp(J.p),bg=o.bg||'#1a1214';
  const blob=(sets,col,x={})=>{ // sets: list of groups, each a list of [point,radius]; neighbours are joined
    const polys=[];let d=0,n=0,r=0;for(const g of sets)for(const s of g){d+=dp(s[0]);n++;r=Math.max(r,s[1])}d/=n;
    const G=sets.length>1?sets.slice(1).map((g,i)=>[...sets[i],...g]):[sets[0]];
    for(const g of G){const pts=[];for(const[s,rr]of g){const c=pr(s);for(const k of CIRC)pts.push([c[0]+k[0]*rr,c[1]+k[1]*rr])}polys.push(hull(pts))
      if(!x.noShadow){const sp=[];for(const[s,rr]of g){if(s[1]>150)continue;for(const k of CIRC)sp.push(pr([s[0]+k[0]*rr,.05,s[2]+k[1]*rr]))}if(sp.length>2)shadow.push(hull(sp))}}
    const a=pr(sets[0][0][0]),b=pr(sets[sets.length-1][0][0]);let c=[(a[0]+b[0])/2,(a[1]+b[1])/2],ax=x.capAx?[dot(x.capAx,cam.R),-dot(x.capAx,cam.U)]:[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...ax),nx;
    if(l>4&&!x.wide){nx=[-ax[1]/l,ax[0]/l];if(nx[0]*.45+nx[1]*.9>0)nx=[-nx[0],-nx[1]]}else{nx=[-.45,-.9];r=Math.max(r,x.wide||0)}
    let cc=col;const far=(base-d)/26;if(!x.flat&&far>0)cc=mix(col,bg,Math.min(.36,far*.36));
    out.push({polys,col:cc,g:[c[0]+nx[0]*r,c[1]+nx[1]*r,c[0]-nx[0]*r,c[1]-nx[1]*r],hi:mix(cc,'#ffffff',x.hi??.2),lo:mix(cc,'#12080a',x.lo??.42),z:(x.at??d)+(x.z||0),edge:x.edge??1,layer:x.layer||0,alpha:x.alpha});return d};
  const along=(a,b,t)=>lerp3(a,b,t);
  const hl=new Set(o.bad?[]:(typeof def.hl=='function'?def.hl(J):def.hl||[]));const pulse=(.72+.28*Math.sin((J.time||0)*4))*Math.min(1,J.h);
  const glow=(sets,dir,d)=>{if(!pulse||J.h<.05)return;const face=dir?dot(dir,cam.D):1;if(face<-.75)return;const al=.92*pulse*Math.min(1,(face+.75)/.5);
    const polys=[];const G=sets.length>1?sets.slice(1).map((g,i)=>[sets[i],g]):[[sets[0]]];
    for(const[k,q0]of[[1.45,.2],[1.12,.45],[.72,.95]]){const ps=G.map(g=>{const pts=[];for(const[s,rr]of g){const c=pr(s);for(const q of CIRC)pts.push([c[0]+q[0]*rr*k,c[1]+q[1]*rr*k])}return hull(pts)});
      out.push({polys:ps,col:pal.work,flat:1,alpha:al*q0,z:d+.6+q0*.1,layer:0})}};
  const {P,C}=J,off=(p,...vs)=>vs.reduce((a,[v,s])=>add(a,mul(v,s)),p);
  // legs
  for(const s of['R','L']){const z=SIDE[s],H=J['H'+s],K=J['K'+s],A=J['A'+s],kp=J['kp'+s],t=J['t'+s],u=J['u'+s];
    const td=norm(sub(K,H)),fr=norm(sub(kp,mul(td,dot(kp,td)))),sd=norm(sub(A,K)),bk=norm(sub(td,mul(sd,dot(td,sd))));
    // front of the shank: same bend plane
    const ax=norm(cross(fr,td)),sfr=norm(cross(sd,ax));
    const legCol=pal.skin;
    const d1=blob([[[off(H,[td,2]),8.4]],[[off(along(H,K,.36),[fr,1]),7.9]],[[off(along(H,K,.75),[fr,.8]),6.2]],[[K,5.3]]],legCol,{edge:1});
    blob([[[off(H,[td,-1]),9.3]],[[off(along(H,K,.3),[fr,.6]),9]],[[off(along(H,K,.5),[fr,.5]),8.6]]],pal.shorts,{at:d1,z:.25,hi:.16});
    const d2=blob([[[K,5.2]],[[off(along(K,A,.27),[sfr,-1.7]),5.5]],[[off(along(K,A,.6),[sfr,-.4]),4.2]],[[A,3.3]]],legCol,{z:-.2});
    blob([[[off(K,[fr,.4]),5.45]]],legCol,{at:Math.max(d1,d2),z:.12,edge:0,noShadow:1,capAx:sub(A,H)});
    const heel=add(A,add(mul(t,-4.2),mul(u,-4))),ball=add(A,add(mul(t,B.ball-1),mul(u,-B.ankle+2.6))),toe=add(A,add(mul(t,B.ball+5.6),mul(u,-B.ankle+1.9)));
    const shoe=J.pose.shoes??def.shoes;
    if(shoe){blob([[[heel,3.9],[off(A,[t,2]),4]],[[ball,3.3]],[[toe,2.5]]],pal.shoe,{z:-.1});}
    else blob([[[heel,3.2],[A,3.2]],[[ball,2.6]],[[toe,1.9]]],legCol,{z:-.1});
    const G={quad:()=>glow([[along(H,K,.35),6],[along(H,K,.72),4.6]].map(([p,r])=>[off(p,[fr,2.2]),r*.8]),fr,d1+1),
      ham:()=>glow([[along(H,K,.35),5],[along(H,K,.75),3.8]].map(([p,r])=>[off(p,[fr,-3]),r*.85]),mul(fr,-1),d1+1),
      add:()=>glow([[along(H,K,.2),4.6],[along(H,K,.6),3.6]].map(([p,r])=>[off(p,[P.r,-z*3]),r]),mul(P.r,-z),d1+1),
      hip:()=>glow([[off(H,[P.f,5],[P.u,3]),4.4],[off(along(H,K,.2),[fr,4]),4]],P.f,d1+2),
      calf:()=>glow([[off(along(K,A,.16),[sfr,-2]),3.6],[off(along(K,A,.45),[sfr,-1.6]),3.2]],mul(sfr,-1),d2+1),
      shin:()=>glow([[off(along(K,A,.25),[sfr,1.4]),2.6],[off(along(K,A,.7),[sfr,1]),2.1]],sfr,d2+1),
      foot:()=>glow([[A,2.6],[ball,2.2]],null,dp(A)+2),
      glute:()=>glow([[off(H,[P.f,-6],[P.u,1]),6],[off(H,[P.f,-5.5],[P.u,-4]),5]],norm(add(mul(P.f,-1),mul(P.r,z*.4))),dp(off(H,[P.f,-6]))+3),
      sideglute:()=>glow([[off(H,[P.r,z*4],[P.u,4]),5]],mul(P.r,z),dp(H)+4)};
    for(const k in G)if(hl.has(k+s)||hl.has(k))G[k]()}
  // torso: hips, waist, chest, shoulders
  const X=J.X,T=J.T,wid=v=>20;
  blob([[[off(J.p,[P.r,6],[P.f,-1.5]),9.6],[off(J.p,[P.r,-6],[P.f,-1.5]),9.6]],[[off(J.p,[P.u,9],[P.r,5]),9],[off(J.p,[P.u,9],[P.r,-5]),9]]],pal.shorts,{wide:18,hi:.16,z:-.3});
  const xc=off(X,[C.u,1]),ch=off(X,[C.u,20]);
  const dt=blob([[[off(J.p,[P.u,8],[P.r,5]),8.6],[off(J.p,[P.u,8],[P.r,-5]),8.6]],[[off(xc,[C.r,5.6]),8.7],[off(xc,[C.r,-5.6]),8.7]],[[off(ch,[C.r,8],[C.f,1]),10.4],[off(ch,[C.r,-8],[C.f,1]),10.4]],[[off(T,[C.r,12.5],[C.u,-4]),6.2],[off(T,[C.r,-12.5],[C.u,-4]),6.2]],[[off(T,[C.u,1.5]),5.5]]],pal.top,{wide:20,hi:.05,lo:.38});
  // waistband
  blob([[[off(J.p,[P.u,8.2],[P.r,5.2]),9.05],[off(J.p,[P.u,8.2],[P.r,-5.2]),9.05]],[[off(J.p,[P.u,10],[P.r,5.2]),9.05],[off(J.p,[P.u,10],[P.r,-5.2]),9.05]]],pal.belt,{wide:12,z:.15,noShadow:1,layer:0,band:1}).x;
  const ob=[P.u,P.r];
  const TG={abs:()=>glow([[off(J.p,[P.u,12],[P.f,6]),4.6],[off(ch,[C.u,-6],[C.f,8]),4.6]],C.f,dt+3),
    chest:()=>{for(const z of[1,-1])glow([[off(ch,[C.u,4],[C.r,z*7],[C.f,8]),4.6],[off(ch,[C.u,7],[C.r,z*11],[C.f,5]),4]],C.f,dt+3)},
    back:()=>{for(const z of[1,-1])glow([[off(ch,[C.u,6],[C.r,z*8],[C.f,-7]),4.8],[off(X,[C.u,8],[C.r,z*5],[C.f,-6]),3.8]],mul(C.f,-1),dt+3)},
    lowback:()=>glow([[off(J.p,[P.u,11],[P.f,-6]),3.6],[off(X,[C.u,9],[C.f,-6]),3.6]],mul(C.f,-1),dt+3),
    lat:()=>{for(const z of[1,-1])glow([[off(ch,[C.u,5],[C.r,z*13],[C.f,-2]),4.4],[off(X,[C.u,7],[C.r,z*9],[C.f,-2]),3.6]],norm(add(mul(C.f,-.5),mul(C.r,z*.6))),dt+3)},
    oblR:()=>glow([[off(J.p,[P.u,11],[P.r,9]),4],[off(X,[C.u,11],[C.r,11]),4.2]],C.r,dt+3),
    oblL:()=>glow([[off(J.p,[P.u,11],[P.r,-9]),4],[off(X,[C.u,11],[C.r,-11]),4.2]],mul(C.r,-1),dt+3)};
  for(const k in TG)if(hl.has(k))TG[k]();
  // head: faceless
  const hm=J.Hm,hc=J.Hd,ff=dot(hm.f,cam.D);
  blob([[[off(T,[C.u,-1]),5]],[[off(hc,[hm.u,-6],[hm.f,-.5]),4.9]]],pal.skin,{z:-.2,lo:.5});
  blob([[[off(hc,[hm.u,1.6],[hm.f,-.4]),9]],[[off(hc,[hm.u,-5.2],[hm.f,3.2]),5.6]]],pal.skin,{});
  if(ff>-.6&&ff<.55)blob([[[off(hc,[hm.f,9.3],[hm.u,-1.6]),1.5]],[[off(hc,[hm.f,8.2],[hm.u,1.6]),1.1]]],pal.skin,{z:ff*8+.2,noShadow:1});
  for(const z of[1,-1])if(dot(mul(hm.r,z),cam.D)>.2)blob([[[off(hc,[hm.r,z*8.7],[hm.u,-1.4],[hm.f,-.6]),1.7]]],mix(pal.skin,'#5a2f1c',.25),{z:4,noShadow:1});
  // hair: a cap seen from the back and the side, a rim from the front
  const hz=ff>.55?-6:3;
  if(ff>.55)blob([[[off(hc,[hm.u,3.6],[hm.f,-1.6]),9.4]]],pal.hair,{z:-6,noShadow:1}),blob([[[off(hc,[hm.u,8.3],[hm.f,2.5],[hm.r,4]),3.2],[off(hc,[hm.u,8.3],[hm.f,2.5],[hm.r,-4]),3.2]]],pal.hair,{z:7,wide:4,noShadow:1});
  else blob([[[off(hc,[hm.u,4.6],[hm.f,-1.6]),7.9]],[[off(hc,[hm.u,1],[hm.f,-3.6]),7]],[[off(hc,[hm.u,-3],[hm.f,-4.4]),5]]],pal.hair,{z:hz,noShadow:1}),ff>-.3&&blob([[[off(hc,[hm.u,6.8],[hm.f,-1]),5]],[[off(hc,[hm.u,6.8],[hm.f,5]),3.6]]],pal.hair,{z:hz+.1,noShadow:1});
  if(def.blind&&ff>-.8)blob([[[off(hc,[hm.f,5.6],[hm.u,1.6],[hm.r,5.4]),2.6],[off(hc,[hm.f,7.4],[hm.u,1.6]),2.5],[off(hc,[hm.f,5.6],[hm.u,1.6],[hm.r,-5.4]),2.6]]],'#b3152a',{z:8,noShadow:1,wide:3});
  // arms
  for(const s of['R','L']){const z=SIDE[s],S=J['S'+s],E=J['E'+s],W=J['W'+s],h=J['h'+s];
    const ud=norm(sub(E,S));
    const d1=blob([[[S,6.1]],[[along(S,E,.3),5.2]],[[along(S,E,.7),4.3]],[[E,3.7]]],pal.skin,{z:.1});
    blob([[[off(S,[C.r,-z*2.5],[C.u,1]),6.3]],[[off(S,[ud,1]),6.4]]],pal.top,{at:d1,z:.2,hi:.05,lo:.38});
    const d2=blob([[[E,3.8]],[[along(E,W,.28),4.1]],[[W,2.6]]],pal.skin,{z:.1});blob([[[E,3.95]]],pal.skin,{at:Math.max(d1,d2),z:.2,edge:0,noShadow:1,capAx:sub(W,S)});
    if(J['open'+s])blob([[[off(W,[h,3]),3]],[[off(W,[h,9]),2.9]],[[off(W,[h,15]),1.7]]],pal.skin,{z:.15});
    else blob([[[off(W,[h,2]),3.1]],[[off(W,[h,6.5]),4.1]]],pal.skin,{z:.15});
    const ep=J['ep'+s],G={sh:()=>glow([[off(S,[ud,1],[C.r,z*1.5]),4.4],[along(S,E,.24),3.4]],null,d1+2),
      bi:()=>glow([[off(along(S,E,.4),[ep,-1.4]),3.2],[off(along(S,E,.7),[ep,-1.2]),2.7]],null,d1+1),
      tri:()=>glow([[off(along(S,E,.35),[ep,1.4]),3.4],[off(along(S,E,.75),[ep,1.2]),2.6]],null,d1+1),
      fore:()=>glow([[along(E,W,.2),2.9],[along(E,W,.6),2.4]],null,d2+1)};
    for(const k in G)if(hl.has(k+s)||hl.has(k))G[k]()}
  // equipment
  for(const e of (def.eq?def.eq(J,J.q,add,mul):[])||[]){const col=pal[e.col]||e.col||pal.dark;
    if(e.tube){blob(e.tube.map(p=>[[p,e.r||1.6]]),col,{z:e.z,flat:e.flat,layer:e.layer,hi:.35});if(e.bg)out[out.length-1].bgOnly=1}
    else if(e.ball)blob([[[e.ball,e.r]]],col,{z:e.z,layer:e.layer,hi:.3});
    else if(e.disc){const n=norm(e.n||[0,0,1]),q=norm(Math.abs(n[1])<.9?cross(n,[0,1,0]):cross(n,[1,0,0])),w=cross(n,q),pts=[],h=(e.w||4)/2;for(const s of[h,-h])for(const k of CIRC)pts.push(pr(off(e.disc,[n,s],[q,k[0]*e.r],[w,k[1]*e.r])));
      const f=[];const s=dot(n,cam.D)>0?h:-h;for(const k of CIRC)f.push(pr(off(e.disc,[n,s],[q,k[0]*e.r],[w,k[1]*e.r])));
      const c=pr(e.disc),d=dp(e.disc)+(e.z||0);out.push({polys:[hull(pts)],col:mix(col,'#000000',.35),flat:1,z:d,layer:e.layer||0,edge:0});
      out.push({polys:[hull(f)],col,g:[c[0]-e.r*.5,c[1]-e.r,c[0]+e.r*.5,c[1]+e.r],hi:mix(col,'#ffffff',.18),lo:mix(col,'#000000',.3),z:d+.01,layer:e.layer||0,edge:0})}
    else if(e.box){const[c,s]=e.box,m=mmul(yawM(e.yaw||0),mmul(pitM(e.pitch||0),rolM(e.roll||0))),d=dp(c)+(e.z||0),v=(x,y,z)=>off(c,[m.f,x*s[0]/2],[m.u,y*s[1]/2],[m.r,z*s[2]/2]);
      const F=[[m.f,1,[[1,1,1],[1,1,-1],[1,-1,-1],[1,-1,1]]],[m.f,-1,[[-1,1,1],[-1,1,-1],[-1,-1,-1],[-1,-1,1]]],[m.u,1,[[1,1,1],[1,1,-1],[-1,1,-1],[-1,1,1]]],[m.u,-1,[[1,-1,1],[1,-1,-1],[-1,-1,-1],[-1,-1,1]]],[m.r,1,[[1,1,1],[1,-1,1],[-1,-1,1],[-1,1,1]]],[m.r,-1,[[1,1,-1],[1,-1,-1],[-1,-1,-1],[-1,1,-1]]]];
      for(const[n0,sg,vs]of F){const n=mul(n0,sg);if(dot(n,cam.D)<=.01)continue;const li=dot(n,norm([-.35,.85,.45]));
        out.push({polys:[vs.map(a=>pr(v(...a)))],col:li>0?mix(col,'#ffffff',li*.16):mix(col,'#000000',.12-li*.3),flat:1,round:e.round??1.6,z:d,layer:e.layer||0,edge:0,alpha:e.alpha,bgOnly:e.col=='wall'})}
      if(!e.noShadow&&c[1]<150){const sp=[];for(const x of[1,-1])for(const y of[1,-1])for(const zz of[1,-1]){const q=v(x,y,zz);sp.push(pr([q[0],.05,q[2]]))}shadow.push(hull(sp))}}
    else if(e.line){out.push({line:e.line.map(pr),col,w:e.w||1.2,z:Math.max(...e.line.map(dp))+(e.z||0),layer:e.layer||0,dash:e.dash,alpha:e.alpha,bgOnly:e.dash})}
    else if(e.text){out.push({text:e.text,at:pr(e.at),size:e.size||9,col,z:dp(e.at)+(e.z||0),layer:e.layer??1})}
    else if(e.poly){out.push({polys:[e.poly.map(pr)],col,flat:1,z:0,layer:e.layer??-1,alpha:e.alpha,edge:0,bgOnly:1})}}
  if(o.ring&&J[o.ring]||o.ringAt){const v=o.ringAt?o.ringAt(J):J[o.ring],c=pr(v),k=1+.12*Math.sin((J.time||0)*6);out.push({ring:c,r:(o.ringR||13)*k,col:pal.fault,z:1e4,layer:2})}
  out.sort((a,b)=>a.layer-b.layer||a.z-b.z);
  return{out,shadow,pr}}

function floor(cam,b,def,P){ // the mat: red tiles
  const pr=v=>[dot(v,cam.R),-dot(v,cam.U)],m=def.mat||[],g=50,x0=Math.floor((m[0]??b[0]-35)/g)*g,x1=Math.ceil((m[1]??b[1]+35)/g)*g,z0=Math.floor((m[2]??b[2]-35)/g)*g,z1=Math.ceil((m[3]??b[3]+35)/g)*g,t=[];
  for(let x=x0;x<x1;x+=g)for(let z=z0;z<z1;z+=g){t.push({p:[[x+.5,0,z+.5],[x+g-.5,0,z+.5],[x+g-.5,0,z+g-.5],[x+.5,0,z+g-.5]].map(pr),c:((x+z)/g)%2?P.mat:P.mat2})}
  const e=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];const rim=hull(e.flatMap(([x,z])=>[pr([x,0,z]),pr([x,-4,z])]));return{t,rim}}

function bounds(c,cam,def,opt={}){ // screen and floor box over the whole loop
  let a=1e9,b=-1e9,d=1e9,e=-1e9,f=[1e9,-1e9,1e9,-1e9];const n=Math.max(10,c.seg.length*3);
  for(let i=0;i<n;i++){const J=at(c,c.T*i/n),s=scene(J,def,cam,opt);for(const o of s.out)if(!o.bgOnly)for(const p of(o.polys||(o.line?[o.line]:[])))for(const q of p){a=Math.min(a,q[0]);b=Math.max(b,q[0]);d=Math.min(d,q[1]);e=Math.max(e,q[1])}
    for(const k of['p','T','Hd','KR','KL','AR','AL','WR','WL','OR','OL']){const v=J[k];f=[Math.min(f[0],v[0]),Math.max(f[1],v[0]),Math.min(f[2],v[2]),Math.max(f[3],v[2])]}}
  if(def.focus){const J=at(c,0),q=J[def.focus[0]],x=dot(q,cam.R),y=-dot(q,cam.U),r=def.focus[1];return{s:[x-r,y-r,x+r,y+r],f}}
  return{s:[a,d,b,e],f}}

/* ---- two painters over the same shapes ---- */
function view(b,W,H,pad){const[a,c,d,e]=b.s,k=Math.min((W-pad*2)/(d-a),(H-pad*2)/(e-c));return{k,x:W/2-(a+d)/2*k,y:H/2-(c+e)/2*k}}
function paint(ctx,J,def,cam,b,W,H,o={}){
  const v=view(b,W,H,o.pad??16),X=p=>[p[0]*v.k+v.x,p[1]*v.k+v.y],S=scene(J,def,cam,o),fl=floor(cam,b.f,def,o.bad?GREY:PAL);
  const path=ps=>{ctx.beginPath();for(const p of ps){p.forEach((q,i)=>{const[x,y]=X(q);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath()}};
  ctx.lineJoin='round';ctx.lineCap='round';
  if(!def.noFloor&&!def.shadowOnly){path([fl.rim]);ctx.fillStyle=(o.bad?GREY:PAL).rim;ctx.fill();for(const t of fl.t){path([t.p]);ctx.fillStyle=t.c;ctx.fill()}}
  if(!def.noFloor){path(S.shadow);ctx.fillStyle='rgba(6,8,30,.38)';ctx.fill('nonzero')}
  const tr=def.trail&&o.c&&!o.still?trail(o.c,J.time,def,cam):[];const tz=tr.length?tr[tr.length-1].z:0;let done=!tr.length;
  const drawTrail=()=>{done=true;const q=tr.map(o=>X(o.p)),n=q.length,wd=q.map((p,i)=>{let d=0;for(let k=Math.max(1,i-2);k<=Math.min(n-1,i+2);k++)d+=Math.hypot(q[k][0]-q[k-1][0],q[k][1]-q[k-1][1]);
      return Math.min(1,d/5/v.k/2.2)*(i/(n-1))});
    for(const[w,al,c]of[[7.5,.2,'#ff4a1c'],[4,.6,'#ff6a24'],[1.3,1,'#fff1cf']]){ // a tapered ribbon: wide at the foot, thin where it came from
      const L=[],Rr=[];for(let i=0;i<n;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,h=w*v.k*wd[i]*.75;L.push([q[i][0]-dy/l*h,q[i][1]+dx/l*h]);Rr.push([q[i][0]+dy/l*h,q[i][1]-dx/l*h])}
      ctx.globalAlpha=al;ctx.fillStyle=c;ctx.beginPath();[...L,...Rr.reverse()].forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill('nonzero')}};
  for(const s of S.out){if(!done&&s.layer>=0&&s.z>tz)drawTrail();ctx.globalAlpha=s.alpha??1;
    if(s.ring){const[x,y]=X(s.ring);ctx.beginPath();ctx.arc(x,y,s.r*v.k,0,7);ctx.strokeStyle=s.col;ctx.lineWidth=Math.max(3,2.4*v.k);ctx.stroke();continue}
    if(s.text){if(ctx.fillText){const[x,y]=X(s.at);ctx.font=`600 ${Math.max(11,s.size*v.k)}px Alexandria,sans-serif`;ctx.textAlign='center';ctx.direction='rtl';ctx.fillStyle=s.col;ctx.fillText(s.text,x,y)}continue}
    if(s.line){ctx.beginPath();s.line.forEach((q,i)=>{const[x,y]=X(q);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=s.col;ctx.lineWidth=s.w*v.k;ctx.setLineDash(s.dash?[3*v.k,4*v.k]:[]);ctx.stroke();ctx.setLineDash([]);continue}
    path(s.polys);if(s.edge){ctx.strokeStyle='rgba(26,8,10,.55)';ctx.lineWidth=1.1*v.k;ctx.stroke()}
    if(s.flat){ctx.fillStyle=s.col;if(s.round){ctx.strokeStyle=s.col;ctx.lineWidth=s.round*v.k;ctx.stroke()}}
    else{const a=X([s.g[0],s.g[1]]),z=X([s.g[2],s.g[3]]),g=ctx.createLinearGradient(a[0],a[1],z[0],z[1]);g.addColorStop(0,s.hi);g.addColorStop(.45,s.col);g.addColorStop(1,s.lo);ctx.fillStyle=g}
    ctx.fill('nonzero')}
  if(!done)drawTrail();ctx.globalAlpha=1;return{X:q=>X(S.pr(q))}}
function trail(c,t,def,cam){const w=def.tw||.7,n=44,out=[];for(let i=n;i>=0;i--){const J=at(c,t-w*i/n),q=J[def.trail];out.push({p:[dot(q,cam.R),-dot(q,cam.U)],z:dot(q,cam.D)})}return out}
function svg(J,def,cam,b,W,H,o={}){ // used for still pictures and for checking
  let id=0,defs='',s='';const fake={beginPath(){this.d=''},moveTo(x,y){this.d+=`M${x.toFixed(1)} ${y.toFixed(1)}`},lineTo(x,y){this.d+=`L${x.toFixed(1)} ${y.toFixed(1)}`},closePath(){this.d+='Z'},arc(x,y,r){this.d=`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`},setLineDash(a){this.da=a.join(' ')},
    createLinearGradient(a,b,c,d){const i='g'+(o.id||'')+(id++),st=[];return{i,addColorStop:(q,c2)=>st.push(`<stop offset="${q}" stop-color="${c2}"/>`),done(){defs+=`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}">${st.join('')}</linearGradient>`}}},
    fill(){let f=this.fillStyle;if(f.i){f.done();f=`url(#${f.i})`}s+=`<path d="${this.d}" fill="${f}" opacity="${this.globalAlpha??1}"/>`},stroke(){s+=`<path d="${this.d}" fill="none" stroke="${this.strokeStyle}" stroke-width="${this.lineWidth.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round" opacity="${this.globalAlpha??1}" ${this.da?`stroke-dasharray="${this.da}"`:''}/>`}};
  paint(fake,J,def,cam,b,W,H,o);return`<g><defs>${defs}</defs>${s}</g>`}
return{compile,at,trail,camera,scene,bounds,paint,svg,view,B,add,sub,mul,norm,lerp3,PAL,joints}})();
if(typeof module!=='undefined')module.exports=Rig;
