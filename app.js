/* app.js: screens. Reads PLAN (what), M (how it moves), Store (his numbers). */
{
const $=(s,r=document)=>r.querySelector(s),app=$('#app'),root=document.documentElement;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* ---- light and dark ---- */
const isDark=()=>root.dataset.mode=='dark';
function mode(){const t=root.dataset.theme,own=lsGet('mana.mode');root.dataset.mode=own||(t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))}
mode();matchMedia('(prefers-color-scheme: dark)').addEventListener('change',mode);
new MutationObserver(mode).observe(root,{attributes:true,attributeFilter:['data-theme']});

/* ---- the day, in Cairo. A session after midnight still belongs to the evening before ---- */
const cairo=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(d-4*36e5));
const today=cairo(),dayOf=d=>Store.day(d)||PLAN.days[d],allDays=()=>Object.keys(PLAN.days).filter(d=>dayOf(d)).sort();
const wd=d=>new Intl.DateTimeFormat('ar-EG-u-nu-latn',{weekday:'long',timeZone:'UTC'}).format(new Date(d+'T12:00Z')),dm=d=>{const[,m,x]=d.split('-');return `${+x}/${+m}`};
const pickDay=()=>dayOf(today)?today:(allDays().find(d=>d>today)||allDays().slice(-1)[0]);
let date=pickDay();

/* ---- sound and touch ---- */
let ac=null;const wake=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume()}catch(e){}};
function tone(f,d=.12,v=.2,type='square',to){if(!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const beep=()=>tone(880,.09,.12),bell=()=>{tone(1180,.5,.2,'triangle');setTimeout(()=>tone(1180,.7,.2,'triangle'),170)},thud=()=>{tone(170,.2,.55,'sine',45);tone(760,.05,.1)};
const buzz=()=>{try{navigator.vibrate?.(28)}catch(e){}try{$('#hap').click()}catch(e){}};

/* ---- figures: one loop for all, only what is on screen ---- */
const live=new Set(),io=new IntersectionObserver(es=>es.forEach(e=>{const s=e.target._s;if(s){s.seen=e.isIntersecting;s.dirty=1}}),{rootMargin:'60px'});
class Fig{
 constructor(cv,def,o={}){this.cv=cv;this.def=o.bad?{...def,...def.bad}:def;this.o=o;this.c=Rig.compile(this.def);this.yaw=this.def.cam?.[0]??0;this.tilt=this.def.cam?.[1]??10;this.t=o.t??0;this.speed=1;this.play=!still&&!o.still;this.seen=true;this.dirty=1;cv._s=this;
  this.cam();if(still||o.still){const g=this.c.seg[Math.min(o.seg??1,this.c.seg.length-1)];this.t=g.t0+g.d*.98}
  io.observe(cv);this.ro=new ResizeObserver(()=>{this.dirty=1});this.ro.observe(cv);live.add(this);if(o.drag)this.dragging()}
 cam(){this.cm=Rig.camera(this.yaw,this.tilt);this.b=Rig.bounds(this.c,this.cm,this.def,{bad:this.o.bad});this.dirty=1}
 dragging(){let x=null,y0;const cv=this.cv;cv.addEventListener('pointerdown',e=>{x=e.clientX;y0=this.yaw;this.mv=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});cv.addEventListener('pointermove',e=>{if(x==null)return;const d=e.clientX-x;if(Math.abs(d)>6)this.mv=1;if(this.mv){this.yaw=y0-d*.6;this.cam()}});const up=()=>{if(x!=null&&!this.mv)this.o.tap?.();x=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>x=null)}
 draw(dt){if(this.play){this.t+=dt*this.speed;this.dirty=1}if(!this.dirty||!this.seen)return;const r=Math.min(devicePixelRatio||1,2.5),w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w||!h)return;this.dirty=0;
  if(this.cv.width!=Math.round(w*r)||this.cv.height!=Math.round(h*r)){this.cv.width=Math.round(w*r);this.cv.height=Math.round(h*r)}
  const x=this.cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.cv.width,this.cv.height);x.setTransform(r,0,0,r,0,0);const J=Rig.at(this.c,this.t),cs=getComputedStyle(this.cv.parentElement);
  const pb=this.o.foot||0;Rig.paint(x,J,this.def,this.cm,this.b,w,h-pb,{bad:this.o.bad,c:this.c,dark:isDark(),bg:this.o.bg||(isDark()?'#15151b':'#ece7df'),pad:this.o.pad??18,ring:this.o.bad&&this.def.ring});
  if(this.o.cap){const t=this.o.bad?(this.o.badText||'غلط'):J.say||'';if(this.o.cap._t!==t){this.o.cap.textContent=t;this.o.cap._t=t}}}
 stop(){live.delete(this);io.unobserve(this.cv);this.ro.disconnect()}}
let lt=0;const loop=t=>{const dt=Math.min(.05,(t-lt)/1000);lt=t;if(!document.hidden)for(const s of live){if(!s.cv.isConnected){s.stop();continue}s.draw(dt)}requestAnimationFrame(loop)};requestAnimationFrame(loop);
new MutationObserver(()=>live.forEach(s=>s.dirty=1)).observe(root,{attributes:true});

/* ---- workout helpers ---- */
const items=d=>d.rounds.flatMap((r,ri)=>r.items.map(it=>({...it,ri,r})));
const rowOf=(it,rw,dt=date)=>Store.log(dt).rows[it.k+':'+rw.k];
const score=(d,dt=date)=>{let a=0,b=0;for(const it of items(d))for(const w of it.rows){b++;if(rowOf(it,w,dt)?.d)a++}return[a,b]};
const nm=it=>it.title||M[it.move]?.en||'';
const unit={kg:'كجم',reps:'عدّة',sec:'ثانية',cm:'سم',lvl:'مستوى'};
const setRow=(it,rw,o)=>Store.put(date,l=>{const k=it.k+':'+rw.k;l.rows[k]={...(l.rows[k]||{}),...o,t:Date.now()}});
const setVal=(k,v)=>Store.put(date,l=>{l[k]={v,t:Date.now()}});

/* ---- moving between screens ---- */
let screen='home',cur=0,sel=0,timer=null,openMove=null,heroF=null;
function go(s,fn){clearTimer();const w=$('#wipe');const done=()=>{screen=s;fn&&fn();render();scrollTo(0,0)};if(still)return done();w.className='in';setTimeout(()=>{done();w.className='out';setTimeout(()=>w.className='',300)},270)}
const simple=(s)=>{clearTimer();screen=s;render();scrollTo(0,0)};
const tabs=()=>`<nav class="tabs">${[['home','الماتش'],['moves','الحركات'],['nums','أرقامي']].map(([k,t])=>`<button data-tab="${k}" aria-current="${screen==k}">${t}</button>`).join('')}</nav>`;

/* ---- home: the hall ---- */
function home(){
 const d=dayOf(date);if(!d)return `<div class="page"><h1>مانا العالمي</h1><p>التمارين بتتجهز.</p></div>`;
 const[a,b]=score(d),c=Store.coach(date)||{},cue=c.cue||d.cue,shoot=c.shoot||d.shoot||[],rel=date==today?'ماتش النهارده':date>today&&date==allDays().find(x=>x>today)?'الماتش الجاي':'ماتش '+wd(date);
 return `<section class="hall"><svg class="split" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="rd" d="M0 0H58L30 100H0Z"/><path fill="#fff" d="M57.3 0h1.6L30.9 100h-1.6Z"/></svg>
  <div class="side me">مانا<small>العالمي</small></div><div class="side he">${esc(d.name)}<small>${esc(wd(date))} ${dm(date)}</small></div>
  <div class="big me n">${a}</div><div class="big he n">${b-a}</div><canvas id="hero" aria-hidden="true"></canvas>
  <button class="mode" id="mode">${isDark()?'نور':'ليل'}</button></section>
 <section class="home">${Store.site()&&!Store.signed()?'<button class="key" id="key">ادخل بالكود عشان أرقامك تتحفظ على حسابك</button>':''}<h1>${rel}</h1><p class="sub">${b} نقطة في ${d.rounds.length>1?d.rounds.length+' جولات':'جولة واحدة'}${d.min?` · ${Math.floor(d.min/60)?Math.floor(d.min/60)+' ساعة':''}${d.min%60?(d.min>=60?' و':'')+d.min%60+' دقيقة':''}`:''}${d.effort?`<br>المجهود: ${esc(c.effort||d.effort)}`:''}</p>
  ${cue||c.note?`<div class="corner"><b>من الكورنر</b><p>${esc(cue)}</p>${c.note?`<p>${esc(c.note)}</p>`:''}${shoot.length?`<ul>${shoot.map(s=>`<li>صوّر: ${esc(s)}</li>`).join('')}</ul>`:''}</div>`:''}
  ${d.rounds.map((r,ri)=>{const its=items(d).filter(i=>i.ri==ri),t=its.flatMap(i=>i.rows.map(w=>!!rowOf(i,w)?.d)),dn=t.filter(Boolean).length;return `<div class="round ${dn==t.length?'won':''}"><h2><span class="n">${ri+1}</span>${esc(r.name)}<small>${dn==t.length?'كسبتها':`${r.min} دقيقة · ${dn}/${t.length}`}</small></h2>${r.brk?`<p class="brk">${esc(r.brk)}</p>`:''}${its.map(i=>{const ix=items(d).findIndex(q=>q.k==i.k),dd=i.rows.filter(w=>rowOf(i,w)?.d).length;return `<button class="it ${dd==i.rows.length?'done':''}" data-i="${ix}"><span class="t"><b><bdi>${esc(nm(i))}</bdi></b><span>${esc(i.dose)}</span></span><span class="c n">${dd}/${i.rows.length}</span></button>`}).join('')}</div>`}).join('')}
  <div class="days">${allDays().map(x=>`<button data-day="${x}" aria-current="${x==date}">${wd(x)} ${dm(x)}</button>`).join('')}</div>
  <p class="state" id="state"></p></section>
 <div class="dock"><button class="go" id="enter">${a==b?'كسبت. شوف النتيجة':a?'كمّل الماتش':'ادخل الماتش'}</button>${tabs()}</div>`}
function homeOn(){const d=dayOf(date);if(!d)return;const cv=$('#hero');if(cv)new Fig(cv,M.hero||M.slowKick,{bg:'#1b3fd1',pad:14});
 $('#mode').onclick=()=>{lsSet('mana.mode',isDark()?'light':'dark');mode();$('#mode').textContent=isDark()?'نور':'ليل'};
 if($('#key'))$('#key').onclick=()=>go('door');
 $('#enter').onclick=()=>{wake();const its=items(d);const i=its.findIndex(it=>it.rows.some(w=>!rowOf(it,w)?.d));if(i<0)return go('win');bell();go('match',()=>openItem(i))};
 app.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{wake();go('match',()=>openItem(+b.dataset.i))});
 app.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{date=b.dataset.day;render();scrollTo(0,0)});state()}
function state(){const s=$('#state');if(!s)return;const out=Store.site()&&!Store.signed();s.innerHTML=(Store.state()=='synced'?'أرقامك محفوظة على حسابك.':Store.site()&&Store.signed()?'أرقامك على الموبايل، وهتتحفظ على حسابك أول ما النت يرجع.':'أرقامك محفوظة على الموبايل ده بس.')+(Store.site()?` <button class="lnk" id="acc">${out?'ادخل بالكود':'اخرج من الموبايل ده'}</button>`:'');
 if($('#acc'))$('#acc').onclick=()=>out?go('door'):Store.leave().then(render)}
/* ---- his own code ---- */
const door=()=>`<section class="win part"><button class="back" id="back">رجوع</button><h1>الكود</h1><p>بتكتبه مرة واحدة على الموبايل ده، وأرقامك تفضل معاك.</p><form id="cf"><div class="f"><label for="code"><input id="code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="الكود"></label></div><p id="cm" role="status"></p><button class="go" id="cg">ادخل</button></form></section>`;
function doorOn(){$('#back').onclick=()=>go('home');$('#code').focus();$('#cf').onsubmit=async e=>{e.preventDefault();const v=$('#code').value.trim();if(!v)return;wake();$('#cg').disabled=true;$('#cm').textContent='ثانية…';let r='net';try{r=await Store.enter(v)}catch(x){}if(!$('#cg'))return;$('#cg').disabled=false;if(r=='ok'){bell();buzz();return go('home')}$('#cm').textContent={no:'الكود مش مظبوط. راجعه وجرّب تاني.',wait:'محاولات كتير غلط. استنى 10 دقايق وجرّب.',net:'النت مش واصل. جرّب تاني.'}[r]}}

/* ---- the match ---- */
function openItem(i){cur=i;const it=items(dayOf(date))[i];sel=Math.max(0,it.rows.findIndex(w=>!rowOf(it,w)?.d))}
let view='ok';
function match(){const d=dayOf(date),its=items(d),it=its[cur],[a,b]=score(d),rw=it.rows[sel],mv=M[rw.move||it.move];const inR=its.filter(x=>x.ri==it.ri);
 return `<header class="board" id="board"><div class="s me"><span>مانا</span><span class="n" id="sc">${a}</span></div><button class="mid" id="exit"><b>جولة ${it.ri+1} · <bdi>${inR.findIndex(x=>x.k==it.k)+1}/${inR.length}</bdi></b><u>خروج</u></button><div class="s he"><span class="n" id="sh">${b-a}</span><span>فاضل</span></div></header>
 ${mv?stageHtml(mv):`<section class="stage plain"><h2>${esc(nm(it))}</h2></section>`}
 <section class="info">${mv?`<span class="en">${esc(mv.en)}</span><span class="ar">${esc(mv.ar)}</span>`:''}
  <p class="dose">${esc(rw.d?`${rw.l}: ${rw.d}`:it.dose)}</p>${it.film?'<p class="film">صوّر دي وابعتها في الشات</p>':''}
  <div class="rows" id="rows"></div><div class="marks" id="marks"></div>
  <div class="how">${mv?`<ul>${mv.how.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>${mv.miss?`<p class="miss"><b>الغلط:</b> ${esc(mv.miss)}</p>`:''}`:''}${it.why?`<p class="why">ليه؟ ${esc(it.why)}</p>`:''}</div></section>
 <div class="dock"><div id="fields"></div><button class="go" id="main"></button><div class="go2"><button id="prev">اللي قبلها</button><button id="alt" hidden></button><button id="next">التالي</button></div></div>`}
const ico={pause:'<svg viewBox="0 0 20 20"><path d="M4 3h4v14H4zM12 3h4v14h-4z"/></svg>',play:'<svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z"/></svg>',full:'<svg viewBox="0 0 20 20"><path d="M2 2h6v2.4H4.4V8H2zM18 18h-6v-2.4h3.6V12H18z"/></svg>'};
const stageHtml=mv=>`<section class="stage" id="stage"><canvas id="cv" role="img" aria-label="${esc(mv.ar)}"></canvas><div class="ctl"><button id="pp" aria-label="وقّف الحركة أو شغّلها">${still?ico.play:ico.pause}</button><button id="slow" aria-pressed="false" aria-label="حركة بطيئة"><bdi>½×</bdi></button><button id="full" aria-label="كبّر">${ico.full}</button></div>${mv.bad?`<button class="pip ${mv.pip||''}" id="pip" aria-label="شوف الغلط"><canvas id="cv2"></canvas><span>غلط</span></button>`:''}<div class="cap" id="cap"></div></section>`;
function stageOn(mv){if(!mv||!$('#cv'))return;let bad=false,f,g;const st=$('#stage');
 const build=()=>{f&&f.stop();g&&g.stop();const sp=f?.speed||1,pl=f?f.play:!still;f=new Fig($('#cv'),mv,{bad,cap:$('#cap'),foot:40,drag:1,badText:'غلط: '+(mv.miss.split('.')[0]||''),tap:()=>toggle()});f.speed=sp;f.play=pl;if($('#cv2')){g=new Fig($('#cv2'),mv,{bad:!bad,pad:6,foot:20});$('#pip').className='pip '+(mv.pip||'')+(bad?' ok':'');$('#pip span').textContent=bad?'صح':'غلط'}st.classList.toggle('bad',bad)};
 const toggle=()=>{f.play=!f.play;f.dirty=1;$('#pp').innerHTML=f.play?ico.pause:ico.play};
 build();$('#pp').onclick=toggle;$('#slow').onclick=e=>{f.speed=f.speed==1?.4:1;e.currentTarget.setAttribute('aria-pressed',f.speed!=1)};$('#full').onclick=()=>{st.classList.toggle('full');f.dirty=1};
 if($('#pip'))$('#pip').onclick=()=>{bad=!bad;build()}}
function matchOn(){const its=items(dayOf(date)),it=its[cur],rw=it.rows[sel];stageOn(M[rw.move||it.move]);
 $('#exit').onclick=()=>go('home');$('#prev').onclick=()=>{if(cur>0)step(cur-1)};$('#next').onclick=()=>next();$('#prev').disabled=!cur;
 rowsUi();fieldsUi();mainUi()}
const step=i=>{clearTimer();openItem(i);render();scrollTo(0,0)};
function next(){const its=items(dayOf(date));if(cur<its.length-1)step(cur+1);else go('win')}
function rowsUi(){const it=items(dayOf(date))[cur];$('#rows').innerHTML=it.rows.length<2?'':it.rows.map((w,i)=>{const r=rowOf(it,w),v=r&&(w.f||[]).map(f=>r[f]).filter(x=>x!=null&&x!=='').join('×')||r?.mark;return `<button data-r="${i}" class="${i==sel?'on':''} ${r?.d?'done':''}">${esc(w.l)}${v?`<span class="n">${esc(v)}</span>`:w.move?`<br><bdi>${esc(M[w.move]?.en||'')}</bdi>`:''}</button>`}).join('');
 $('#rows').querySelectorAll('button').forEach(b=>b.onclick=()=>{clearTimer();const was=it.rows[sel].move;sel=+b.dataset.r;if(it.rows[sel].move!=was){render()}else{rowsUi();fieldsUi();mainUi()}})}
function fieldsUi(){const it=items(dayOf(date))[cur],w=it.rows[sel],r=rowOf(it,w)||{},box=$('#fields');$('#marks').innerHTML='';if(!w.f){box.innerHTML='';return}
 box.innerHTML=`<div class="f">${w.f.map(f=>{const la=[it.k,'t.'+it.k].flatMap(k=>[w.k,'s2','s1']/* a lift also looks at its own test */.map(z=>Store.last(k,z,f,date))).find(Boolean);return `<label for="in-${f}"><span>${unit[f]}</span><input id="in-${f}" data-f="${f}" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="–"></label>${la?`<button type="button" class="last" data-l="${f}">آخر مرة<bdi class="n">${esc(la.v)}</bdi></button>`:''}`}).join('')}</div>`;
 if(w.f[0]=='cm'){const mk=['الركبة','السرّة','الصدر'];$('#marks').innerHTML='<span>من غير شريط قياس؟ وصلت لـ</span>'+mk.map(x=>`<button aria-pressed="${r.mark==x}">${x}</button>`).join('');$('#marks').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{setRow(it,w,{mark:rowOf(it,w)?.mark==mk[i]?'':mk[i]});fieldsUi();rowsUi()})}
 box.querySelectorAll('input').forEach(i=>{i.value=r[i.dataset.f]??'';let tm;i.oninput=()=>{i.value=i.value.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[٫,،]/g,'.').replace(/[^\d.]/g,'').slice(0,6);clearTimeout(tm);tm=setTimeout(()=>save(i),400)};i.onchange=()=>{clearTimeout(tm);save(i)};i.onkeydown=e=>{if(e.key=='Enter')i.blur()}});
 const save=i=>{const v=i.value===''?'':+i.value;if(v===(rowOf(it,w)||{})[i.dataset.f]||(v===''&&!rowOf(it,w)))return;if(Number.isNaN(v))return;setRow(it,w,{[i.dataset.f]:v});rowsUi()};
 box.querySelectorAll('.last').forEach(b=>b.onclick=()=>{const i=$('#in-'+b.dataset.l);i.value=Store.last(it.k,w.k,b.dataset.l,date).v;save(i)})}

/* the one big button */
function clearTimer(){if(timer){clearInterval(timer.id);timer=null}}
const mmss=s=>s>=60?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:String(Math.ceil(s));
function tick(fn){clearTimer();timer={id:setInterval(fn,200)};fn()}
function countdown(sec,cls,label,end,skip){const t0=Date.now();let lastB=0;tick(()=>{const left=sec-(Date.now()-t0)/1000,m=$('#main');if(!m)return clearTimer();if(left<=0){clearTimer();bell();buzz();return end()}const c=Math.ceil(left);if(c<=3&&c!=lastB){lastB=c;beep()}m.className='go '+cls;m.innerHTML=`<span>${label}</span><span class="n">${mmss(left)}</span>`;m.onclick=()=>{clearTimer();skip()}})}
function mainUi(){const its=items(dayOf(date)),it=its[cur],w=it.rows[sel],r=rowOf(it,w),m=$('#main'),alt=$('#alt');alt.hidden=true;$('#next').textContent=cur<its.length-1?'التالي':'النتيجة';
 const left=it.rows.some(x=>!rowOf(it,x)?.d);
 if(r?.d){if(!left){m.className='go ink';m.innerHTML=cur<its.length-1?`<span>التالي: <bdi>${esc(nm(its[cur+1]))}</bdi></span>`:'<span>النتيجة</span>';m.onclick=next}else{m.className='go ink';m.innerHTML='<span>اللي بعدها</span>';m.onclick=()=>jump(it)}
  alt.hidden=false;alt.textContent='شيل العلامة';alt.onclick=()=>{setRow(it,w,{d:0});paintScore();rowsUi();mainUi()};return}
 const plain=t=>{m.className='go';m.innerHTML=`<span>${t}</span>`};
 const manual=(t='خلصت من غير تايمر')=>{alt.hidden=false;alt.textContent=t;alt.onclick=()=>{clearTimer();win(it,w)}};
 if(w.f?.[0]=='sec'){plain('ابدأ العدّ');manual('خلصت، سجّل بإيدك');m.onclick=()=>{wake();lead(()=>{const t0=Date.now();let said=0;tick(()=>{const s=(Date.now()-t0)/1000;if(Math.floor(s/5)>said){said=Math.floor(s/5);beep()}const fin=()=>{clearTimer();const v=Math.round((Date.now()-t0)/100)/10;setRow(it,w,{sec:w.max?Math.min(w.max,v):v});win(it,w)};if(w.max&&s>=w.max){bell();return fin()}m.className='go hot';m.innerHTML=`<span>وقّف</span><span class="n">${s.toFixed(1)}</span>`;m.onclick=fin})})}}
 else if(w.hold){plain(`ابدأ ${w.hold} ثانية`);manual();m.onclick=()=>{wake();lead(()=>countdown(w.hold,'hot','خلصت',()=>win(it,w),()=>win(it,w)))}}
 else if(w.min){plain(`ابدأ ${w.min} دقيقة`);manual();m.onclick=()=>{wake();bell();countdown(w.min*60,'hot','خلصت',()=>win(it,w),()=>win(it,w))}}
 else if(w.work){plain(`ابدأ ${w.n} × ${w.work}/${w.off}`);manual();m.onclick=()=>{wake();bell();rounds(it,w,Date.now())}}
 else{plain(it.rows.length>1&&it.move?'خلصت دي':'خلصت');m.onclick=()=>{wake();win(it,w)}}}
function lead(fn){ // three seconds to get in position
 const t0=Date.now();let b=0;tick(()=>{const l=3-(Date.now()-t0)/1000,m=$('#main');if(l<=0){clearTimer();bell();return fn()}const c=Math.ceil(l);if(c!=b){b=c;beep()}m.className='go ink';m.innerHTML=`<span>استعد</span><span class="n">${c}</span>`;m.onclick=()=>{clearTimer();mainUi()}})}
function rounds(it,w,t0){const cyc=w.work+w.off;let ph='';tick(()=>{const s=(Date.now()-t0)/1000,n=Math.floor(s/cyc),on=s%cyc<w.work,m=$('#main');if(n>=w.n||(n==w.n-1&&!on)){clearTimer();bell();return win(it,w)}const p=n+(on?'w':'r');if(p!=ph){if(ph){bell();buzz()}ph=p}const left=on?w.work-s%cyc:cyc-s%cyc;m.className='go '+(on?'hot':'ink');m.innerHTML=`<span>${on?'شغل':'راحة'} ${n+1} من ${w.n}</span><span class="n">${Math.ceil(left)}</span>`;m.onclick=()=>{clearTimer();mainUi()}})}
function paintScore(){const[a,b]=score(dayOf(date));if($('#sc')){$('#sc').textContent=a;$('#sh').textContent=b-a}}
function win(it,w){document.activeElement?.blur?.();setRow(it,w,{d:1});thud();buzz();paintScore();const bd=$('#board');bd.classList.remove('hit');void bd.offsetWidth;bd.classList.add('hit');rowsUi();fieldsUi();
 const its=items(dayOf(date)),left=it.rows.some(x=>!rowOf(it,x)?.d);
 if(its.every(x=>x.rows.every(y=>rowOf(x,y)?.d))){setVal('end',Date.now());return setTimeout(()=>go('win'),500)}
 if(!left){mainUi();return}
 const rest=it.rest??60;if(!rest)return setTimeout(()=>jump(it),450);
 countdown(rest,'ink','راحة',()=>jump(it),()=>jump(it));$('#alt').hidden=false;$('#alt').textContent='كمّل من غير راحة';$('#alt').onclick=()=>jump(it)}
function jump(it){clearTimer();const was=it.rows[sel].move;const i=it.rows.findIndex((x,ix)=>ix>sel&&!rowOf(it,x)?.d),j=i>=0?i:it.rows.findIndex(x=>!rowOf(it,x)?.d);if(j<0)return mainUi();sel=j;if(it.rows[sel].move!=was)render();else{rowsUi();fieldsUi();mainUi()}}

/* ---- the result ---- */
function winS(){const d=dayOf(date),[a,b]=score(d),l=Store.log(date),full=a==b;
 return `<section class="win ${full?'':'part'}"><h1>${full?'كسبت':a?'نتيجة دلوقتي':'لسه بدري'}</h1><div class="fin"><span class="n">${a}</span><small>مانا</small><span class="n" style="opacity:.45">${b-a}</span><small>فاضل</small></div>
 <p>${full?'كل نقطة في خطة النهارده بقت بتاعتك.':'اللي اتعمل اتحسب. ترجع تكمّل في أي وقت النهارده، أو تقفل على كده وده برضه يوم اتلعب.'}</p>
 <h3>المجهود كان كام من 10؟</h3><div class="eff">${Array.from({length:10},(_,i)=>`<button data-e="${i+1}" aria-pressed="${l.effort?.v==i+1}">${i+1}</button>`).join('')}</div>
 <div class="f"><label for="in-min">كام دقيقة في الجيم<input id="in-min" inputmode="numeric" placeholder="0" value="${esc(l.minutes?.v??'')}"></label></div>
 <h3><label for="note">كلمة للكورنر</label></h3><textarea id="note" maxlength="600" placeholder="حاجة حسّيت بيها، حاجة مش مفهومة"></textarea>
 <p>الصور والفيديوهات ابعتها في الشات.</p></section><div class="dock"><button class="go ink" id="home">الصالة</button></div>`}
function winOn(){const l=Store.log(date);if(score(dayOf(date)).reduce((x,y)=>x-y)==0){wake();bell()}
 app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{setVal('effort',+b.dataset.e);app.querySelectorAll('[data-e]').forEach(x=>x.setAttribute('aria-pressed',x==b));buzz()});
 $('#in-min').onchange=e=>{const v=parseInt(e.target.value.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)));if(v>0)setVal('minutes',v)};
 const n=$('#note');n.value=l.note?.v||'';let t;n.oninput=()=>{clearTimeout(t);t=setTimeout(()=>setVal('note',n.value),600)};n.onchange=()=>{clearTimeout(t);setVal('note',n.value)};$('#home').onclick=()=>go('home')}

/* ---- the library ---- */
const lib=()=>Object.entries(M).filter(([k,m])=>k!='hero'&&!m.lock);
function moves(){if(openMove){const m=M[openMove];return `<div style="padding:4px 14px"><button class="back" id="back">رجوع</button></div>${stageHtml(m)}<section class="info"><span class="en">${esc(m.en)}</span><span class="ar">${esc(m.ar)}</span><div class="how"><ul>${m.how.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>${m.miss?`<p class="miss"><b>الغلط:</b> ${esc(m.miss)}</p>`:''}</div></section><div class="dock">${tabs()}</div>`}
 return `<section class="page"><h1>الحركات</h1><input type="search" id="q" placeholder="دوّر باسم الحركة" aria-label="دوّر باسم الحركة"><div id="ml"></div></section><div class="dock">${tabs()}</div>`}
function movesOn(){if(openMove){stageOn(M[openMove]);$('#back').onclick=()=>{openMove=null;simple('moves')};return}
 const draw=()=>{const q=$('#q').value.trim().toLowerCase(),hit=lib().filter(([k,m])=>!q||(m.en+' '+m.ar).toLowerCase().includes(q));$('#ml').innerHTML=hit.map(([k,m])=>`<button class="mv" data-m="${k}"><span class="th"><canvas></canvas></span><span><b>${esc(m.en)}</b><span>${esc(m.ar)}</span></span></button>`).join('')+(hit.length?'':'<p class="brk">مفيش حركة بالاسم ده.</p>')+(q?'':`<h2 class="sec">لسه مقفولة</h2><p class="brk">بتتفتح بأرقامك، مش بالتاريخ.</p>${PLAN.locked.map(x=>`<div class="lk"><b><bdi>${esc(x)}</bdi></b><span>لسه مقفولة</span></div>`).join('')}`);
  $('#ml').querySelectorAll('.mv').forEach(b=>{b.onclick=()=>{openMove=b.dataset.m;simple('moves')};new Fig($('canvas',b),M[b.dataset.m],{still:1,pad:5})})};
 draw();$('#q').oninput=draw}

/* ---- his numbers ---- */
function series(){const out={};const names={};for(const d of allDays())for(const it of items(dayOf(d)))names[it.k]=names[it.k]||nm(it);
 for(const[dt,l]of Object.entries(Store.logs()))for(const[k,r]of Object.entries(l.rows||{})){if(!r.d&&!Object.keys(r).some(x=>unit[x]))continue;const i=k.lastIndexOf(':'),it=k.slice(0,i),rk=k.slice(i+1),sd=/^R/.test(rk)?'R':/^L/.test(rk)?'L':'x';if(/^w/.test(rk))continue;
  const f=r.kg!=null&&r.kg!==''?'kg':['reps','sec','cm','lvl'].find(z=>r[z]!=null&&r[z]!=='');if(!f)continue;const o=out[it]=out[it]||{n:names[it]||it,f,s:{}},s=o.s[sd]=o.s[sd]||{};const v=+r[f];if(s[dt]==null||v>s[dt].v)s[dt]={v,reps:r.reps}}
 return out}
function nums(){const S=series(),ks=Object.keys(S);const lab={R:'يمين',L:'شمال',x:'أحسن رقم'};
 return `<section class="page"><h1>أرقامي</h1><p class="sub brk">بتتقارن بنفسك بس. أحسن محاولة في اليوم.</p>${ks.length?ks.map(k=>{const o=S[k],tg=PLAN.targets[k],nx=tg&&tg.s.find(x=>x[0]>=today);return `<div class="pr"><div class="h"><b><bdi>${esc(o.n)}</bdi></b>${nx?`<small>هدف ${dm(nx[0])}: ${nx[1]} ${tg.u}${tg.side?' يمين':''}</small>`:''}</div><div class="v">${['R','L','x'].filter(s=>o.s[s]).map(s=>{const ds=Object.keys(o.s[s]).sort(),z=o.s[s][ds[ds.length-1]];return `<div class="${s=='R'?'r':s=='L'?'l':'r'}"><span class="n">${esc(z.v)}</span><small>${lab[s]} · ${unit[o.f]}${o.f=='kg'&&z.reps?' × '+esc(z.reps):''}</small></div>`}).join('')}</div>${line(o)}</div>`}).join(''):`<p class="brk" style="margin-top:24px;font-size:17px">أول رقم هيتسجّل هنا بعد ${esc(dayOf(date)?.name||'أول تمرينة')}.</p>`}
 <h2 class="sec">أهداف الجمعة الجاية</h2>${Object.values(PLAN.targets).map(t=>{const x=t.s.find(y=>y[0]>=today);return x?`<div class="lk"><b><bdi>${esc(t.l)}</bdi></b><span>${x[1]} ${t.u} · ${dm(x[0])}</span></div>`:''}).join('')}<p class="state" id="state"></p></section><div class="dock">${tabs()}</div>`}
function line(o){const ds=[...new Set(Object.values(o.s).flatMap(s=>Object.keys(s)))].sort();if(ds.length<2)return'';const vs=Object.values(o.s).flatMap(s=>Object.values(s).map(z=>z.v)),mn=Math.min(...vs),mx=Math.max(...vs),X=d=>6+ds.indexOf(d)/(ds.length-1)*308,Y=v=>62-(mx==mn?.5:(v-mn)/(mx-mn))*54;
 return `<svg viewBox="0 0 320 70" preserveAspectRatio="none" role="img" aria-label="تطوّر الرقم">${Object.entries(o.s).map(([s,p])=>{const q=Object.keys(p).sort(),c=s=='L'?'var(--red)':'var(--blue)';return `<polyline fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" points="${q.map(d=>X(d).toFixed(1)+','+Y(p[d].v).toFixed(1)).join(' ')}"/>`}).join('')}</svg>`}

/* ---- drawing the screen ---- */
function render(){live.forEach(s=>s.stop());const S={home:[home,homeOn],match:[match,matchOn],win:[winS,winOn],moves:[moves,movesOn],nums:[nums,state],door:[door,doorOn]}[screen];app.innerHTML=S[0]();S[1]();
 app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{openMove=null;simple(b.dataset.tab)})}
render();
let q=0;Store.on(()=>{clearTimeout(q);q=setTimeout(()=>{if(screen=='match'){if(!document.activeElement?.matches?.('input')){paintScore();rowsUi();if(!timer)mainUi()}}else if(screen=='home'){const d=dayOf(date);if(d&&$('.big.me')){const[a,b]=score(d);if($('.big.me').textContent!=a||Store.coach(date)&&!home._c){home._c=1;const y=scrollY;render();scrollTo(0,y)}}state()}else if(screen=='nums'){const y=scrollY;render();scrollTo(0,y)}},120)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cairo()!=today&&screen=='home')location.reload()});
window.Mana={render,go:simple,open:(i,s)=>{screen='match';openItem(i);if(s!=null)sel=s;render()},set date(d){date=d},get screen(){return screen}};
}
