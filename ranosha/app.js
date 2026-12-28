{
const {get,ids,put,ls}=Store,$=i=>document.getElementById(i),main=$('main');
const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const DAY=['الحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'],MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const DEF={start:'2026-12-29',exams:[],examWake:'08:00',goal:'10:00',workFrom:'',work:{},amWake:'07:30',name:'رنوشة'};
const LEN={full:[10,35],short:[5,15],mini:[0,10]};
/* ---------- الوقت ---------- */
const p2=n=>String(n).padStart(2,'0'),now=()=>Date.now();
const kOf=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),dOf=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const plus=(k,n)=>{const d=dOf(k);d.setDate(d.getDate()+n);return kOf(d)},today=()=>kOf(new Date(now()-5*36e5));
const mOf=(ts,k)=>Math.round((ts-dOf(k))/6e4),hm=s=>{const[a,b]=String(s).split(':').map(Number);return a*60+(b||0)};
const tm=m=>{m=((Math.round(m)%1440)+1440)%1440;const h=Math.floor(m/60);return (h%12||12)+':'+p2(m%60)+(h<12?' ص':' م')};
const n3=(n,a,b,c,d)=>n===1?a:n===2?b:n<11?n+' '+c:n+' '+d;
const dur=n=>{n=Math.max(0,Math.round(n));const h=Math.floor(n/60),m=n%60,ms=m?n3(m,'دقيقة','دقيقتين','دقايق','دقيقة'):'';if(!h)return ms||'أقل من دقيقة';const hs=n3(h,'ساعة','ساعتين','ساعات','ساعة');return m?hs+' و'+(m===30?'نص':ms):hs};
const cup=n=>n3(n,'كوباية واحدة','كوبايتين','كوبايات','كوباية'),dn=k=>{const d=dOf(k);return DAY[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()]};
const OK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.600 4.600L19 7.500"/></svg>',BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const im=(n,c='')=>`<img src="i/${n}.webp" alt="" class="${c}" width="72" height="72">`;
/* ---------- الحسابات ---------- */
const cfg=()=>{const s=get('app','settings');return{...DEF,...s}},nick=()=>e(cfg().name);
const kind=k=>{const c=cfg();if(k<c.start)return'pre';if(c.exams.includes(k))return'exam';if(c.exams.includes(plus(k,1)))return'eve';if(c.workFrom&&k>=c.workFrom)return c.work[dOf(k).getDay()]||'free';return'free'};
const sid=i=>'s'+(i+1),ses=i=>get('sessions',sid(i)),opi=i=>get('review',sid(i)),same=(a,b)=>(a??null)===(b??null);
/* new لسه، wait بتتراجع، fix رجعت بتاسكات، ok اتقبلت */
const st=i=>{const X=ses(i),R=opi(i);return R.at&&same(X.sub,R.for)?(R.ok?'ok':'fix'):X.sub?'wait':X.doneAt?'ok':'new'},done=i=>st(i)==='ok'||!!ses(i).doneAt,cur=()=>S.findIndex((_,i)=>!done(i)),cnt=()=>S.filter((_,i)=>done(i)).length;
function target(k){const c=cfg(),goal=hm(c.goal);let T=930;
 for(let d=c.start,g=0;d<k&&g<400;d=plus(d,1),g++){const w=get('days',d).woke;if(!w)continue;const m=mOf(w,d);
  if(kind(d)==='exam'){if(m<T)T=Math.max(goal,Math.round((T+m)/30)*15);continue}
  if(m<=T+20)T=Math.max(goal,Math.min(T,m+30)-30);else if(m>T+90)T=Math.max(goal,m-30);T=Math.round(T/15)*15}
 if(kind(k)==='exam')return hm(c.examWake);
 if(c.workFrom&&k>=c.workFrom){if(kind(k)==='am')return hm(c.amWake);if(Object.values(c.work).includes('am'))T=Math.min(T,hm(c.amWake)+120)}
 return T}
const bed=k=>target(plus(k,1))+960,cut=k=>bed(k)-480,works=k=>['free','am','pm'].includes(kind(k));
const prevDay=(k,f)=>{for(let i=1;i<15;i++){const d=plus(k,-i),x=get('days',d);if(f(x))return[x,d]}return null};
function dates(){const o={};let k=today();const D=get('days',k);if(D.sess||D.rest)k=plus(k,1);if(k<cfg().start)k=cfg().start;S.forEach((_,i)=>{if(done(i))return;let g=0;while(!works(k)&&g++<60)k=plus(k,1);o[i]=k;k=plus(k,1)});return o}
/* ---------- التسليم: القعدة بتخلص بالمطلوب، مش بالوقت ---------- */
const NTH=['الأولى','التانية','التالتة','الرابعة','الخامسة','السادسة','السابعة','التامنة','التاسعة','العاشرة','الحداشر','الاتناشر'];
const words=t=>String(t||'').split(/[\s،,.؛:|\/–-]+/).filter(x=>/[\u0621-\u064Aa-z]/i.test(x)).length;
const val=(i,f)=>drafts[(f==='w'?'w':'')+sid(i)]??get('sessions',sid(i))[f]??'',rev=i=>st(i)==='fix'?opi(i):null;
const need=s=>[s.w&&s.w[0],s.pic&&s.pl,...s.a,s.q].filter(Boolean);
const picL=i=>{const r=rev(i);return e(r?.p||'')||S[i].pl+(r?.pic?' الجديدة':'')};
const fresh=i=>{const r=rev(i),L=ses(i).imgs||[];return r?.pic?L.filter(x=>!(r.had||[]).includes(x)).length:L.length};
const tks=i=>{const r=rev(i),t=ses(i).tk;return r&&t?.at===r.at?t.v:{}};
function miss(i){const s=S[i],r=rev(i),X=ses(i),L=[];
 if(s.w){const n=words(val(i,'w'));if(n<s.w[2])L.push(s.w[0]+(n?`، فاضل ${n3(s.w[2]-n,'كلمة','كلمتين','كلمات','كلمة')}`:''))}
 if(s.pic){const n=fresh(i),p=r?.pic?1:s.p||1;if(n<p)L.push(picL(i)+(n>0?`، فاضل ${n3(p-n,'صورة','صورتين','صور','صورة')}`:''))}
 (r?r.todo.map(e):s.a).forEach((t,j)=>(r?tks(i):X.a||{})[j]||L.push(t));if(words(val(i,'text'))<s.m)L.push(s.q);return L}
const owed=()=>S.findIndex((_,i)=>st(i)==='fix'),wtg=()=>S.findIndex((_,i)=>st(i)==='wait'),blk=i=>S.findIndex((_,j)=>j<i&&st(j)!=='ok'),stT=i=>({ok:S[i].ok,wait:'الخبير بيراجعها',fix:opi(i).again?'جولة تانية':'فاضل حاجة صغيرة',new:S[i].go})[st(i)];
const mano=L=>`<p class="mano">${L[0]} <span>(${L[1]})</span></p>`,pick=(L,i)=>L[i%L.length],lst=L=>`<ul class="pk">${L.map(x=>`<li>${x}</li>`).join('')}</ul>`;
/* ---------- المشهد ---------- */
const night=()=>{const h=new Date().getHours();return h>=18||h<5},src=n=>`c/${n}${night()?'n':'d'}.webp`;
const PO=[[0.77619, 0.55967], [0.85387, 0.55494], [0.85276, 0.64144], [0.77565, 0.64674]];
const logo=()=>{for(let i=S.length-1;i>=0;i--){const x=S[i].logo&&get('sessions',sid(i)).imgs;if(x?.length)return x[0]}return null};
const deco=()=>`<div class="dc" aria-hidden="true">${Array.from({length:night()?22:11},(_,j)=>`<i style="left:${(j*47+j*j*7+13)%100}%;top:${night()?(j*j*13+j*23+5)%60:-4}%;animation-delay:-${(j*1.7)%13}s"></i>`).join('')}</div>`;
function cafe(n,old=-1,bare=0){const L=logo();return `<div class="cafe" data-n="${n}">${old>=0?`<img class="sc old" src="${src(old)}" alt="">`:''}<img class="sc" src="${src(n)}" alt="كافيه رنوشة، ${cnt()} من 12 حاجة اتبنوا">${n>=8&&!bare?`<div class="poster">${L?`<img data-pic="${e(L)}" alt="لوجو رنوشة">`:'<b>لوجوك<br>هنا</b>'}</div>`:''}</div>`}
const sky=(h,n,o='')=>`<div class="sky ${night()?'night':''}">${deco()}<div class="hd">${o}<h1>${h}</h1></div>${cafe(n)}</div>`;
function fit(){for(const c of main.querySelectorAll('.cafe')){const p=c.querySelector('.poster');if(!p)continue;const W=c.clientWidth,H=c.clientHeight,q=PO.map(([x,y])=>[x*W,y*H]),[a,b,d,f]=q,w=100,h=102;
 const sx=a[0]-b[0]+d[0]-f[0],sy=a[1]-b[1]+d[1]-f[1],dx1=b[0]-d[0],dx2=f[0]-d[0],dy1=b[1]-d[1],dy2=f[1]-d[1],z=dx1*dy2-dx2*dy1;if(!z)continue;const g=(sx*dy2-dx2*sy)/z,k=(dx1*sy-sx*dy1)/z;
 const m=[(b[0]-a[0]+g*b[0])/w,(b[1]-a[1]+g*b[1])/w,0,g/w,(f[0]-a[0]+k*f[0])/h,(f[1]-a[1]+k*f[1])/h,0,k/h,0,0,1,0,a[0],a[1],0,1];p.style.transform=`matrix3d(${m.map(v=>+v.toFixed(7)).join()})`}}
addEventListener('resize',fit);
/* ---------- مشمش ---------- */
let meow=-1,pose='sit',bubPop=0;
const mish=(ps,t)=>{pose=ps;const lay=ps==='sleep';return `<div class="say"><button class="cat" data-a="meow" aria-label="مشمش"><img class="${lay?'lay':''}" src="c/cat-${meow>=0&&!lay?'happy':ps}.webp" alt=""></button><p class="bub ${bubPop?'pop':''}" id="bub">${meow>=0?MEOW[meow%MEOW.length]:t}</p></div>`};
const card=(h,c='')=>`<section class="card ${c}">${h}</section>`,ctaB=(a,t,x='')=>`<button class="cta" data-a="${a}" ${x}>${t}</button>`;
/* ---------- النهاردة ---------- */
let view='today',open=-1,mode='full',tipI=-1,party=null,newCup=0,ask={};
let drafts=ls.get('drafts',{}),run=ls.get('run',null),upl=false;
function homeV(){
 const k=today(),D=get('days',k),K=kind(k),t=now(),m=mOf(t,k),c=cur(),nm=nick(),T=target(k),pk=plus(k,-1),Pv=get('days',pk),late=!D.woke&&m<Math.min(660,T-120)&&Pv.woke&&!Pv.slept;
 const lastS=prevDay(k,x=>x.sess),lastW=prevDay(k,x=>x.woke),s=c>=0?S[c]:null,nx=plus(k,1),ow=owed(),wt=wtg(),di=D.sess?+D.sess.slice(1)-1:-1,ds=di<0?'':st(di);let h,a,own=0;
 if(D.slept){h='تصبحي على خير';a=mish('sleep','ششش. اليوم اتقفل، واللي ما اتعملش مستنيكي زي ما هو.')+`<h2>${kind(nx)==='exam'?'بكرة الامتحان، صحيان ':'بكرة نصحى على '}${tm(target(nx))}</h2><p class="soft">${kind(nx)==='exam'?'المنبه مظبوط، والحاجة جنب الباب؟':'ظبطي المنبه دلوقتي، وسيبي الموبايل بعيد عن السرير.'}</p><button class="tx" data-a="unsleep">لسه صاحية</button>`}
 else if(late){h='لسه صاحية؟';a=mish('yawn','أنا عيني بتقفل. يلا سجّلي النوم وارتاحي.')+ctaB('sleepPrev','هنام دلوقتي')+'<button class="tx" data-a="woke">لا، أنا صحيت خلاص</button>'}
 else if(K==='pre'&&!D.woke){h=`أهلًا يا ${nm}`;a=mish('happy',cnt()?'بدأتي من قبل الميعاد! الكافيه ابتدى يبان.':'أنا مشمش، مدير الكافيه. الكراتين وصلت، وبكرة هنبدأ نبني.')+`<h2>هدف بكرة ${tm(target(nx))}</h2><p class="soft">ظبطي المنبه، وأول ما تصحي افتحي هنا.</p>`+(cnt()?'':ctaB('show','بصي على أول قعدة','data-i="0"'))}
 else if(!D.woke){h=`صباح الفل يا ${nm}`;a=mish(K==='exam'?'study':'yawn',K==='exam'?'النهاردة امتحان. سجّلي صحيانك وانزلي، والكافيه عندي.':lastS&&lastS[1]===pk&&s&&st(+lastS[0].sess.slice(1)-1)==='ok'?`امبارح ${S[+lastS[0].sess.slice(1)-1].ok}. النهاردة ${s.go}.`:'أنا لسه صاحي حالًا أنا كمان.')+`<h2>${K==='exam'?'ربنا معاكي':'هدف النهاردة '+tm(T)}</h2><p class="soft">${K==='exam'?'مفيش ديزاين النهاردة.':'لو عدّى، مش مشكلة. اليوم بيبدأ لما تبدئي.'}</p>`+ctaB('woke','أنا صحيت')}
 else if(!D.up){const w=mOf(D.woke,k),df=T-w,pu=prevDay(k,x=>x.up&&x.woke);h='براحتك، فوقي';
  a=mish('yawn',df>0?`صحيتي قبل هدفك بـ ${dur(df)}!`:df>=-20?'في ميعادك بالظبط. برافو.':lastW&&w<mOf(lastW[0].woke,lastW[1])?`أبدر من آخر مرة بـ ${dur(mOf(lastW[0].woke,lastW[1])-w)}.`:'يومك بدأ دلوقتي، وده اللي يهم.')+
  `<h2>صاحية بقالك <span data-since="${+D.woke}">${dur((t-D.woke)/6e4)}</span></h2><p class="soft">${pu?'آخر مرة فوقتي في '+dur((pu[0].up-pu[0].woke)/6e4)+'.':'4 حاجات صغيرين يفوّقوكي أسرع.'}</p><div class="ck">${WARM.map(([i,x])=>`<button data-a="tick" data-v="${i}" aria-pressed="${!!D.ticks?.[i]}"><span class="dot">${OK}</span><span>${x}</span></button>`).join('')}</div>`+ctaB('up','خلاص، فوقت')}
 else if(ds==='wait'){h='وصلت للخبير';a=mish('happy','عملتي اللي عليكي. رأيه هيظهرلك هنا لوحده.')+mano(pick(SENT,di))+'<h2>كفاية النهاردة</h2><p class="soft">بقية اليوم بتاعك، من غير تأنيب ضمير.</p>'+closeB(k,D)}
 else if(ds==='ok'){const i=di;h=S[i].ok;a=mish(c<0?'party':'happy',S[i].yay)+`<h2>${c<0?'خلصتي كل القعدات':'كفاية النهاردة'}</h2><p class="soft">${c<0?'المحطة الجاية: براندنج ليكي ككوتش.':'بقية اليوم بتاعك، من غير تأنيب ضمير.'}</p>`+closeB(k,D)}
 else if(K==='exam'){h=`بالتوفيق يا ${nm}`;a=mish('study','ركزي في الامتحان بس. الكافيه مش هيطير.')+'<h2>مفيش ديزاين النهاردة</h2><p class="soft">بعده ارتاحي. لو هتنامي، غفوة نص ساعة بالكتير، والليلة هتنامي بدري من غير مجهود.</p>'+closeB(k,D)}
 else if(K==='eve'){h='النهاردة مذاكرة وبس';a=mish('study','بكرة امتحان. أنا هذاكر معاكي، وهنام على الكتاب.')+'<h2>ذاكري على مرتين</h2><p class="soft">بينهم راحة حقيقية، ونامي بدري على قد ما تقدري.</p>'+closeB(k,D)}
 else if(K==='off'){h='النهاردة إجازة';a=mish('coffee','الإجازة دي جزء من البلان. اسأليني أنا.')+'<h2>راحة بجد</h2><p class="soft">بصي بس على اللي خلصتيه الأسبوع ده وانبسطي بيه.</p>'+closeB(k,D)}
 else if(D.rest){h=`ارتاحي يا ${nm}`;a=mish('sleep','القعدة مستنياكي زي ما هي. مفيش حاجة ضاعت.')+'<button class="tx" data-a="unrest">غيرت رأيي، يلا نشتغل</button>'+closeB(k,D)}
 else if(ow>=0){own=1;h=stT(ow);a=mish('work',e(rev(ow).good?.[0])||'نكملها، ونرجع للجديد.')+`<h2>${S[ow].t}</h2><p class="soft">دي تاسكاتك في القعدة ${NTH[ow]}:</p>${lst(miss(ow))}`+mano(pick(AGAIN,opi(ow).round||0))+ctaB('owe','كمّلي الناقص')+'<div class="row"><button class="gh" data-a="rest">مش يومي النهاردة</button></div>'}
 else if(wt>=0){h='الخبير بيراجع';a=mish('study','بيبص على كل تفصيلة. أنا قاعد مستني معاكي.')+`<h2>${S[wt].t}</h2><p class="soft">أول ما يخلص، رأيه هيظهرلك هنا، والقعدة اللي بعدها تفتح.</p>`+closeB(k,D)}
 else if(!s){h='الكافيه فتح';a=mish('party','خلصتيها للآخر. أنا مدير كافيه بجد دلوقتي.')+'<h2>المحطة الجاية</h2><p class="soft">براندنج ليكي ككوتش، وعلى مهلك.</p>'+closeB(k,D)}
 else{const ln=K==='am'?'short':'full',mm=LEN[ln][0]+LEN[ln][1],mi=D.mini;h=`يلا ${s.go}`;
  a=mish('work',mi?'10 دقايق اتحسبت. جيتي وعملتي، ودي أصعب حاجة.':D.woke&&(D.up-D.woke)/6e4<60?`فوقتي في ${dur((D.up-D.woke)/6e4)} بس! ${s.why}`:s.why)+`<h2>${s.t}</h2><p class="soft">حوالي ${n3(mm,'','','دقايق','دقيقة')}. ولو خلصتي المطلوب أبدر، تبقي خلصتي.</p>`+ctaB('go',run?.sid===sid(c)?'كمّلي القعدة':'يلا نبدأ',`data-i="${c}" data-m="${ln}"`)+`<div class="row">${mi?'':`<button class="gh" data-a="go" data-i="${c}" data-m="mini">10 دقايق بس</button>`}<button class="gh" data-a="rest">مش يومي النهاردة</button></div>`}
 return sky(h,cnt(),`<span class="day">${dn(k)}</span>`)+`<div class="w top">${card(a)}${ow>=0&&!own&&nag(k)?owC(ow):''}${hint()}${coffee(k,D,m)}${plan(k,D,m)}${jar()}</div>`}
const nag=k=>{const D=get('days',k);return !D.slept&&!D.rest&&!['exam','eve','off'].includes(kind(k))};
const owC=i=>card(`<div class="hh">${im('design')}<div><h2>${stT(i)}</h2><p class="soft sm">في القعدة ${NTH[i]}: ${S[i].t}</p></div></div>${ctaB('owe','كمّلي الناقص')}`);
function closeB(k,D){const m=mOf(now(),k),b=bed(k);return (m>b-300||D.sess?`<div class="f"><label for="best">أحلى حاجة عملتيها النهاردة؟</label><input id="best" data-d="best${k}" maxlength="140" value="${e(drafts['best'+k]??D.best??'')}" placeholder="حتى لو صغيرة"></div>`:'')+(m>b-420||m>1200?ctaB('sleep','هنام دلوقتي'):'')}
function hint(){if(!/iPhone|iPad/.test(navigator.userAgent)||navigator.standalone||ls.get('hint',0))return'';return card(`<div class="hh">${im('heart')}<div><h3>خليني أبلكيشن على موبايلك</h3><p class="sm soft">من Safari: دوسي Share، وبعدها Add to Home Screen. وادخلي بالكود تاني مرة واحدة.</p></div></div><button class="tx" data-a="nohint">تمام</button>`)}
function coffee(k,D,m){const c=D.cof||[],n=c.length,x=cut(k),after=m>x;
 const s=!n?`آخر ميعاد ليها ${tm(x)}، عشان النوم ييجي بسهولة.`:after?'ميعادها عدّى. لو تسيبيها لبكرة، النوم هيبقى أسهل.':n<3?`لسه قدامك لحد ${tm(x)}.`:n<5?'كفاية كده لو تقدري. الجاية مية.':'النهاردة كتير. خليها مية لحد بكرة.';
 return card(`<div class="hh">${im(n>=3||after?'nocup':'cup')}<div><h2>${n?cup(n):'القهوة'}</h2></div><button class="add" data-a="cof">شربت</button></div><p class="soft" style="margin-top:4px">${s}</p>${n?`<ul class="cups">${c.map((t,i)=>`<li class="${i===n-1&&newCup?'new':''}">${im('cup')}${tm(mOf(t,k))}</li>`).join('')}</ul><button class="tx" data-a="uncof">شيلي آخر واحدة</button>`:''}`)}
function plan(k,D,m){
 const K=kind(k),w=D.woke?mOf(D.woke,k):target(k),b=bed(k),c=cur(),A=[],job=cfg().workFrom&&k>=cfg().workFrom,add=(id,i,t,l,s,ts,h)=>A.push({id,i,t,l,s,ts,h});
 add('woke','alarm',w,'الصحيان','',D.woke);if(K!=='am')add('up','sun',D.up?mOf(D.up,k):w+30,'الفوقان','',D.up);add('eat','food',w+(K==='am'?20:45),'فطار');
 const sess=(t,s,h)=>{const i=D.sess?+D.sess.slice(1)-1:c;if(i>=0)add('sess','design',D.sessAt?mOf(D.sessAt,k):t,'قعدة الديزاين',D.sess?stT(i):s,0,D.sess?'':h)};
 if(K==='eve'){add('st1','book',w+90,'مذاكرة أولى');add('br','cup',w+210,'راحة وأكل');add('st2','book',w+300,'مذاكرة تانية');add('bag','bag',b-90,'جهزي حاجة الامتحان')}
 else if(K==='exam'){add('ex','exam',w+90,'الامتحان','ربنا يوفقك',0,'في ميعاده');add('nap','wake',w+360,'راحة','غفوة نص ساعة بالكتير',0,'بعده');add('fun','heart',w+480,'أي حاجة بتحبيها','',0,'بقية اليوم')}
 else if(K==='am'){add('job','bag',w+75,'الشغل','6 ساعات',0,'الصبح');add('nap','food',w+480,'راحة وغدا','',0,'بعد الشغل');sess(w+570,'20 دقيقة خفيفة','بعد الراحة')}
 else if(K==='pm'){sess(w+75,'45 دقيقة');add('job','bag',Math.max(w+240,960),'الشغل','6 ساعات',0,'بليل')}
 else if(K==='off'){add('fun','heart',w+120,'وقتك إنتي')}
 else{if(K!=='pre')sess(w+75,'45 دقيقة');if(job)add('job','bag',w+165,'الشغل','حددي الشيفت من «سجلّي»',0,'حسب الشيفت');else{add('st1','book',w+165,'مذاكرة أو اللي وراكي');add('gym','gym',w+300,'الجيم')}}
 add('cut','nocup',cut(k),'آخر ميعاد للقهوة');add('end','broom',b-60,'قفلة اليوم','موبايل بعيد ونور واطي');add('slept','moon',D.slept?mOf(D.slept,k):b,'النوم','',D.slept);A.sort((p,q)=>p.t-q.t);
 const isD=y=>['woke','up','slept'].includes(y.id)?!!y.ts:y.id==='sess'?!!D.sess:!!D.ticks?.[y.id],nx=D.woke?A.find(y=>!isD(y)&&y.id!=='cut'&&y.t>=m-75):null;
 return card(`<h2>يومك</h2><p class="soft">${D.woke?'المواعيد اتظبطت على ساعة ما صحيتي.':'المواعيد هتتظبط لوحدها أول ما تصحي.'}</p><ul class="tl">${A.map(y=>{const o=isD(y),lk=['woke','up','slept'].includes(y.id)?'edit':y.id==='sess'?'show':'tick';return `<li class="${y===nx?'now':''} ${o?'ok':''}"><span class="ic">${im(y.i)}</span><div><b>${y.l}</b>${y.s?`<span class="s">${y.s}</span>`:''}</div>${y.ts?`<button class="t" data-a="edit" data-v="${y.id}">${tm(y.t)}</button>`:`<span class="t">${y.h||tm(y.t)}</span>`}<button class="dot" data-a="${lk}" data-v="${y.id}" aria-pressed="${o}" aria-label="${y.l}">${OK}</button></li>`}).join('')}</ul>`)}
function jar(){const L=ids('ideas').map(i=>[i,get('ideas',i)]).filter(x=>x[1].text&&!x[1].gone).sort((a,b)=>b[1].at-a[1].at);
 return card(`<div class="hh">${im('jar')}<div><h2>برطمان الأفكار</h2><p class="soft sm">جتلك فكرة جديدة؟ حطيها هنا وكمّلي اللي في إيدك.</p></div></div><div class="inl"><input id="idea" data-d="idea" value="${e(drafts.idea??'')}" maxlength="200" placeholder="عايزة أجرب …" aria-label="فكرة جديدة"><button class="add" data-a="idea">حطيها</button></div><ul class="ideas">${L.map(([i,x])=>`<li><span>${e(x.text)}</span><button class="tx" data-a="unidea" data-v="${e(i)}">شيليها</button></li>`).join('')}</ul>`)}
/* ---------- الكافيه ---------- */
const bar=()=>`<div class="prog" role="img" aria-label="${cnt()} من 12">${S.map((_,i)=>`<i class="${done(i)?'on':''}"></i>`).join('')}</div>`;
function cafeV(){const o=dates(),c=cur(),n=cnt(),H=Store.role()==='her';
 return sky(n===12?'الكافيه فتح':n?`باقي ${n3(12-n,'قعدة واحدة','قعدتين','قعدات','قعدة')}`:'كافيه رنوشة',n)+`<div class="w top">${card(`<h2>${n} من 12</h2><p class="soft">كل قعدة بتبني حتة. ويوم ما اللوجو يخلص، الكافيه يفتح.</p>${bar()}`)}<ul class="stp">${S.map((s,i)=>`<li class="${done(i)?'ok':i===c?'cur':'no'}"><button data-a="show" data-i="${i}"><span class="th"><img loading="lazy" src="c/${i+1}d.webp" alt=""></span><span><b>${s.t}</b><span class="soft sm">${stT(i)}، ${st(i)!=='new'&&ses(i).key?dn(ses(i).key):o[i]===today()?'النهاردة':dn(o[i])}</span></span></button></li>`).join('')}</ul>${H?card(`<div class="hh">${im('gym')}<div><h3>بعد الافتتاح</h3><p class="soft">براندنج ليكي إنتي ككوتش. هيبدأ لما ده يخلص، مش قبله.</p></div></div><p class="soft sm" style="margin-top:10px">لو يوم فات، المواعيد بتتزحزح لوحدها. مفيش حاجة اسمها متأخرة هنا.</p>`):''}</div>`}
/* ---------- القعدة ---------- */
const picV=(L,x)=>L?.length?`<div class="pics">${L.map(p=>`<span><button class="z" data-a="zoom" data-v="${e(p)}" aria-label="كبّري الصورة"><img data-pic="${e(p)}" alt="صورة من الشغل"></button>${x?`<button class="x" data-a="unpic" data-v="${e(p)}" aria-label="شيلي الصورة"><i>×</i></button>`:''}</span>`).join('')}</div>`:'';
const peek=(s,i)=>{const L=a=>`<ul class="pk">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;return card(`<h2>اتعلمي <span>10 دقايق</span></h2>${L(s.l)}`)+card(`<h2>طبّقي <span>35 دقيقة</span></h2>${L(s.d)}`)+(s.ask?card(`<h2>العميلة</h2><p class="soft sm">الكافيه بتاعها اسمه «ضحى»، واللوجو بالاسم ده. هي بتدوس على السؤال فيظهرلها الرد.</p><div class="ask">${ASK.map(([q,a])=>`<b>${q}</b><p>${a}</p>`).join('')}</div>`):'')+card(`<h2>بتسلّم إيه</h2><p class="soft sm">القعدة ما بتتقفلش غير لما دول يخلصوا.</p>${L(need(s))}`)+card(`<h2>لو يومها تقيل <span>10 دقايق</span></h2><p>${s.mini}</p>`)+card(`<h2>لما تخلص</h2><p class="quote">${s.yay}</p>`)};
const sec=(h,L,c)=>L?.length?`<div class="op ${c}"><h3>${h}</h3><ul>${L.map(x=>`<li>${e(x)}</li>`).join('')}</ul></div>`:'';
const opC=i=>{const R=opi(i);return R.at?card(`<div class="hh">${im('design')}<div><h2>رأي الخبير</h2><p class="soft sm">${R.ok?'اتقبلت':R.again?'محتاجة جولة تانية':'رجعت بتاسكات'}</p></div></div>${sec('الحلو',R.good,'g')}${sec('اللي يتظبط، وليه',R.fix,'f')}${sec('عشان تكبري',R.tip?[R.tip]:[],'t')}<p class="soft sm" style="margin-top:12px">المراجعة بيعملها Claude.</p>`):''};
function sesV(i){const s=S[i],id=sid(i),X=ses(i),T=st(i),L=LEN[mode],H=Store.role()==='her';
 const top=(p,q)=>`<div class="sky ${night()?'night':''}">${deco()}<div class="bar2"><button class="bk" data-a="back" aria-label="رجوع">${BACK}</button><span>قعدة ${i+1} من 12</span></div><div class="hd"><div><h1>${s.t}</h1><p>${q}</p></div><img src="c/cat-${p}.webp" alt=""></div></div>`;
 if(!H&&T==='new')return `<div class="ses" style="padding-bottom:40px">${top('work',s.why)}<div class="w top"><p class="soft sm" style="text-align:center;font-weight:700;margin-top:22px">فرجة بس. ده اللي هي هتشوفه.</p>${peek(s,i)}</div></div>`;
 const rv=rev(i),sub=()=>card(`<h2>تسليم القعدة</h2>${s.w?`<div class="f"><label for="wds">${s.w[0]} <span class="soft" id="wc">${words(val(i,'w'))} من ${s.w[2]}</span></label><textarea id="wds" data-d="w${id}" data-n="${s.w[2]}" maxlength="1500" placeholder="${s.w[1]}">${e(val(i,'w'))}</textarea></div>`:''}${s.pic?`<label class="up">${upl?'بيترفع…':fresh(i)?'صورة كمان':'ارفعي '+picL(i)}<input type="file" id="pic" accept="image/*" multiple ${upl?'disabled':''}></label>`:''}${picV(X.imgs,1)}${rv?'':`<p class="soft sm" style="margin-top:14px;font-weight:700">علّمي على اللي خلص:</p><div class="ck">${s.a.map((t,j)=>`<button data-a="chk" data-v="${j}" aria-pressed="${!!X.a?.[j]}"><span class="dot">${OK}</span><span>${t}</span></button>`).join('')}</div>`}<div class="f"><label for="out">${s.q}</label><textarea id="out" data-d="${id}" maxlength="3000" placeholder="${s.ph}">${e(val(i,'text'))}</textarea></div>${i<11?'<p class="soft sm" style="margin-top:12px">من غير AI. الجزء ده بتاع إيدك إنتي.</p>':''}`); const mine=`${X.text?`<p class="quote">${e(X.text)}</p>`:''}${X.w?`<h3 style="margin-top:14px">${s.w?.[0]||''}</h3><p class="quote">${e(X.w)}</p>`:''}${picV(X.imgs)}`;
 if(H&&rv)return `<div class="ses">${top('work',rv.again?'ورقة جديدة، وإنتي أشطر من الأولى.':'قربتي. كمّلي دول وابعتيها.')}<div class="w top">${opC(i)}${card(`<h2>${rv.again?'تاسكات الجولة الجديدة':'تاسكاتك'}</h2><p class="soft sm">علّمي على كل واحدة أول ما تخلص.</p><div class="ck">${rv.todo.map((t,j)=>`<button data-a="tk" data-v="${j}" aria-pressed="${!!tks(i)[j]}"><span class="dot">${OK}</span><span>${e(t)}</span></button>`).join('')}</div>${mano(pick(AGAIN,rv.round||0))}`)}${sub()}</div></div><div class="tm"><div class="w">${ctaB('fill','ابعتيها للخبير',`data-i="${i}"`)}</div></div>`;
 if(T!=='new')return `<div class="ses" style="padding-bottom:40px">${top(T==='ok'?'happy':'study',T==='wait'?'الخبير بيبص عليها دلوقتي.':stT(i))}<div class="w top">${opC(i)}${rv?card(`<h2>التاسكات اللي عليها</h2>${lst(miss(i))}`):''}${card(`<h2>${s.q}</h2><p class="soft">${dn(X.key||today())}</p>${mine||'<p class="quote">من غير كلام المرة دي.</p>'}`)}${T==='wait'&&H?card(mano(pick(SENT,i))+`<button class="tx" style="margin-top:8px" data-a="unsub" data-i="${i}">نسيت حاجة، رجّعيها</button>`):''}${H?'':peek(s,i)}</div></div>`;
 const b=blk(i),act=run?.sid===id,tk=drafts['k'+id]||{},ul=(a,p)=>`<div class="ck">${a.map((x,j)=>`<button data-a="step" data-v="${p+j}" aria-pressed="${!!tk[p+j]}"><span class="dot">${OK}</span><span>${x}</span></button>`).join('')}</div>`;
 const body=mode==='mini'?card(`<h2>حاجة واحدة <span>10 دقايق</span></h2>${ul([s.mini],'m')}`):card(`<h2>اتعلمي <span>${L[0]} دقايق</span></h2>${ul(s.l,'l')}`)+card(`<h2>طبّقي <span>${L[1]} دقيقة</span></h2>${ul(s.d,'d')}`);
 return `<div class="ses">${top('work',s.why)}<div class="w top">${body}${s.ask?card(`<h2>العميلة</h2><p class="soft sm">الكافيه بتاعها اسمه «ضحى»، وهتعملي اللوجو بالاسم ده. دوسي على السؤال تسمعي ردها.</p><div class="ask">${ASK.map(([q,a],j)=>`<button data-a="ask" data-v="${j}">${q}</button>${ask[j]?`<p>${a}</p>`:''}`).join('')}</div>`):''}
 ${card(`<div class="hh"><img src="c/cat-${tipI<0?'sit':'happy'}.webp" alt=""><div>${tipI<0?'<button data-a="tip">اتزنقتي؟ دوسي هنا</button>':`<p>${TIPS[tipI%TIPS.length]}</p><button data-a="tip">غيرها</button>`}</div></div>`,'tip')}
 ${sub()}</div></div>
 <div class="tm"><div class="w">${b>=0?`<p class="soft" style="text-align:center;font-weight:700">${st(b)==='wait'?`الخبير بيراجع القعدة ${NTH[b]}. أول ما يقبلها، دي هتفتح.`:`نخلّص القعدة ${NTH[b]} الأول، ودي مستنياكي.`}</p>${st(b)==='wait'?ctaB('back','تمام'):ctaB('show','يلا على القعدة '+NTH[b],`data-i="${b}"`)}</div></div>`:`${act?`<div class="r"><div class="ring" id="ring"><span id="clock">0:00</span></div><div><p id="phs"></p><p class="soft sm" id="ph2"></p></div><button class="gh" style="flex:none" data-a="pause">${run.from?'وقفة':'كمّلي'}</button></div>`:`<p class="soft" style="text-align:center;font-weight:700">${mode==='mini'?'10 دقايق، ولو حبيتي تكملي كمّلي.':'حطي الورقة قدامك الأول.'}</p>`}${ctaB(act?'fin':'start',act?'ابعتيها للخبير':'شغّلي الوقت',`data-i="${i}"`)}</div></div>`}`}
/* ---------- الفرحة ---------- */
function partyV(){const i=party.i,C=['#EE4E69','#FFD58A','#FFF','#F9A3B8','#9CCB83'],H='<path d="M12 21S3 15.500 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.500-9 12-9 12z"/>',R='<rect x="5" y="3" width="13" height="18" rx="4"/>';
 return `<div class="sky party ${night()?'night':''}">${deco()}${Array.from({length:i===11?46:22},(_,j)=>`<i class="cf" style="left:${(j*37+5)%98}%;animation-delay:${(1.1+(j%11)*.17).toFixed(2)}s;--r:${200+(j*83)%600}deg"><svg viewBox="0 0 24 24" fill="${C[j%5]}">${j%3?H:R}</svg></i>`).join('')}<div class="hd"><h1>${S[i].ok}</h1><p>${S[i].yay}</p></div>${cafe(party.to,party.from)}<div class="ft">${mano(MANO[i])}${ctaB('endparty','شوفي رأي الخبير')}</div></div>`}
/* ---------- السجل ---------- */
function days14(){const k=today(),L=[];for(let i=13;i>=0;i--){const d=plus(k,-i),D=get('days',d);if(D.woke||D.cof?.length)L.push([d,D])}return L}
function chart(L){const k=today(),pc=m=>Math.min(100,Math.max(0,(m-300)/14.4));
 return `<div class="ax"><span></span><div><span>5 ص</span><span>11 ص</span><span>5 م</span><span>11 م</span><span>5 ص</span></div></div>${L.length?L.map(([d,D])=>{const a=D.woke?pc(mOf(D.woke,d)):null,z=D.slept?pc(mOf(D.slept,d)):d===k?pc(mOf(now(),d)):null;return `<div class="dy"><span>${DAY[dOf(d).getDay()]} ${dOf(d).getDate()}</span><div>${a!=null?`<i class="aw" style="inset-inline-start:${a}%;width:${Math.max(3,(z??Math.min(100,a+60))-a)}%${z==null?';opacity:.5':''}"></i>`:''}${D.sessAt?`<i class="ss" style="inset-inline-start:${pc(mOf(D.sessAt,d)-(D.sessMin||45))}%;width:${Math.max(2.5,(D.sessMin||45)/14.4)}%"></i>`:''}${(D.cof||[]).map(t=>`<i class="cc" style="inset-inline-start:${pc(mOf(t,d))}%"></i>`).join('')}</div></div>`}).join(''):'<div class="dy"><span class="soft">أول يوم</span><div></div></div>'}<div class="key"><span><i style="background:#F99DB2"></i>صاحية</span><span><i style="background:#DE3352"></i>ديزاين</span><span><i style="background:#6B3524;border-radius:50%"></i>قهوة</span></div>`}
function figs(L){const W=L.filter(x=>x[1].woke&&kind(x[0])!=='exam').map(x=>mOf(x[1].woke,x[0])),cf=L.map(x=>(x[1].cof||[]).length);
 return `<div class="fig"><div>${im('alarm')}<b>${W.length?tm(Math.min(...W)):'لسه'}</b><span>أبدر صحيان</span></div><div>${im('design')}<b>${cnt()} من 12</b><span>قعدات</span></div><div>${im('cup')}<b>${cf.length?(cf.reduce((a,b)=>a+b,0)/cf.length).toFixed(1).replace('.0',''):'لسه'}</b><span>قهوة في اليوم</span></div></div>`}
function insight(L,her){const W=L.filter(x=>x[1].woke&&kind(x[0])!=='exam').map(x=>mOf(x[1].woke,x[0]));let t='';if(W.length>1&&W[0]-W[W.length-1]>=15)t=`${her?'بتصحي':'بتصحى'} أبدر من أول يوم بـ ${dur(W[0]-W[W.length-1])}.`;
 const Z=L.filter(x=>x[1].slept&&!['exam','eve'].includes(kind(x[0]))),hi=Z.filter(x=>(x[1].cof||[]).length>=3),lo=Z.filter(x=>(x[1].cof||[]).length<3),av=a=>a.reduce((s,x)=>s+mOf(x[1].slept,x[0]),0)/a.length;
 if(hi.length>1&&lo.length>1&&av(hi)-av(lo)>=20)t+=` وفي أيام الـ 3 قهوة أو أكتر، ${her?'نمتي':'نامت'} متأخر عن غيرها بـ ${dur(av(hi)-av(lo))}.`;return t.trim()}
const flat=(ps,h,p)=>`<div class="ses fl"><div class="sky ${night()?'night':''}">${deco()}<div class="hd"><div><h1>${h}</h1><p>${p}</p></div><img src="c/cat-${ps}.webp" alt=""></div></div></div>`;
function logV(){const L=days14(),H=Store.role()==='her';return flat('coffee',H?'سجلّك':'سجلها',insight(L,H)||(H?'هنا هتشوفي يومك وهو بيتغير، سطر كل يوم.':'سطر عن كل يوم.'))+`<div class="w top">${figs(L)}${card(`<h2>آخر أسبوعين</h2>${chart(L)}`)}${H?sett():''}</div>`}
const themeB=()=>`<div class="chips">${[['','تلقائي'],['light','فاتح'],['dark','غامق']].map(([v,t])=>`<button class="chip" data-a="theme" data-v="${v}" aria-pressed="${(ls.get('theme','')||'')===v}">${t}</button>`).join('')}</div>`;
function sett(){const c=cfg();return card(`<h2>ظبط يومك</h2>
 <details id="d1"><summary>ميعاد الصحيان والاسم</summary><div class="f"><label for="sg">عايزة توصلي تصحي إمتى؟</label><input id="sg" type="time" data-c="goal" value="${e(c.goal)}"><p class="soft sm">بنوصلها نص ساعة نص ساعة. لو يوم اتأخرتي، الهدف بيستناكي.</p><label for="sn">أناديكي بإيه؟</label><input id="sn" data-c="name" maxlength="24" value="${e(c.name)}"></div></details>
 <details id="d2"><summary>الامتحانات</summary><div class="f"><div class="chips">${c.exams.slice().sort().map(x=>`<button class="chip" data-a="unexam" data-v="${e(x)}">${dn(x)} ×</button>`).join('')||'<span class="soft">مفيش امتحانات</span>'}</div><label for="xd">زوّدي امتحان</label><div class="inl" style="margin:0"><input id="xd" type="date" data-d="xd" value="${e(drafts.xd??'')}"><button class="add" data-a="exam">زوّدي</button></div><label for="xw">بتصحي إمتى يوم الامتحان؟</label><input id="xw" type="time" data-c="examWake" value="${e(c.examWake)}"></div></details>
 <details id="d3"><summary>شيفتات الشغل</summary><div class="f"><p class="soft sm">دوسي على اليوم لحد ما يظبط. لو لسه ما عرفتيش، سيبيها.</p><div class="wk">${[6,0,1,2,3,4,5].map(d=>{const x=c.work[d];return `<button class="${x==='am'?'on':x==='pm'?'pm':x?'of':''}" data-a="wk" data-v="${d}"><b>${DAY[d]}</b>${({am:'صبح',pm:'بليل',off:'إجازة'})[x]||'مش محدد'}</button>`}).join('')}</div><label for="wf">أول يوم شغل</label><input id="wf" type="date" data-c="workFrom" value="${e(c.workFrom)}"><label for="wa">بتصحي إمتى في أيام الصبح؟</label><input id="wa" type="time" data-c="amWake" value="${e(c.amWake)}"></div></details>
 <details id="d4"><summary>خلي المنبه يفتحني لوحده</summary><p class="soft">على iPhone: افتحي Shortcuts، وبعدها Automation، واختاري Alarm ثم Is Stopped. فعّلي Run Immediately، واختاري Open URLs وحطي لينك الصفحة. أول ما تقفلي المنبه هتلاقي «أنا صحيت» قدامك.</p></details>
 <details id="d5"><summary>الشكل والخروج</summary><div class="f">${themeB()}<p class="soft sm">مانا بيدخل بكود تاني، وبيتفرج بس على تطورك. حاجة مش عايزاه يشوفها؟ ما تكتبيهاش هنا.</p><button class="gh" data-a="leave">خروج</button></div></details>`)}
/* ---------- شاشة مانا ---------- */
function himV(){const k=today(),D=get('days',k),K=kind(k),n=cnt(),c=cur(),T=target(k),tme=i=>ses(i).sub||ses(i).doneAt||0,last=S.map((_,i)=>i).filter(i=>st(i)!=='new').sort((a,b)=>tme(b)-tme(a)),di=D.sess?+D.sess.slice(1)-1:-1;
 const say=D.slept?'نامت. وطّي صوتك.':di>=0&&st(di)==='ok'?`النهاردة ${S[di].ok}. قولها إنك شفتها.`:di>=0&&st(di)==='wait'?'بعتت شغلها، والخبير بيراجعه.':K==='exam'?'النهاردة امتحان. ادعيلها.':D.mini?'عملت 10 دقايق في يوم تقيل. دي تتحسب.':D.rest?'واخدة يوم راحة، وده عادي.':D.up?'فاقت وجاهزة.':D.woke?'صحيت، وبتفوق على مهلها.':'لسه ما سجلتش صحيان.';
 const R=[['alarm',D.woke?`صحيت ${tm(mOf(D.woke,k))}`:'لسه ما صحيتش',D.woke?(mOf(D.woke,k)<=T+20?'في ميعادها':'هدفها كان '+tm(T)):'هدفها '+tm(T)],['sun',D.up?`فاقت في ${dur((D.up-D.woke)/6e4)}`:'الفوقان',D.up?'':'لسه'],['cup',D.cof?.length?cup(D.cof.length):'مفيش قهوة',D.cof?.length?'آخرها '+tm(mOf(D.cof[D.cof.length-1],k)):''],['design',D.sess?S[+D.sess.slice(1)-1].t:D.mini?'10 دقايق ديزاين':works(k)&&c>=0?S[c].t:'مفيش ديزاين النهاردة',di>=0?stT(di):D.mini?'والباقي المرة الجاية':works(k)&&c>=0?'قعدة النهاردة':K==='eve'?'بكرة امتحان':'']];
 if(D.best)R.push(['heart',e(D.best),'أحلى حاجة عملتها']);
 return sky(`${nick()} النهاردة`,n,`<span class="day">${dn(k)}</span>`)+`<div class="w top">${card(mish(D.slept?'sleep':D.sess?'happy':'sit',say)+`<ul class="tl">${R.map(([i,a,b])=>`<li style="grid-template-columns:52px 1fr"><span class="ic">${im(i)}</span><div><b>${a}</b>${b?`<span class="s">${b}</span>`:''}</div></li>`).join('')}</ul>`)}${card(`<h2>${n} من 12 قعدة</h2><p class="soft">${c<0?'خلصت اللوجو للآخر.':'الجاية: '+S[c].t}</p>${bar()}`)}${owed()>=0?card(`<h2>التاسكات اللي عليها</h2><p class="soft">في القعدة ${NTH[owed()]}: ${S[owed()].t}</p>${lst(miss(owed()))}`):''}${card(`<h2>آخر شغلها</h2>${last.length?last.slice(0,3).map(i=>{const X=get('sessions',sid(i));return `<div style="margin-top:14px"><h3>${S[i].t}</h3><p class="soft sm">${dn(X.key||today())}، ${stT(i)}</p>${X.text?`<p class="quote">${e(X.text)}</p>`:''}${picV(X.imgs)}${sec('الحلو',opi(i).good,'g')}${sec('اللي يتظبط، وليه',opi(i).fix,'f')}</div>`}).join(''):'<p class="soft">أول قعدة تخلصها هتلاقيها هنا.</p>'}`)}${hook===false?card(`<h2>وصّل المراجعة الفورية</h2><p class="soft">مرة واحدة بس. بعدها أول ما هي تبعت، الخبير يراجع على طول.</p><div class="inl"><input id="hk" type="password" autocomplete="off" placeholder="sk-ant-oat01-…" aria-label="مفتاح المراجعة"><button class="add" data-a="hook">وصّل</button></div>`):hook?card('<h2>المراجعة الفورية شغالة</h2><p class="soft">أول ما هي تبعت، الخبير بيبدأ لوحده.</p>'):''}${card(`<h2>الشكل</h2><div class="f">${themeB()}<button class="gh" data-a="leave">خروج</button></div>`)}</div>`}
let hook=null,hookT=0;
/* ---------- الدخول ---------- */
let typed=null,err='',wait=false;const inv=()=>typed||(location.hash.match(/^#i=([\w-]{20,})$/)||[])[1];
function inV(){const j=inv(),him=/^(m|MANA)/.test(j||'');return `<div class="in"><div class="sky ${night()?'night':''}">${deco()}<div class="hd"><h1>رنوشة</h1><p>كافيه صغير، بيتبني حتة كل يوم</p></div>${cafe(12,-1,1)}</div><form id="fm"><input type="text" name="username" autocomplete="username" value="رنوشة" hidden><label for="code">${j?(him?'أهلًا يا مانا. اختار الكود بتاعك':'أهلًا يا رنوشة. اختاري الكود بتاعك'):'اكتب الكود'}</label><input id="code" name="password" type="${j?'text':'password'}" autocomplete="${j?'new-password':'current-password'}" autocapitalize="off" spellcheck="false" maxlength="64" placeholder="${j?'6 أرقام أو حروف على الأقل':'••••••'}"><p class="er" role="alert">${err}</p><button class="cta" style="margin-top:0" ${wait?'disabled':''}>${wait?'ثانية واحدة…':'يلا بينا'}</button>${j&&!him?'<p class="soft sm" style="text-align:center">مانا بيدخل بكود تاني، وبيتفرج بس على تطورك. حاجة مش عايزاه يشوفها؟ ما تكتبيهاش هنا.</p>':''}</form></div>`}
/* ---------- الرسم على الشاشة ---------- */
const TAB={her:[['today','النهاردة','sun'],['cafe','الكافيه','cup'],['log','سجلّي','heart']],him:[['today','النهاردة','sun'],['cafe','الكافيه','cup'],['log','سجلها','heart']]};
let dirty=false,lastV='',told=0;
function draw(soft){
 const a=document.activeElement;if(soft&&(party||$('dlg').open||a&&main.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName))){dirty=true;return}
 dirty=false;const op=[...main.querySelectorAll('details[open]')].map(x=>x.id),R=Store.role(),inn=!Store.signed()||!R,full=inn||party||open>=0;
 main.className=full?'full':'';
 main.innerHTML=inn?inV():party?partyV():open>=0?sesV(open):view==='cafe'?cafeV():view==='log'?logV():R==='him'?himV():homeV();
 op.forEach(i=>$(i)&&($(i).open=true));$('nav').hidden=!!full;
 if(!full)$('nav').innerHTML='<div>'+TAB[R].map(([v,l,i])=>`<button data-a="tab" data-v="${v}" ${view===v?'aria-current="page"':''}>${im(i)}${l}</button>`).join('')+'</div>';
 $('warn').textContent=!inn&&Store.off()&&Store.pending()?'مفيش نت دلوقتي. كله محفوظ هنا وهيتبعت لوحده.':'';
 const v=inn?'in':party?'p':open>=0?'s'+open:view;if(v!==lastV){lastV=v;scrollTo(0,0)}
 for(const x of main.querySelectorAll('img[data-pic]'))Store.pic(x.dataset.pic).then(d=>{if(d)x.src=d});
 document.querySelector('meta[name=theme-color]').content=night()?'#1E1440':'#FFDCE3';
 newCup=0;bubPop=0;fit();tick();
 if(R==='him'&&!inn&&!hookT){hookT=1;Store.hook().then(v=>{hook=v;draw(1)}).catch(()=>{hookT=0})}
 if(R==='her'&&!inn)news()}
/* رأي جديد وصل: احتفال لو اتقبلت، وتاسكات لو رجعت */
function news(){if(party||dlg.open||run?.from&&open>=0)return;const seen=ls.get('seen',{}),N=S.map((_,i)=>i).filter(i=>opi(i).at&&st(i)!=='wait'&&seen[sid(i)]!==opi(i).at),mark=()=>{for(const i of N)seen[sid(i)]=opi(i).at;ls.set('seen',seen)};
 const fx=N.find(i=>st(i)==='fix'),okI=N.filter(i=>st(i)==='ok').sort((a,b)=>opi(b).at-opi(a).at)[0],ow=owed();
 if(okI!=null&&(open<0||open===okI)){mark();party={i:okI,from:ses(okI).doneAt?cnt():cnt()-1,to:cnt()};open=-1;setTimeout(()=>bell(4),1100);return draw()}
 if(ow<0||!nag(today())||open>=0&&open!==ow||fx==null&&(told||open>=0))return;
 mark();told=1;const R=opi(ow);dia(R.again?'الخبير عايزك في جولة تانية':'الخبير رد عليكي',`${sec('الحلو',R.good,'g')}<p class="soft" style="margin-top:12px">في القعدة ${NTH[ow]} محضرلك ${n3(R.todo.length,'تاسك واحد','تاسكين','تاسكات','تاسك')}، خلّصيهم وابعتيها تاني.</p>${mano(pick(AGAIN,R.round||0))}${ctaB('owe','وريني التاسكات')}<div class="row"><button class="gh" data-a="shut">بعدين</button></div>`)}
let ft;const say=t=>{$('msg').textContent=t;clearTimeout(ft);ft=setTimeout(()=>$('msg').textContent='',3800)};
let ac=null;const bell=n=>{try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume?.();for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.16;o.type='triangle';o.frequency.value=[659,784,988,1319][i%4];o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.14,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.start(t);o.stop(t+.8)}}catch{}};
const el=()=>run?run.acc+(run.from?now()-run.from:0):0,saveRun=()=>ls.set('run',run);
function tick(){for(const x of document.querySelectorAll('[data-since]'))x.textContent=dur((now()-x.dataset.since)/6e4);
 if(!run)return;const L=LEN[run.mode].map(x=>x*6e4),t=el(),A=L[0],B=A+L[1],ph=t<A?0:t<B?1:2;
 if(run.from&&ph>(run.ph??0)){bell(ph===2?4:2);run.ph=ph;saveRun()}
 if(!$('clock')||open<0||run.sid!==sid(open))return;const s=Math.ceil((ph===0?A-t:ph===1?B-t:0)/1000);
 $('clock').textContent=Math.floor(s/60)+':'+p2(s%60);$('ring').style.setProperty('--p',Math.min(100,ph===0?t/A*100:(t-A)/L[1]*100)+'%');
 $('phs').textContent=!run.from?'خدي راحتك':ph===0?'اتعلمي':ph===1?(run.mode==='mini'?'اشتغلي':'طبّقي'):'الوقت خلص';$('ph2').textContent=!run.from?'الوقت واقف':ph===0?'وبعدها نطبّق':ph===1?'واحدة واحدة':'كمّلي لو حابة'}
setInterval(tick,1000);let mk=today(),mn=night();setInterval(()=>{if(open<0&&!party&&Store.signed()&&(view==='today'||mk!==today()||mn!==night())){mk=today();mn=night();draw(1)}},60000);
addEventListener('visibilitychange',()=>{if(!document.hidden)draw(1)});main.addEventListener('focusout',()=>setTimeout(()=>dirty&&draw(1),150));
/* ---------- الأفعال ---------- */
const day=p=>put('days',today(),p),dlg=$('dlg'),keep=f=>{const y=scrollY;f();draw();scrollTo(0,y)};
function dia(h,b){dlg.innerHTML=(h?`<h2 id="dlgh">${h}</h2>`:'')+b;dlg.showModal()}
function send(i){const id=sid(i),X=ses(i),w=val(i,'w').trim(),me=run?.sid===id,mins=me?Math.max(1,Math.round(el()/6e4)):0,first=!X.doneAt&&!opi(i).at;
 put('sessions',id,{sub:now(),key:first?today():X.key||today(),mins:(X.mins||0)+mins,text:val(i,'text').trim(),...(w?{w}:{}),imgs:X.imgs||[]});if(first)day({sess:id,sessAt:now(),sessMin:Math.min(mins||1,180),rest:false});
 for(const k of [id,'w'+id,'k'+id])delete drafts[k];ls.set('drafts',drafts);if(me){run=null;saveRun()}open=-1;view='today';meow=-1;bell(3);draw();
 if(!dlg.open)dia('وصلت للخبير',`${mano(pick(SENT,(opi(i).round||0)+i))}<p class="soft" style="margin-top:12px">هيبص على كل حاجة، ويقولك الحلو، واللي يتظبط، وإزاي. رأيه هيظهرلك هنا لوحده.</p>${ctaB('shut','مستنياه')}`)}
function part(i){const id=sid(i),X=ses(i),w=val(i,'w').trim();put('sessions',id,{mins:(X.mins||0)+Math.max(1,Math.round(el()/6e4)),minis:(X.minis||0)+1,text:val(i,'text').trim(),...(w?{w}:{})});day({mini:id});say('اتحسبت. هتلاقي القعدة زي ما سيبتيها.');run=null;saveRun();open=-1;view='today';meow=-1;draw()}
const A={
 tab(b){view=b.dataset.v;open=-1;meow=-1;try{history.replaceState(null,'','#'+view)}catch{}draw();scrollTo(0,0)},
 meow(){meow=meow<0?new Date().getMinutes()%MEOW.length:meow+1;bubPop=1;const x=document.querySelector('.say .cat img'),u=$('bub');if(pose!=='sleep')x.src='c/cat-happy.webp';u.textContent=MEOW[meow%MEOW.length];u.classList.remove('pop');void u.offsetWidth;u.classList.add('pop')},
 woke(){meow=-1;day({woke:now(),slept:null});draw();scrollTo(0,0);bell(2)},up(){meow=-1;day({up:now()});draw();scrollTo(0,0);bell(3)},
 tick(b){keep(()=>{const T={...get('days',today()).ticks};T[b.dataset.v]=!T[b.dataset.v];day({ticks:T})})},
 step(b){keep(()=>{const k='k'+sid(open);drafts[k]={...drafts[k],[b.dataset.v]:!drafts[k]?.[b.dataset.v]};ls.set('drafts',drafts)})},
 ask(b){keep(()=>{ask[b.dataset.v]=!ask[b.dataset.v]})},
 cof(){keep(()=>{day({cof:[...(get('days',today()).cof||[]),now()]});newCup=1})},uncof(){keep(()=>day({cof:(get('days',today()).cof||[]).slice(0,-1)}))},
 rest(){day({rest:true});draw();scrollTo(0,0)},unrest(){day({rest:false});draw()},
 sleep(){const k=today(),b=drafts['best'+k];meow=-1;day({slept:now(),...(b!=null?{best:b.trim()}:{})});draw();scrollTo(0,0)},sleepPrev(){put('days',plus(today(),-1),{slept:now()});say('تصبحي على خير.');draw()},unsleep(){day({slept:null});draw()},
 show(b){const t=get('days',today()).sess,v=b.dataset.i??(t?+t.slice(1)-1:cur());if(+v<0)return;open=+v;mode=run?.sid===sid(open)?run.mode:kind(today())==='am'?'short':'full';tipI=-1;draw()},
 go(b){open=+b.dataset.i;const id=sid(open);if(run?.sid===id&&b.dataset.m!=='mini')mode=run.mode;else{mode=b.dataset.m;run=null}tipI=-1;saveRun();draw()},
 back(){open=-1;draw()},start(b){run={sid:sid(+b.dataset.i),mode,acc:0,from:now(),ph:LEN[mode][0]?0:1};saveRun();bell(2);keep(()=>{})},
 pause(){if(run.from){run.acc=el();run.from=null}else run.from=now();saveRun();keep(()=>{})},tip(){keep(()=>{tipI=tipI<0?new Date().getDate()%TIPS.length:tipI+1})},
 fin(b){const i=+b.dataset.i,M=miss(i);if(!M.length)return send(i);const N=`data-i="${i}"`;
  if(run?.mode==='mini')dia('العشر دقايق اتحسبوا',`<p class="soft">والباقي محفوظ للمرة الجاية.</p>${ctaB('finN','كفاية النهاردة',N)}<div class="row"><button class="gh" data-a="shut">لسه شغالة</button></div>`);
  else dia('فاضلك دول وتخلصي',lst(M)+ctaB('shut','هكمّل دلوقتي')+`<div class="row"><button class="gh" data-a="finN" ${N}>هكمّل المرة الجاية</button></div>`)},
 finN(b){dlg.close();part(+b.dataset.i)},shut(){dlg.close();if(dirty)draw(1)},
 chk(b){keep(()=>{const id=sid(open),a={...get('sessions',id).a};a[b.dataset.v]=a[b.dataset.v]?0:1;put('sessions',id,{a})})},
 owe(){if(dlg.open)dlg.close();const i=owed();if(i<0)return draw();if(run?.from){run.acc=el();run.from=null;saveRun()}open=i;tipI=-1;draw()},
 fill(b){const i=+b.dataset.i,M=miss(i);if(M.length)return dia('فاضلك دول وتبعتيها',lst(M)+ctaB('shut','هكمّل'));send(i)},
 tk(b){keep(()=>{const i=open,v={...tks(i)};v[b.dataset.v]=v[b.dataset.v]?0:1;put('sessions',sid(i),{tk:{at:opi(i).at,v}})})},
 unsub(b){const i=+b.dataset.i;put('sessions',sid(i),{sub:opi(i).for??null});open=i;draw()},
 async hook(){const v=$('hk').value.trim();if(!v)return;try{const r=await Store.hook(v);if(r){hook=true;say('اتوصلت. المراجعة بقت فورية.');draw()}else say('المفتاح ده مش مظبوط. لازم يبدأ بـ sk-ant-oat01')}catch{say('النت مقطّع. جرب تاني.')}},
 endparty(){const i=party.i;party=null;if(opi(i).at)open=i;draw()},
 idea(){const t=(drafts.idea||'').trim();if(!t){$('idea').focus();return}put('ideas','i'+now().toString(36),{text:t,at:now()});delete drafts.idea;ls.set('drafts',drafts);keep(()=>{});say('في البرطمان. كمّلي اللي في إيدك.')},
 unidea(b){keep(()=>put('ideas',b.dataset.v,{gone:true}))},unpic(b){keep(()=>{const id=sid(open);put('sessions',id,{imgs:(get('sessions',id).imgs||[]).filter(x=>x!==b.dataset.v)})})},
 async zoom(b){const d=await Store.pic(b.dataset.v);if(d){dia('','<img class="big" alt="صورة من الشغل"><button class="gh" style="width:100%;margin-top:14px" data-a="shut">رجوع</button>');dlg.querySelector('img').src=d}},
 edit(b){const f=b.dataset.v,D=get('days',today()),v=D[f];if(!v){if(f==='woke')A.woke();else if(!D.woke)say('سجّلي الصحيان الأول.');else if(f==='up')A.up();else A.sleep();return}const d=new Date(v);dia(({woke:'صحيتي إمتى؟',up:'فوقتي إمتى؟',slept:'نمتي إمتى؟'})[f],`<div class="f"><input type="time" id="et" value="${p2(d.getHours())}:${p2(d.getMinutes())}" aria-label="الساعة"></div>${ctaB('setT','تمام',`data-v="${f}"`)}<div class="row"><button class="gh" data-a="clrT" data-v="${f}">امسحيها</button><button class="gh" data-a="shut">رجوع</button></div>`)},
 setT(b){const t=$('et').value;if(!t)return;const m=hm(t),d=dOf(today());d.setMinutes(m<300?m+1440:m);dlg.close();if(+d>now()+6e4){say('الساعة دي لسه ما جتش.');return}keep(()=>day({[b.dataset.v]:+d}))},clrT(b){dlg.close();keep(()=>day({[b.dataset.v]:null}))},
 exam(){const x=$('xd').value;if(!x)return;delete drafts.xd;keep(()=>put('app','settings',{exams:[...new Set([...cfg().exams,x])]}))},unexam(b){keep(()=>put('app','settings',{exams:cfg().exams.filter(x=>x!==b.dataset.v)}))},
 wk(b){keep(()=>{const o=['am','pm','off',undefined],w={...cfg().work},n=o[(o.indexOf(w[b.dataset.v])+1)%4];if(n)w[b.dataset.v]=n;else delete w[b.dataset.v];put('app','settings',{work:w})})},
 theme(b){ls.set('theme',b.dataset.v);theme();keep(()=>{})},nohint(){ls.set('hint',1);keep(()=>{})},
 leave(){if(Store.pending()){say('استني ثانية، لسه في حاجة بتتحفظ.');return}open=-1;view='today';drafts={};run=null;Store.leave()}};
const theme=()=>{const t=ls.get('theme','');if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b)});
document.addEventListener('input',ev=>{const d=ev.target.dataset?.d;if(d){drafts[d]=ev.target.value;ls.set('drafts',drafts);const n=ev.target.dataset.n;if(n&&$('wc'))$('wc').textContent=`${words(ev.target.value)} من ${n}`}});
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.isComposing&&ev.target.id==='idea')A.idea()});
document.addEventListener('submit',async ev=>{ev.preventDefault();if(wait)return;const c=$('code').value.trim(),j=inv(),F=document.activeElement;F?.blur();const st=c.toUpperCase().replace(/[^A-Z0-9]/g,'');if(/^(MANA|RANO)[A-Z0-9]{6}$/.test(st)&&!typed){typed=st;err='';lastV='';draw();return}
 if(c.length<6){err='الكود 6 أرقام أو حروف على الأقل.';draw();return}
 wait=true;err='';draw();let r;try{r=j?await Store.join(j,c):await Store.enter(c)}catch{r='net'}wait=false;if(r==='used')typed=null;
 if(r==='ok'){typed=null;if(j)try{history.replaceState(null,'',location.pathname)}catch{}drafts={};run=null;view='today';lastV='';draw();return}
 err=({no:'الكود ده مش مظبوط. لو دي أول مرة، اكتب كود البداية.',wait:'محاولات كتير. نستنى ربع ساعة ونجرب تاني.',used:'كود البداية ده اتستخدم قبل كده. اكتب الكود اللي اخترته.',weak:'الكود ده سهل يتخمّن. محتاجين حاجة أصعب.',net:'النت مقطّع. نجرب تاني؟'})[r]||'حصلت مشكلة. نجرب تاني؟';draw();$('code').value=c});
document.addEventListener('change',async ev=>{const x=ev.target,c=x.dataset?.c;if(c&&x.value.trim()){put('app','settings',{[c]:x.value.trim()});say('اتظبط.')}if(x.id==='best')day({best:x.value.trim()});
 if(x.id==='pic'&&x.files.length){const F=[...x.files].slice(0,6),id=sid(open),got=[];keep(()=>{upl=true});for(const f of F)try{const r=await Store.upload(await shrink(f));if(!r)throw 0;got.push(r)}catch{say('صورة ما اترفعتش. جربي تاني.')}upl=false;if(got.length)put('sessions',id,{imgs:[...got,...(get('sessions',id).imgs||[])].slice(0,8)});keep(()=>{})}});
async function shrink(f){const png=f.type==='image/png',u=URL.createObjectURL(f),i=new Image();i.src=u;await i.decode();let M=1400,d;do{const s=Math.min(1,M/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);const g=c.getContext('2d');if(!png||M<1400){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}g.drawImage(i,0,0,c.width,c.height);d=png&&M===1400?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.82);M*=.75}while(d.length>1400000&&M>300);URL.revokeObjectURL(u);return d}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(inv())draw();else if(['today','cafe','log'].includes(h)&&h!==view){view=h;open=-1;draw()}});
/* ---------- البداية ---------- */
theme();{const h=location.hash.slice(1);if(['today','cafe','log'].includes(h))view=h}
Store.on(()=>draw(1));draw();Store.sync();
if('serviceWorker'in navigator&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
