/* stage.js: the dark hall. Light, floor, equipment, the light trail and the camera. */
import * as T from './three.js';
import {unpack,makeBody} from './athlete.js?v=1230171715';
const Rig=globalThis.Rig,D2R=Math.PI/180,V=a=>new T.Vector3(a[0],a[1],a[2]);
export const LOOK={bg:0x07090f,floor:0x0b0e16,accent:0xffa24a};

/* where each muscle sits on the standing body, in cm */
function muscles(b){const J=b.J,h=J['upperleg01.R'][0],k=J['lowerleg01.R'][0],a=J['foot.R'][0],t=J['toe2-1.R'][0],sh=J['upperarm01.R'][0],el=J['lowerarm01.R'][0],wr=J['wrist.R'][0],hy=h[1];
  const L=(p,q,u,o=[0,0,0])=>[p[0]+(q[0]-p[0])*u+o[0],p[1]+(q[1]-p[1])*u+o[1],p[2]+(q[2]-p[2])*u+o[2]];
  return{quad:[[L(h,k,.2,[5,0,1]),L(h,k,.86,[5,0,0])],8,[1,0,.25]],ham:[[L(h,k,.22,[-6,0,0]),L(h,k,.9,[-5,0,0])],7.5,[-1,0,0]],add:[[L(h,k,.1,[0,0,-6]),L(h,k,.6,[0,0,-6])],6.5,[0,0,-1]],
    glute:[[[-9,hy+4,8],[-9,hy-5,8]],8.5,[-1,0,.2]],sideglute:[[[-3,hy+9,13],[-2,hy+2,16]],7,Object.assign([-.2,.1,1],{side:Object.assign([.4,.1,1],{r:11})})],hip:[[[7,hy+4,8],[8,hy-5,9]],6,[1,0,.2]],
    calf:[[L(k,a,.12,[-5,0,0]),L(k,a,.5,[-5,0,0])],6.5,Object.assign([-1,0,0],{side:Object.assign([-.6,0,.65],{r:10.5})})],shin:[[L(k,a,.12,[3,0,2]),L(k,a,.7,[3,0,1])],4,[1,0,.6]],foot:[[a,t],6,null],
    abs:[[[10,hy+4,2],[11,hy+31,2]],8,[1,0,0]],obl:[[[2,hy+9,14],[2,hy+27,14]],7.5,[.2,0,1]],lowback:[[[-10,hy+6,4],[-11,hy+24,4]],5.5,[-1,0,0]],back:[[[-13,122,6],[-10,142,8]],8.5,[-1,0,0]],
    lat:[[[-7,116,13],[-6,132,16]],8.5,[-.8,0,.6]],chest:[[[11,131,5],[9,133,14]],8,[1,0,0]],sh:[[[sh[0],sh[1]+2,sh[2]+1],L(sh,el,.32)],8,null],tri:[[L(sh,el,.25,[-3,0,1]),L(sh,el,.85,[-3,-1,1])],5,[-1,0,.3]],bi:[[L(sh,el,.3,[3.5,0,0]),L(sh,el,.88,[3.5,-1,0])],5,[1,0,.25]],
    fore:[[L(el,wr,.05),L(el,wr,.6)],6,null]}}
function maskOf(geo,m,side,cloth){const p=geo.attributes.position.array,n=geo.attributes.normal.array,nv=p.length/3,o=new Float32Array(nv),[[A,B],r,dir_]=m,dir=cloth&&dir_&&dir_.side?dir_.side:dir_,rr=dir&&dir.r||r,ab=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l2=ab[0]**2+ab[1]**2+ab[2]**2||1;
  for(let i=0;i<nv;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2]*side;if(z<-2.5)continue;let t=((x-A[0])*ab[0]+(y-A[1])*ab[1]+(z-A[2])*ab[2])/l2;t=t<0?0:t>1?1:t;const d=Math.hypot(x-A[0]-ab[0]*t,y-A[1]-ab[1]*t,z-A[2]-ab[2]*t)/(cloth?rr*1.2:r);if(d>1.25)continue;
    let w=1-T.MathUtils.smoothstep(d,.45,1.25);if(dir){const g=(n[i*3]*dir[0]+n[i*3+1]*dir[1]+n[i*3+2]*side*dir[2])/127;w*=T.MathUtils.smoothstep(g,cloth?-.5:-.05,cloth?.3:.55)}o[i]=w}
  return o}

const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function skinMat(kind,U){const top=kind=='top';if(top)kind='cloth';const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 extra;attribute float glow;'+(top?'uniform vec3 uFx[2];varying float vCut;':'')+'varying vec2 vEx;varying float vGl;varying vec3 vBP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvEx=extra;vGl=glow;vBP=position;\n'+(top?'{vec2 q=normalize(position.xz+vec2(1.,0.));float u=smoothstep(-5.,5.,position.z);float s=mix(uFx[1].z*smoothstep(-.35,.45,dot(q,uFx[1].xy)),uFx[0].z*smoothstep(-.35,.45,dot(q,uFx[0].xy)),u);vec3 w=mix(uFx[1],uFx[0],u);vCut=mix(70.,mix(98.6,94.5,smoothstep(.35,.85,abs(w.y))),s)*step(abs(position.z),24.);}\n':'')+'#ifdef USE_COLOR\nvColor.rgb*=vColor.rgb;\n#endif\n');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+(top?'varying float vCut;':'')+'varying vec2 vEx;varying float vGl;varying vec3 vBP;uniform vec3 uKey,uAcc;uniform float uGlow,uGrey;'+NOISE)
      .replace('#include <roughnessmap_fragment>',`float roughnessFactor=vEx.y;${kind=='skin'?'float por=n3(vBP*7.)*.6+n3(vBP*17.)*.4;roughnessFactor=clamp(roughnessFactor+(por-.5)*.14,.2,1.);':''}`)
      .replace('#include <normal_fragment_maps>',kind=='skin'?`{float b=(n3(vBP*9.)+.5*n3(vBP*21.));vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(dFdx(b)*r1+dFdy(b)*r2);normal=normalize(abs(dt)*normal-.014*gr);}`:kind=='cloth'?`{float b=n3(vBP*vec3(6.,2.,6.))+n3(vBP*13.)*.5;vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(dFdx(b)*r1+dFdy(b)*r2);normal=normalize(abs(dt)*normal-.013*gr);}`:'')
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(top?'if(vBP.y<vCut)discard;\n':'')+'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2)))*vec3(1.02,.96,.96),uGrey);')
      .replace('#include <aomap_fragment>',`float ao=vEx.x;reflectedLight.indirectDiffuse*=ao*ao;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(.35,1.,ao);reflectedLight.directSpecular*=ao;
      ${kind=='skin'?`{float nl=dot(normal,uKey);float s=smoothstep(-.45,.05,nl)*(1.-smoothstep(.05,.55,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.26,.07,.035)*s*ao*(1.-uGrey);}`:''}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      {float g=vGl*uGlow;float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.5);${kind=='skin'?'diffuseColor.rgb=mix(diffuseColor.rgb,uAcc*.9,g*.55);totalEmissiveRadiance+=uAcc*g*(.20+.55*f);':'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.21,.035),min(1.,g*1.15));totalEmissiveRadiance+=vec3(1.,.24,.04)*g*(.16+.5*f);'}}`)};
  m.customProgramCacheKey=()=>top?'top':kind;return m}

export function makeStage(canvas,buf,opt={}){
  const r=new T.WebGLRenderer({canvas,context:opt.context,antialias:true,alpha:false,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.setClearColor(LOOK.bg);
  const sc=new T.Scene();sc.fog=new T.Fog(LOOK.bg,700,1500);
  const d=unpack(buf),body=makeBody(d),U={uKey:{value:new T.Vector3()},uAcc:{value:new T.Color(LOOK.accent)},uGlow:{value:0},uGrey:{value:0},uFx:{value:[new T.Vector3(1,0,0),new T.Vector3(1,0,0)]}};
  const M=muscles(d),masks={},man=new T.Group();
  for(const k in d.geo){const g=d.geo[k],nv=g.attributes.position.count;g.setAttribute('extra',new T.BufferAttribute(g.userData.extra,2,true));g.setAttribute('glow',new T.BufferAttribute(new Float32Array(nv),1));
    const m=new T.SkinnedMesh(g,skinMat(k=='body'?'skin':k=='eyes'?'eye':k=='top'?'top':'cloth',U));m.bindMode='detached';m.bind(body.skeleton,new T.Matrix4());m.frustumCulled=false;m.castShadow=k!='eyes';m.receiveShadow=true;m.name=k;man.add(m)}
  const tails=man.children.find(m=>m.name=='tails');sc.add(man);
  /* light: one spot on him, two edges from behind, almost nothing else */
  const key=new T.SpotLight(0xfff1e2,1,0,.42,.75,0);key.castShadow=true;key.shadow.mapSize.set(opt.shadow||1536,opt.shadow||1536);key.shadow.bias=-.0006;key.shadow.normalBias=1.2;key.shadow.radius=5;key.shadow.camera.near=150;key.shadow.camera.far=900;sc.add(key,key.target);
  const rimL=new T.DirectionalLight(0xa9c6ff,1),rimR=new T.DirectionalLight(0xffffff,1),fill=new T.DirectionalLight(0x8fa6d8,1),hemi=new T.HemisphereLight(0x33415f,0x05060a,1);sc.add(rimL,rimL.target,rimR,rimR.target,fill,fill.target,hemi);
  const I={key:3.4,rimL:4.6,rimR:2.4,fill:.6,hemi:1.0,env:.6};
  key.intensity=I.key;rimL.intensity=I.rimL;rimR.intensity=I.rimR;fill.intensity=I.fill;hemi.intensity=I.hemi;
  /* soft boxes, only for the shine on skin and steel */
  if(!opt.noEnv)try{const es=new T.Scene(),bx=(w,h,p,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c[0],c[1],c[2]),side:2}));m.position.set(...p);m.lookAt(0,0,0);es.add(m)};es.background=new T.Color(.012,.015,.024);bx(5,2,[0,7,2],[7,6.6,6]);bx(1.2,6,[-7,1.5,-4],[5,6.5,9]);bx(1,6,[7,1.5,-4],[6,6,6]);bx(10,10,[0,-6,0],[.01,.012,.02]);
    const pm=new T.PMREMGenerator(r);sc.environment=pm.fromScene(es,.03).texture;man.children.forEach(m=>m.material.envMapIntensity=I.env)}catch(e){}
  /* floor: a mirror gone soft under a pool of light */
  const RT=new T.WebGLRenderTarget(opt.mirror||512,opt.mirror||512,{samples:0}),mcam=new T.PerspectiveCamera(),mm=new T.Matrix4();
  const fU=T.UniformsUtils.merge([T.UniformsLib.lights,T.UniformsLib.fog,{tM:{value:null},mM:{value:mm},c0:{value:new T.Color(LOOK.floor)},px:{value:1/(opt.mirror||512)},ctr:{value:new T.Vector3()},refl:{value:.55},pool:{value:1},line:{value:1},tint:{value:new T.Color(0xa9b6d6)}}]);
  const fm=new T.ShaderMaterial({lights:true,uniforms:fU,vertexShader:`#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
uniform mat4 mM;varying vec4 vM;varying vec3 vW;
void main(){vec3 objectNormal=vec3(0.,0.,1.);vec3 transformedNormal=normalMatrix*objectNormal;vec4 worldPosition=modelMatrix*vec4(position,1.);vW=worldPosition.xyz;vM=mM*worldPosition;vec4 mvPosition=viewMatrix*worldPosition;gl_Position=projectionMatrix*mvPosition;
#include <shadowmap_vertex>
#include <fog_vertex>
}`,fragmentShader:`#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform sampler2D tM;uniform vec3 c0,ctr,tint;uniform float px,refl,pool,line;varying vec4 vM;varying vec3 vW;
${NOISE}
void main(){vec2 q=vW.xz-ctr.xz;float r=length(q);float g=n3(vec3(vW.xz*1.7,0.))*.5+n3(vec3(vW.xz*.23,3.))*.5;
 float sh=mix(1.,getShadowMask(),.86);float lit=exp(-r*r/(2.*118.*118.))*pool;
 vec3 col=c0*(.55+.35*g)+tint*(.030+.028*g)*lit*sh+tint*.10*lit*lit*sh;
 /* mat seams, one metre, and one ring */
 vec2 e=abs(fract(vW.xz/100.+.5)-.5)*100.;float w=max(fwidth(vW.x),fwidth(vW.z))*.8+.25;float s=1.-smoothstep(w*.4,w*1.6,min(e.x,e.y));col*=1.-.42*s;
 float ring=1.-smoothstep(w,w*2.2,abs(r-168.));col+=vec3(.55,.62,.78)*ring*.11*line;
 vec2 u=vM.xy/vM.w;vec3 m=vec3(0.);float tw=0.;float b=px*(2.2+g*3.);for(int i=-2;i<=2;i++)for(int j=-3;j<=3;j++){float k=exp(-float(i*i)*.35-float(j*j)*.18);m+=texture2D(tM,u+vec2(float(i),float(j)*1.6)*b).rgb*k;tw+=k;}m/=tw;
 col+=m*refl*(.35+.4*g)*(1.-.5*s);
 float far=1.-smoothstep(190.,620.,r);gl_FragColor=vec4(col,far*far);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,transparent:true,extensions:{derivatives:true}});
  const floor=new T.Mesh(new T.PlaneGeometry(3000,3000),fm);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.renderOrder=-5;sc.add(floor);
  /* air: a dim glow behind him and the beam above */
  const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:1},c:{value:new T.Color(0x24365f)},p:{value:new T.Vector2(.5,.56)},red:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:`varying vec2 u;uniform float a,red;uniform vec3 c;uniform vec2 p;${NOISE}
    void main(){vec2 q=(u-p)*vec2(a,1.);float d=length(q*vec2(1.,.85));vec3 b=vec3(.0022,.0030,.0062);vec3 cc=mix(c,vec3(.30,.035,.05),red);b+=cc*.20*exp(-d*d*5.5);
     float x=(u.x-p.x)*a;float t=1.-u.y;float w=.10+t*.42;float beam=exp(-x*x/(w*w)*1.6)*smoothstep(.75,0.,t);b+=mix(vec3(.55,.66,.9),vec3(.9,.4,.4),red)*.022*beam;b+=(h3(vec3(u*917.,1.))-.5)*.0035;gl_FragColor=vec4(b,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`}));back.frustumCulled=false;back.renderOrder=-10;sc.add(back);
  /* equipment pool */
  const mats={dark:new T.MeshStandardMaterial({color:0x181b22,roughness:.55,metalness:.35}),metal:new T.MeshStandardMaterial({color:0xb9bec8,roughness:.28,metalness:.95}),pad:new T.MeshStandardMaterial({color:0x20242e,roughness:.62}),wall:new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(0x6f83b5)}},vertexShader:'varying vec3 q;varying vec3 nn;varying float th;void main(){q=position;nn=normal;th=abs(normal.x)>.5?length(modelMatrix[2].xyz):length(modelMatrix[0].xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 q;varying vec3 nn;varying float th;uniform vec3 c;void main(){float y=q.y+.5;float e=abs(nn.x)>.5?abs(q.z):abs(nn.z)>.5?abs(q.x):0.;float s=1.-smoothstep(.30,.5,e);float thin=th<8.?1.:0.;s=mix(s,1.,thin);float h=(1.-smoothstep(.72,1.,y));float base=1.-smoothstep(0.,.25,y);gl_FragColor=vec4(c*(.34+.5*base+.35*thin),(.30+.14*base+.35*thin)*s*h);}'}),band:new T.MeshStandardMaterial({color:0xe9e4d8,roughness:.7}),wood:new T.MeshStandardMaterial({color:0x7a6650,roughness:.7}),work:new T.MeshBasicMaterial({color:LOOK.accent}),light:new T.MeshBasicMaterial({color:0xdfe7fb,transparent:true,opacity:.26,depthWrite:false})};
  for(const k in mats)if('envMapIntensity'in mats[k])mats[k].envMapIntensity=1;
  const gBox=new T.BoxGeometry(1,1,1),gCyl=new T.CylinderGeometry(1,1,1,28),gSph=new T.SphereGeometry(1,28,20),gCap=new T.SphereGeometry(1,16,12),gEdge=new T.EdgesGeometry(gBox);
  const eq=new T.Group();sc.add(eq);let pool=[],used=0;const Y=new T.Vector3(0,1,0);
  const get=(g,m)=>{let o=pool[used];if(!o){o=new T.Mesh(g,m);pool.push(o);eq.add(o)}o.geometry=g;o.material=m;o.visible=true;o.castShadow=m!=mats.wall&&m!=mats.light&&m!=mats.work;o.receiveShadow=o.castShadow;o.rotation.set(0,0,0);o.quaternion.identity();o.renderOrder=m==mats.wall?5:0;used++;return o};
  const matOf=c=>mats[c]||(c=='#d9b98a'?mats.pad:c=='#6d6670'||c=='#6d6670'?mats.metal:c=='#fff4d6'||c=='#9b8f83'?mats.light:c=='#e0a100'?mats.band:mats.dark);
  const tube=(a,b,r,m)=>{const A=V(a),B=V(b),L=A.distanceTo(B);if(L<.01)return;const o=get(gCyl,m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(Y,B.sub(A).normalize());o.scale.set(r,L,r)};
  const texts=[],lm=new T.LineBasicMaterial({color:0x8fa3cc,transparent:true,opacity:.2}),wl=new T.LineSegments(gEdge,lm);wl.visible=false;eq.add(wl);let edge=null;
  function gear(list){used=0;texts.length=0;edge=null;for(const e of (list||[]).flat(9)){if(!e)continue;const m=matOf(e.col);
      if(e.box){const[c,s]=e.box,o=get(gBox,m);if(m==mats.wall)edge=e;o.position.set(...c);o.scale.set(...s);o.rotation.set(0,0,0);const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),(e.yaw||0)*D2R).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-(e.pitch||0)*D2R)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),(e.roll||0)*D2R));o.quaternion.copy(q)}
      else if(e.tube){for(let i=1;i<e.tube.length;i++)tube(e.tube[i-1],e.tube[i],e.r,m);if(e.tube.length>2)for(const p of e.tube.slice(1,-1)){const o=get(gCap,m);o.position.set(...p);o.scale.setScalar(e.r)}if(e.r>8)for(const p of[e.tube[0],e.tube[e.tube.length-1]]){const o=get(gSph,m);o.position.set(...p);o.scale.setScalar(e.r)}}
      else if(e.line){for(let i=1;i<e.line.length;i++)tube(e.line[i-1],e.line[i],Math.max(.35,(e.w||1)*.42),m)}
      else if(e.ball){const o=get(gSph,m);o.position.set(...e.ball);o.scale.setScalar(e.r)}
      else if(e.disc){const o=get(gCyl,m),n=V(e.n||[0,0,1]).normalize();o.position.set(...e.disc);o.quaternion.setFromUnitVectors(Y,n);o.scale.set(e.r,e.w||4,e.r)}
      else if(e.poly){const xs=e.poly.map(p=>p[0]),zs=e.poly.map(p=>p[2]),o=get(gBox,mats.light);const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);const dx=e.poly[1][0]-e.poly[0][0],dz=e.poly[1][2]-e.poly[0][2];o.position.set((x0+x1)/2,.3,(z0+z1)/2);if(Math.abs((x1-x0)*(z1-z0))>2500){const a=V(e.poly[1]),b=V(e.poly[2]);o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),b.clone().sub(a).normalize());o.scale.set(a.distanceTo(b),.2,3)}else o.scale.set(x1-x0,.2,z1-z0)}
      else if(e.text)texts.push(e)}
    for(let i=used;i<pool.length;i++)pool[i].visible=false;wl.visible=false;if(edge){wl.position.set(...edge.box[0]);{const q=edge.box[1].slice(),i=q.indexOf(Math.min(...q));q[i]=.01;wl.scale.set(...q)}}}
  /* the light behind the kick */
  const TN=120,tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(new Float32Array(TN*6),3));tg.setAttribute('a',new T.BufferAttribute(new Float32Array(TN*4),2));{const ix=[];for(let i=0;i<TN-1;i++){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}tg.setIndex(ix)}
  const tm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(LOOK.accent)},k:{value:1}},vertexShader:'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;uniform float k;void main(){float e=1.-abs(v.y);float core=smoothstep(.72,1.,e);float al=pow(v.x,1.7);vec3 x=c*(pow(e,2.2)*.55)+mix(c,vec3(1.),.75)*core*1.5;gl_FragColor=vec4(x*al*k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const tr=new T.Mesh(tg,tm);tr.frustumCulled=false;tr.visible=false;sc.add(tr);
  const cam=new T.PerspectiveCamera(17,1,60,4000);const view={D:new T.Vector3(0,0,1),R:new T.Vector3(1,0,0)};let W=1,H=1;
  function trail(pts,k=1){if(!pts||pts.length<3){tr.visible=false;return}tm.uniforms.k.value=k;let v=pts.map(V);for(let k=0;k<2;k++)v=v.map((p,i)=>i&&i<v.length-1?p.clone().multiplyScalar(2).add(v[i-1]).add(v[i+1]).multiplyScalar(.25):p);const c=new T.CatmullRomCurve3(v,false,'centripetal'),P=tg.attributes.position.array,A=tg.attributes.a.array,ps=c.getPoints(TN-1);
    for(let i=0;i<TN;i++){const p=ps[i],q=ps[Math.min(TN-1,i+1)],o=ps[Math.max(0,i-1)],t=q.clone().sub(o),s=t.cross(cam.position.clone().sub(p));if(s.lengthSq()<1e-6)s.set(0,1,0);s.normalize().multiplyScalar(5.5*Math.pow(i/(TN-1),.7)+.4);const u=i/(TN-1);P.set([p.x+s.x,p.y+s.y,p.z+s.z,p.x-s.x,p.y-s.y,p.z-s.z],i*6);A.set([u,1,u,-1],i*4)}
    tg.attributes.position.needsUpdate=tg.attributes.a.needsUpdate=true;tr.visible=true}
  const st={r,sc,cam,man,body,I,lights:{key,rimL,rimR,fill,hemi},U,back,floor:fm,texts,
    size(w,h,dpr=1){W=w;H=h;r.setPixelRatio(dpr);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();back.material.uniforms.a.value=w/h},
    /* frame a list of points inside a box of the screen: in = {l,t,r,b} as fractions kept free */
    frame(az,el,pts,ins={l:.06,t:.1,r:.06,b:.1},o={}){const a=az*D2R,e=el*D2R,D=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)),R=new T.Vector3(Math.cos(a),0,-Math.sin(a)),Up=new T.Vector3().crossVectors(D,R);view.D=D;view.R=R;
      const tv=Math.tan(cam.fov*D2R/2),th=tv*W/H;let c=new T.Vector3(),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[p,q]of pts){const v=V(p),x=v.dot(R),y=v.dot(Up);x0=Math.min(x0,x-q);x1=Math.max(x1,x+q);y0=Math.min(y0,y-q);y1=Math.max(y1,y+q)}
      const fw=1-ins.l-ins.r,fh=1-ins.t-ins.b;let dist=Math.max((x1-x0)/(2*th*fw),(y1-y0)/(2*tv*fh),o.min||430),cx=(x0+x1)/2,cy=(y0+y1)/2;
      for(let k=0;k<4;k++){/* perspective: check and correct */const C=R.clone().multiplyScalar(cx).addScaledVector(Up,cy).addScaledVector(D,dist);let a0=9,a1=-9,b0=9,b1=-9;for(const[p,q]of pts){const v=V(p).sub(C),z=-v.dot(D),x=v.dot(R),y=v.dot(Up);a0=Math.min(a0,(x-q)/z/th);a1=Math.max(a1,(x+q)/z/th);b0=Math.min(b0,(y-q)/z/tv);b1=Math.max(b1,(y+q)/z/tv)}
        const s=Math.max((a1-a0)/2/fw,(b1-b0)/2/fh);cx+=(a0+a1)/2*th*dist-(ins.r-ins.l)*0;cy+=(b0+b1)/2*tv*dist;dist=Math.max(dist*s,o.min||0)}
      cx-=(ins.l-ins.r)*th*dist;cy-=(ins.b-ins.t)*tv*dist;
      cam.position.copy(R).multiplyScalar(cx).addScaledVector(Up,cy).addScaledVector(D,dist);cam.lookAt(cam.position.clone().sub(D));cam.near=Math.max(10,dist-600);cam.far=dist+2600;cam.updateProjectionMatrix();cam.updateMatrixWorld();sc.fog.near=dist+250;sc.fog.far=dist+1250;st.dist=dist;
      const mid=new T.Vector3((Math.min(...pts.map(p=>p[0][0]))+Math.max(...pts.map(p=>p[0][0])))/2,0,(Math.min(...pts.map(p=>p[0][2]))+Math.max(...pts.map(p=>p[0][2])))/2);st.aim(mid,o)},
    aim(c,o={}){const D=view.D,R=view.R,f=new T.Vector3(D.x,0,D.z).normalize(),L=(l,x,y,z)=>{l.position.copy(c).addScaledVector(R,x).addScaledVector(f,z);l.position.y=y;l.target.position.set(c.x,85,c.z);l.target.updateMatrixWorld();l.updateMatrixWorld()};
      const k=o.key||[-190,430,250];L(key,...k);key.target.position.set(c.x,70,c.z);L(rimL,-260,190,-260);L(rimR,300,230,-210);L(fill,240,90,300);fU.ctr.value.copy(c);
      const p=new T.Vector3(c.x,95,c.z).project(cam);back.material.uniforms.p.value.set(p.x*.5+.5,p.y*.5+.5)},
    bad(on){U.uGrey.value=on?.85:0;back.material.uniforms.red.value=on?.38:0;rimL.color.set(on?0xff5a5a:0xa9c6ff);fU.tint.value.set(on?0xc0aab0:0xa9b6d6)},
    glow(list,amt){const key_=(list||[]).join();if(key_!=st._g){st._g=key_;for(const part of['body','trousers','top']){const G=d.geo[part];if(!G)continue;const g=G.attributes.glow,a=g.array;a.fill(0);for(const n of list||[]){const s=/[RL]$/.test(n)?n.slice(-1):'',b=s?n.slice(0,-1):n;if(!M[b])continue;for(const q of s?[s]:['R','L']){const id=part+b+q,mk=masks[id]||(masks[id]=maskOf(G,M[b],q=='R'?1:-1,part!='body'));for(let i=0;i<a.length;i++)if(mk[i]>a[i])a[i]=mk[i]}}g.needsUpdate=true}}U.uGlow.value=amt},
    wear(def){for(const m of man.children)if(m.name=='blind')m.visible=!!def.blind;else if(m.name=='shoes')m.visible=!!def.shoes},
    pose(J){body.pose(J);if(tails)tails.visible=J.p[1]<114;/* in the air they are tucked away *//* a raised thigh takes the front of the skirt up with it */for(const s of['R','L']){const h=Rig.norm(Rig.sub(J['K'+s],J['H'+s])),a=Math.acos(Math.max(-1,Math.min(1,-(h[0]*J.P.u[0]+h[1]*J.P.u[1]+h[2]*J.P.u[2]))))/D2R;const dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x=dt(h,J.P.f),z=dt(h,J.P.r),n=Math.hypot(x,z)||1;U.uFx.value[s=='R'?0:1].set(x/n,z/n,T.MathUtils.smoothstep(a,40,76))}man.updateMatrixWorld()},gear,trail,
    render(){U.uKey.value.copy(key.position).sub(key.target.position).normalize().transformDirection(cam.matrixWorldInverse);
      /* mirror pass; every other frame on a slow phone */
      if(st.lite&&(st._f=(st._f||0)+1)%2){r.render(sc,cam);return}
      mcam.fov=cam.fov;mcam.aspect=cam.aspect;mcam.near=cam.near;mcam.far=cam.far;mcam.updateProjectionMatrix();mcam.position.set(cam.position.x,-cam.position.y,cam.position.z);mcam.up.set(0,-1,0);const t=cam.position.clone().sub(view.D);mcam.lookAt(t.x,-t.y,t.z);mcam.updateMatrixWorld();
      mm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
      floor.visible=back.visible=false;const au=r.shadowMap.autoUpdate,tmp=r.toneMapping;r.toneMapping=T.NoToneMapping;r.setRenderTarget(RT);r.setClearColor(0);r.clear();r.render(sc,mcam);r.setRenderTarget(null);r.setClearColor(LOOK.bg);r.toneMapping=tmp;r.shadowMap.autoUpdate=false;floor.visible=back.visible=true;fU.tM.value=RT.texture;fU.mM.value=mm;
      r.render(sc,cam);r.shadowMap.autoUpdate=au},
    project(p){const v=V(p).project(cam);return[(v.x*.5+.5)*W,(-v.y*.5+.5)*H]}};
  return st}
/* every point the body reaches over the loop, with a radius, for framing */
export function reachOf(c,def){const pts=[],n=Math.max(12,c.seg.length*3);for(let i=0;i<n;i++){const J=Rig.at(c,c.T*i/n);for(const[k,r]of[['Hd',13],['p',15],['T',16],['KR',8],['KL',8],['AR',7],['AL',7],['OR',4],['OL',4],['ER',6],['EL',6],['FR',6],['FL',6]])pts.push([J[k],r])}
  if(def.focus){const J=Rig.at(c,0);return[[J[def.focus[0]],def.focus[1]]]}return pts}
