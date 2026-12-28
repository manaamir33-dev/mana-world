/* athlete.js: the 3D man. Takes the joints that rig.js solves and moves a real body with them.
   Body: MakeHuman base mesh and targets (CC0). Library: three.js (MIT). */
import * as T from './three.js';
const V=(a)=>new T.Vector3(a[0],a[1],a[2]),v3=()=>new T.Vector3();
const basis=(x,y,z)=>new T.Matrix4().makeBasis(x,y,z);
/* frame from a main axis and a hint for the second one */
const frame=(a,h)=>{const x=a.clone().normalize();let y=h.clone().addScaledVector(x,-h.dot(x));if(y.lengthSq()<1e-6){y=Math.abs(x.y)<.9?new T.Vector3(0,1,0):new T.Vector3(1,0,0);y.addScaledVector(x,-y.dot(x))}y.normalize();return basis(x,y,v3().crossVectors(x,y))};
const q4=m=>new T.Quaternion().setFromRotationMatrix(m);
const D=Math.PI/180;
export function unpack(buf){const n=new DataView(buf).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),base=4+n;
  const geo={};for(const k in head.parts){const m=head.parts[k],o=base+m.off,g=new T.BufferGeometry(),nv=m.nv;
    const p=new Float32Array(nv*3),ip=new Int16Array(buf,o+m.p,nv*3);for(let i=0;i<p.length;i++)p[i]=ip[i]/100;
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,o+m.n,nv*3),3,true));
    g.setAttribute('color',new T.BufferAttribute(new Uint8Array(buf,o+m.c,nv*3),3,true));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,o+m.j,nv*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,o+m.w,nv*4),4,true));
    g.setIndex(new T.BufferAttribute(new Uint32Array(buf,o+m.i,m.ni),1));if(m.e!=null)g.userData.extra=new Uint8Array(buf,o+m.e,nv*(m.ec||1));geo[k]=g}
  return{geo,names:head.names,J:head.J,masks:head.masks,knot:head.knot}}
export function makeBody(d){
  const {names,J}=d,ix={};names.forEach((n,i)=>ix[n]=i);
  const bones=names.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;b.matrixWorldAutoUpdate=false;return b}),sk=new T.Skeleton(bones,names.map(()=>new T.Matrix4()));
  const h=n=>V(J[n][0]),tl=n=>V(J[n][1]);
  const S={R:1,L:-1},bind={};
  for(const s of'RL'){const k='.'+s,o=bind[s]={hip:h('upperleg01'+k),knee:h('lowerleg01'+k),ank:h('foot'+k),toe:h('toe2-1'+k),toe3:h('toe3-1'+k),cl:h('clavicle'+k),sh:h('upperarm01'+k),el:h('lowerarm01'+k),wr:h('wrist'+k),th2:h('upperleg02'+k),sh2:h('lowerleg02'+k),ua2:h('upperarm02'+k),fa2:h('lowerarm02'+k)};
    const sub=(a,b)=>a.clone().sub(b);
    o.thD=sub(o.knee,o.hip);o.shD=sub(o.ank,o.knee);o.lt=o.thD.length();o.ls=o.shD.length();
    const fd=sub(o.toe3,o.ank);fd.y=0;o.footD=fd.normalize();
    o.thF=q4(frame(o.thD,o.footD)).invert();o.shF=q4(frame(o.shD,o.footD)).invert();o.ftF=q4(frame(o.footD,new T.Vector3(0,1,0))).invert();
    o.uaD=sub(o.el,o.sh);o.faD=sub(o.wr,o.el);o.lu=o.uaD.length();o.lf=o.faD.length();const po=o.faD.clone().negate();
    o.uaF=q4(frame(o.uaD,po)).invert();const pf=o.uaD.clone();o.faF=q4(frame(o.faD,pf)).invert();
    const mid=h('finger3-1'+k),idx=h('finger2-1'+k),pin=h('finger5-1'+k);o.hD=sub(mid,o.wr);o.hN=v3().crossVectors(o.hD,sub(idx,pin)).multiplyScalar(-S[s]).normalize();o.hF=q4(frame(o.hD,o.hN)).invert();o.hNf=o.hN.clone();
    o.f=[];for(let i=1;i<=5;i++){const c=[];for(let j=1;j<=3;j++)c.push(h(`finger${i}-${j}`+k));c.push(tl(`finger${i}-3`+k));o.f.push(c)}}
  const root={hip:V([0,bind.R.hip.y,0]),s5:h('spine05'),s4:h('spine04'),s3:h('spine03'),s2:h('spine02'),nk:h('neck01'),hd:h('head')};
  const set=(n,q,pos,piv)=>{const m=bones[ix[n]].matrixWorld;m.makeRotationFromQuaternion(q);const t=piv.clone().applyQuaternion(q);m.setPosition(pos.x-t.x,pos.y-t.y,pos.z-t.z)};
  /* a half-turned bone in the bend, a little fuller so the joint keeps its size */
  const mid=(n,qa,qb,pos,piv,ax,push=0)=>{const q=qa.clone().slerp(qb,.5),an=2*Math.acos(Math.min(1,Math.abs(qa.dot(qb)))),k=Math.min(1.3,1/Math.pow(Math.cos(an/4),1));const m=bones[ix[n]].matrixWorld;m.makeRotationFromQuaternion(q).scale(new T.Vector3(k,k,k));const t=piv.clone().multiplyScalar(k).applyQuaternion(q),pp=pos.clone();if(push&&ax)pp.addScaledVector(ax,push*Math.sin(Math.min(an,2.6)/2));m.setPosition(pp.x-t.x,pp.y-t.y,pp.z-t.z)};
  const at=(n,p)=>p.clone().applyMatrix4(bones[ix[n]].matrixWorld);
  const knot=d.knot&&V(d.knot);
  const mq=m=>q4(basis(V(m.f),V(m.u),V(m.r)));
  const sl=(a,b,t)=>a.clone().slerp(b,t);
  const swing=(q0,d0,d1)=>{const c=d0.clone().applyQuaternion(q0).normalize();return new T.Quaternion().setFromUnitVectors(c,d1.clone().normalize()).multiply(q0)};
  function two(a,b,l1,l2,pole){let d=b.clone().sub(a),L=d.length();const k=Math.max(1,L/((l1+l2)*.9995));l1*=k;l2*=k;L=Math.max(L,Math.abs(l1-l2)+1);const n=d.normalize(),p=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),x=(l1*l1+L*L-l2*l2)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x));return a.clone().addScaledVector(n,x).addScaledVector(p,y)}
  function pose(j,o={}){
    const qp=mq(j.P),qc=mq(j.C),qh=mq(j.Hm),pp=V(j.p);
    set('root',qp,pp,root.hip);
    let prev='root',chain=[['spine05',root.s5,.2],['spine04',root.s4,.5],['spine03',root.s3,.8],['chest',root.s2,1]];
    for(const[n,pv,w]of chain){const pos=at(prev,pv);set(n,sl(qp,qc,w),pos,pv);prev=n}
    set('neck',sl(qc,qh,.5),at('chest',root.nk),root.nk);set('head',qh,at('neck',root.hd),root.hd);
    /* the belt ends hang straight down, and ride over a lifted thigh */
    if(knot){const f=V(j.P.f),u=V(j.P.u),r=V(j.P.r),dn=new T.Vector3(0,-1,0);let g=Math.atan2(dn.dot(f),-dn.dot(u)),sd=T.MathUtils.clamp(-Math.asin(T.MathUtils.clamp(dn.dot(r),-1,1)),-.6,.6);if(Math.hypot(dn.dot(f),dn.dot(u))<.35)g=.1;if(g<-1.9)g=2.6;
      const hi={};for(const s of'RL'){const t=V(j['K'+s]).sub(V(j['H'+s])).normalize();hi[s]=Math.atan2(t.dot(f),-t.dot(u))*(1-Math.min(1,Math.abs(t.dot(r))*.8))}
      g=Math.max(g,Math.min(hi.R,hi.L)*.95+.16);sd+=T.MathUtils.clamp((hi.L-hi.R)*.16,-.24,.24);
      g=T.MathUtils.clamp(g,.04,2.7);const q=new T.Quaternion().setFromAxisAngle(f,-sd).multiply(new T.Quaternion().setFromAxisAngle(r,-g)).multiply(qp);set('tail',q,at('root',knot),knot)}
    for(const s of'RL'){const b=bind[s],z=S[s];
      /* leg */
      const H=at('root',b.hip),A=V(j['A'+s]),kp=V(j['kp'+s]),K=two(H,A,b.lt,b.ls,kp),td=K.clone().sub(H),sd=A.clone().sub(K);
      const qt=q4(frame(td,kp)).multiply(b.thF),qs=q4(frame(sd,kp)).multiply(b.shF),qf=q4(frame(V(j['t'+s]),V(j['u'+s]))).multiply(b.ftF);
      const qt1=sl(swing(qp,b.thD,td),qt,.55);
      set('th1'+s,qt1,H,b.hip);set('th2'+s,qt,H,b.hip);mid('mhip'+s,qp,qt1,H,b.hip);mid('mknee'+s,qt,qs,K,b.knee,kp.clone().addScaledVector(td.clone().normalize(),-kp.dot(td.clone().normalize())).normalize(),0);set('sh1'+s,qs,K,b.knee);set('sh2'+s,sl(qs,swing(qf,b.shD,sd),.25),K,b.knee);
      set('foot'+s,qf,A,b.ank);
      const t=j['t'+s],toe=at('foot'+s,b.toe);let qo=qf;if(t[1]<-.05&&toe.y<7){const ax=V(j['t'+s]).cross(V(j['u'+s])).normalize();qo=new T.Quaternion().setFromAxisAngle(ax,Math.asin(Math.min(1,-t[1]))).multiply(qf)}set('toes'+s,qo,toe,b.toe);
      /* arm: the shoulder blade follows a high arm */
      const WT=V(j['W'+s]),S0=b.sh.clone().applyMatrix4(bones[ix.chest].matrixWorld),dir=WT.clone().sub(S0),u=V(j.C.u),f=V(j.C.f),r=V(j.C.r).multiplyScalar(z);
      const el=V(j['E'+s]).sub(V(j['S'+s])).normalize(),up=T.MathUtils.clamp((el.dot(u)+.25)/1.2,0,1),fw=T.MathUtils.clamp(el.dot(f),-.4,1)*(1-up*.5);
      const over=Math.max(0,dir.length()-(b.lu+b.lf)*.98);
      const qcl=new T.Quaternion().setFromAxisAngle(f,-z*-(up*24+Math.min(over*1.2,6))*D).multiply(new T.Quaternion().setFromAxisAngle(u,z*fw*12*D)).multiply(qc);
      const Cp=at('chest',b.cl);set('clav'+s,qcl,Cp,b.cl);const Sp=at('clav'+s,b.sh),ep=V(j['ep'+s]),E=two(Sp,WT,b.lu,b.lf,ep),ud=E.clone().sub(Sp),wd=WT.clone().sub(E);
      const qu=q4(frame(ud,ep)).multiply(b.uaF),qa=q4(frame(wd,ud)).multiply(b.faF),qu1=sl(swing(qcl,b.uaD,ud),qu,.5);
      /* a straight arm has no hinge: keep the pole */
      const st=ud.clone().normalize().dot(wd.clone().normalize());const qaP=q4(frame(wd,ep.clone().negate())).multiply(q4(frame(b.faD,b.faD.clone().add(b.uaD.clone().normalize().multiplyScalar(-b.faD.dot(b.uaD.clone().normalize()))).negate().negate())).invert());
      set('ua1'+s,qu1,Sp,b.sh);set('ua2'+s,qu,Sp,b.sh);mid('msh'+s,sl(qc,qcl,.5),qu1,Sp,b.sh);mid('melb'+s,qu,qa,E,b.el);set('fa1'+s,qa,E,b.el);
      const hd=V(j['h'+s]),wdN=wd.clone().normalize(),spec=j.pose['a'+s];let n;
      if(spec&&spec.hf)n=wdN.clone().addScaledVector(hd,-wdN.dot(hd));if(!n||n.length()<.25)n=b.hN.clone().applyQuaternion(qa);
      if(spec&&spec.pn)n=V(spec.pn);
      const qh_=q4(frame(hd,n)).multiply(b.hF);set('hand'+s,qh_,WT,b.wr);set('fa2'+s,sl(qa,swing(qh_,b.faD,wd),.5),E,b.el);
      const op=j['open'+s],soft=spec&&spec.grip==='soft',curl=op?[8,14,9]:soft?[40,50,30]:[82,98,52];
      const side=b.f[1][0].clone().sub(b.f[4][0]).normalize(),hd0=b.hD.clone().normalize(),mixv=(x,y,z)=>v3().addScaledVector(hd0,x).addScaledVector(b.hN,y).addScaledVector(side,z).normalize();
      const thumb=op?null:soft?[mixv(.75,.5,.45),mixv(.8,.6,.05),mixv(.7,.7,-.2)]:[mixv(.62,.62,.48),mixv(.42,.62,-.66),mixv(.12,.30,-.95)];
      for(let i=0;i<5;i++){let pq=qh_,pn='hand'+s,acc=new T.Quaternion();for(let k=0;k<3;k++){const piv=b.f[i][k],d0=b.f[i][k+1].clone().sub(piv).normalize(),pos=at(pn,piv);let R;
        if(i){R=new T.Quaternion();if(!k&&!op){const flat=hd0.clone().addScaledVector(side,(2.2-i)*-.05).normalize();R.setFromUnitVectors(d0,d0.clone().lerp(flat,.85).normalize())}const d1=d0.clone().applyQuaternion(R);R.premultiply(new T.Quaternion().setFromAxisAngle(v3().crossVectors(d1,b.hN).normalize(),curl[k]*D));acc=acc.clone().multiply(R)}
        else if(thumb){const cur=d0.clone().applyQuaternion(acc);acc=new T.Quaternion().setFromUnitVectors(cur,thumb[k]).multiply(acc)}
        const nm='f'+(i+1)+(k+1)+s;const qq=qh_.clone().multiply(acc);if(i&&!op){/* knuckles side by side */if(!k)pos.addScaledVector(side.clone().applyQuaternion(qh_),(i-2.5)*.13);const g=soft?1.05:1.14;const m=bones[ix[nm]].matrixWorld;m.makeRotationFromQuaternion(qq).scale(new T.Vector3(g,g,g));const t=piv.clone().multiplyScalar(g).applyQuaternion(qq);m.setPosition(pos.x-t.x,pos.y-t.y,pos.z-t.z)}else set(nm,qq,pos,piv);pn=nm}}
    }}
  return{skeleton:sk,bones,ix,pose,bind}}
