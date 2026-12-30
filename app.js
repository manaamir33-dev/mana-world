/* app.js: the screens, laid over the film. Reads PLAN (what), M (how it moves), Store (his numbers). */
import {film,start,drag} from './film.js?v=1230172119';
const $=(s,r=document)=>r.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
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

/* ---- workout helpers ---- */
/* a day is one or two workouts. The first round is تمرينة 1, everything after it is تمرينة 2 (a day can say otherwise with round.p) */
const pOf=(r,ri)=>r.p??(ri?1:0);
const items=d=>d.rounds.flatMap((r,ri)=>r.items.map(it=>({...PLAN.clear(it),ri,r,p:pOf(r,ri)})));
const nParts=d=>1+Math.max(...d.rounds.map(pOf));
const partOf=(d,p)=>{const rs=d.rounds.filter((r,i)=>pOf(r,i)==p);return{name:rs[0]?.name,min:rs.reduce((a,r)=>a+(r.min||0),0),brk:rs[0]?.brk,...(d.parts?.[p]||{}),its:items(d).filter(i=>i.p==p)}};
const pName=(d,p)=>nParts(d)>1?'تمرينة '+(p+1):'';
const groups=its=>its.reduce((o,i)=>{const n=i.g||i.r.name,l=o[o.length-1];l&&l.n==n?l.its.push(i):o.push({n,its:[i]});return o},[]);
const rowOf=(it,rw,dt=date)=>Store.log(dt).rows[it.k+':'+rw.k];
const score=(d,dt=date,p=null)=>{let a=0,b=0;for(const it of items(d))if(p==null||it.p==p)for(const w of it.rows){b++;if(rowOf(it,w,dt)?.d)a++}return[a,b]};
const nm=it=>it.title||M[it.move]?.en||'';
const unit={kg:'كجم',reps:'عدّة',sec:'ثانية',cm:'سم',lvl:'مستوى',bpm:'نبضة'};
const setRow=(it,rw,o)=>Store.put(date,l=>{const k=it.k+':'+rw.k;l.rows[k]={...(l.rows[k]||{}),...o,t:Date.now()}});
const setVal=(k,v)=>Store.put(date,l=>{l[k]={v,t:Date.now()}});


/* ---- pictures of the buttons ---- */
const ic={x:'<svg viewBox="0 0 20 20"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11"/></svg>',pause:'<svg viewBox="0 0 20 20"><path d="M7 4.500v11M13 4.500v11"/></svg>',play:'<svg viewBox="0 0 20 20"><path class="f" d="M6.500 4.200v11.600l9-5.800z"/></svg>',back:'<svg viewBox="0 0 20 20"><path d="M7.500 4l6 6-6 6"/></svg>'};

/* ---- moving between screens: the words leave, the light goes down, the next one comes up ---- */
let screen='home',cur=0,sel=0,part=0,timer=null,openMove=null,bad=false;
const show=(fn)=>{clearTimer();const done=()=>{fn&&fn();render();scrollTo(0,0);app.classList.remove('off')};if(still||app.classList.contains('off'))return done();app.classList.add('off');setTimeout(done,170)};
const go=(s,fn)=>show(()=>{screen=s;bad=false;fn&&fn()}),simple=s=>go(s);
const tabs=()=>`<nav class="tabs">${[['home','الماتش'],['moves','الحركات'],['nums','أرقامي']].map(([k,t])=>`<button data-tab="${k}" aria-current="${screen==k}">${t}</button>`).join('')}</nav>`;
/* the film takes the room the words leave */
let topEl=null;
function fit(min=.33,first=true){const g=$('#grab');if(!g)return;const vh=innerHeight,dock=$('.dock')?.offsetHeight||0,fold=$('#fold')?.offsetHeight||0,sp=Math.max(vh*min,vh-dock-fold);g.style.height=sp+'px';const cv=$('#film'),H=cv?.clientHeight||vh,tp=($('.top')?.getBoundingClientRect().bottom||90)+(screen=='home'?14:10);
 film.ins=()=>screen=='home'?{l:.05,r:.05,t:tp/H,b:1-(sp-10)/H}:{l:.07,r:.07,t:(tp+6+(document.body.classList.contains('timing')?74:0))/H,b:1-(sp-22)/H};film.reframe(first)}
addEventListener('resize',()=>fit());
addEventListener('scroll',()=>{const g=$('#grab');film.visible=!!g&&scrollY<g.offsetHeight;document.body.classList.toggle('down',scrollY>40)},{passive:true});
const bar=(a,b)=>`<div class="bar"><span class="n" id="ba">${a}</span><i class="dot b"></i><span class="t"><i id="bt" style="width:${b?a/b*100:0}%"></i></span><i class="dot"></i><span class="n he" id="bb">${b-a}</span></div>`;
const len=m=>!m?'':[Math.floor(m/60)?(['','ساعة','ساعتين','3 ساعات'][Math.floor(m/60)]||Math.floor(m/60)+' ساعات'):'',m%60==30?'نص':m%60==15?'ربع':m%60?m%60+' دقيقة':''].filter(Boolean).join(' و');
const nR=n=>['','جولة واحدة','جولتين'][n]||n+' جولات';

/* ---- home: he is in the air, today's workouts are two cards under him ---- */
const nIt=n=>n==1?'حركة واحدة':n==2?'حركتين':n<11?n+' حركات':n+' حركة';
const nextPart=d=>{for(let p=0;p<nParts(d);p++){const[a,b]=score(d,date,p);if(a<b)return p}return -1};
function card(d,p,np){const w=partOf(d,p),[a,b]=score(d,date,p),done=a==b;
 return `${p&&w.brk?`<p class="brk">${esc(w.brk)}</p>`:''}<div class="wk${p==np?' up':''}"><div class="wr"><div class="wt"><span class="wn">${pName(d,p)||'النهارده'}</span><b>${esc(w.name)}</b><span class="wm">${w.min} دقيقة، ${nIt(w.its.length)}</span></div><button class="st" data-start="${p}">${done?'النتيجة':a?'كمّل':'ابدأ'}</button></div><p class="wy">${done?'كسبتها':esc(w.why||'')}</p><span class="t"><i style="width:${b?a/b*100:0}%"></i></span></div>`}
function home(){
 const d=dayOf(date);if(!d)return `<header class="top"><span class="brand">مانا العالمي</span></header><section class="page"><p class="meta">التمارين بتتجهز.</p></section>`;
 const c=Store.coach(date)||{},cue=c.cue||d.cue,shoot=c.shoot||d.shoot||[],all=items(d),n=nParts(d),np=nextPart(d),ps=[...Array(n).keys()];
 return `<header class="top"><span class="brand">مانا العالمي</span><span class="when">${esc(wd(date))} ${+date.split('-')[2]} ${['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][+date.split('-')[1]-1]}</span></header>
 <div id="grab" class="grab"></div><div class="over"><section class="sheet hs" id="fold"><h1>${n>1?(date==today?"النهارده تمرينتين":"تمرينتين"):esc(d.name)}</h1>${ps.map(p=>card(d,p,np)).join('')}</section></div>
 <section class="page under">
  ${Store.site()&&!Store.signed()?'<button class="key" id="key"><b>ادخل بالكود</b><span>عشان أرقامك تتحفظ على حسابك</span></button>':''}
  ${cue||c.note?`<div class="corner"><h2>من الكورنر</h2>${cue?`<p>${esc(cue)}</p>`:''}${c.note?`<p>${esc(c.note)}</p>`:''}${c.effort||d.effort?`<p class="soft">المجهود: ${esc(c.effort||d.effort)}</p>`:''}</div>`:''}
  ${shoot.length?`<div class="corner"><h2>صوّر النهارده</h2><ul>${shoot.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>`:''}
  ${ps.map(p=>{const w=partOf(d,p);return `<details class="dl"${p==(np<0?0:np)?' open':''}><summary><span>${n>1?'حركات '+pName(d,p):'حركات النهارده'}</span><i></i></summary>${groups(w.its).map(g=>`<h3>${esc(g.n)}</h3>${g.its.map(i=>{const ix=all.findIndex(q=>q.k==i.k&&q.ri==i.ri),dd=i.rows.filter(w=>rowOf(i,w)?.d).length;return `<button class="it ${dd==i.rows.length?'done':''}" data-i="${ix}"><span class="t"><bdi class="en">${esc(nm(i))}</bdi><span>${esc(i.dose)}</span></span><span class="pips">${i.rows.map(w=>`<i class="${rowOf(i,w)?.d?'on':''}"></i>`).join('')}</span></button>`}).join('')}`).join('')}</details>`}).join('')}
  <div class="days">${allDays().map(x=>`<button data-day="${x}" aria-current="${x==date}"><span>${wd(x)}</span><b class="n">${+x.split('-')[2]}</b></button>`).join('')}</div>
  <p class="state" id="state"></p></section>
 <div class="dock slim">${tabs()}</div>`}
function homeOn(){const d=dayOf(date);film.show('hero',M.hero,{hero:1,cam:[150,3],keep:1});if(!d)return;
 if($('#key'))$('#key').onclick=()=>go('door');
 app.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{const p=+b.dataset.start;wake();const i=items(d).findIndex(it=>it.p==p&&it.rows.some(w=>!rowOf(it,w)?.d));if(i<0)return go('win',()=>{part=p});bell();go('match',()=>openItem(i))});
 app.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{wake();go('match',()=>openItem(+b.dataset.i))});
 app.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>show(()=>{date=b.dataset.day}));{const s=$('.days'),c=s?.querySelector('[aria-current=true]');if(c)s.scrollLeft+=c.getBoundingClientRect().left+c.offsetWidth/2-s.getBoundingClientRect().left-s.clientWidth/2}state();fit(.34);drag($('#grab'))}
function state(){const s=$('#state');if(!s)return;const out=Store.site()&&!Store.signed();s.innerHTML=(Store.state()=='synced'?'أرقامك محفوظة على حسابك.':Store.site()&&Store.signed()?'أرقامك على الموبايل، وهتتحفظ على حسابك أول ما النت يرجع.':'أرقامك محفوظة على الموبايل ده بس.')+(Store.site()?` <button class="lnk" id="acc">${out?'ادخل بالكود':'اخرج من الموبايل ده'}</button>`:'');
 if($('#acc'))$('#acc').onclick=()=>out?go('door'):Store.leave().then(render)}

/* ---- his own code ---- */
const topBack=t=>`<header class="top"><button class="ib" id="back" aria-label="رجوع">${ic.back}</button><span class="brand">${t||''}</span><span class="pos"></span></header>`;
const door=()=>`${topBack()}<section class="page mid"><h1>الكود</h1><p class="meta">بتكتبه مرة واحدة على الموبايل ده، وأرقامك تفضل معاك.</p><form id="cf"><input class="code n" id="code" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="الكود"><p id="cm" class="soft" role="status"></p><button class="go" id="cg">ادخل</button></form></section>`;
function doorOn(){$('#back').onclick=()=>go('home');$('#code').focus();$('#cf').onsubmit=async e=>{e.preventDefault();const v=$('#code').value.trim();if(!v)return;wake();$('#cg').disabled=true;$('#cm').textContent='ثانية…';let r='net';try{r=await Store.enter(v)}catch(x){}if(!$('#cg'))return;$('#cg').disabled=false;if(r=='ok'){bell();buzz();return go('home')}$('#cm').textContent={no:'الكود مش مظبوط. راجعه وجرّب تاني.',wait:'محاولات كتير غلط. استنى 10 دقايق وجرّب.',net:'النت مش واصل. جرّب تاني.'}[r]}}

/* ---- the match ---- */
const inPart=()=>{const its=items(dayOf(date));return{its,ix:its.map((it,i)=>it.p==part?i:-1).filter(i=>i>=0)}};
function openItem(i){cur=i;const it=items(dayOf(date))[i];part=it.p;sel=Math.max(0,it.rows.findIndex(w=>!rowOf(it,w)?.d))}
const strip=mv=>`<div class="strip"><button class="ib" id="pp" aria-label="وقّف الحركة أو شغّلها">${film.play?ic.pause:ic.play}</button><div class="mid"><p class="cap" id="cap"></p><div class="beats" id="beats">${beatsOf(mv).map(()=>'<i></i>').join('')}</div></div><button class="ib n" id="slow" aria-pressed="${film.speed!=1}" aria-label="حركة بطيئة"><bdi>½×</bdi></button></div>`;
const beatsOf=mv=>(bad&&mv.bad?{...mv,...mv.bad}:mv).k;
const more=(mv,it)=>`<section class="page under how">${mv?`${mv.wait?'':`<h2>إزاي</h2><ul>${mv.how.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>`}${mv.miss?`<h2>الغلط</h2><p class="miss">${esc(mv.miss)}</p>`:''}`:''}${it?.why?`<h2>ليه</h2><p>${esc(it.why)}</p>`:''}</section>`;
const wrong=mv=>mv?.bad&&!mv.wait?`<button class="wrong" id="wrong"><i></i><span>${bad?'الصح':'الغلط'}</span></button>`:'';
function match(){const d=dayOf(date),its=items(d),it=its[cur],[a,b]=score(d,date,part),rw=it.rows[sel],mv=M[rw.move||it.move],{ix}=inPart(),grp=[pName(d,part),it.g||it.r.name].filter(Boolean).join('، ');
 return `<header class="top"><button class="ib" id="exit" aria-label="خروج">${ic.x}</button><div class="score n" id="board"><div><b id="sc">${a}</b><i></i></div><div class="he"><b id="sh">${b-a}</b><i></i></div></div><span class="pos n"><bdi>${ix.indexOf(cur)+1}/${ix.length}</bdi></span></header>
 <div class="clock n" id="clock" aria-hidden="true"></div>${wrong(mv)}
 <div id="grab" class="grab"></div><div class="over"><div id="fold">${mv&&!mv.wait?strip(mv):''}
 <section class="sheet"><p class="grp">${esc(grp)}</p><div class="name">${mv?`<span class="en">${esc(mv.en)}</span><span class="ar">${esc(mv.ar)}</span>`:`<span class="ar big">${esc(nm(it))}</span>`}</div>
  <p class="dose" id="dose"></p>${mv?.wait?waiting(mv):''}
  <div class="set"><div class="rows" id="rows"></div><div id="fields"></div></div><div class="marks" id="marks"></div></section></div></div>
 ${more(mv,it)}
 <div class="dock"><button class="go" id="main"></button><div class="go2"><button id="prev">اللي قبلها</button><button id="alt" hidden></button><button id="next">التالي</button></div></div>`}
const doseUi=()=>{const it=items(dayOf(date))[cur],w=it.rows[sel];$('#dose').innerHTML=esc(w.d||it.dose)+(it.film?'<span class="film">صوّر دي وابعتها في الشات</span>':'')};
/* a movement whose picture he has not said is right yet: words only */
const waiting=mv=>`<ul class="say">${mv.how.map(h=>`<li>${esc(h)}</li>`).join('')}</ul><p class="soft">الصورة هترجع أول ما تأكد إن شكلها صح.</p>`;
function stageOn(mv,key){if(!mv||mv.wait){film.visible=false;document.body.classList.add('flat');return}
 const put=()=>{film.show(key,mv,{bad});let last=-1,lt='';film.onsay=J=>{const c=$('#cap');if(!c)return;const t=bad?'غلط: '+(mv.miss||'').split('.')[0]:J.say||'';if(t!==lt){lt=t;c.textContent=t}if(J.i!==last){last=J.i;$('#beats')?.querySelectorAll('i').forEach((x,n)=>x.classList.toggle('on',n<=J.i))}};document.body.classList.toggle('bad',bad)};
 const tg=()=>{film.play=!film.play;$('#pp').innerHTML=film.play?ic.pause:ic.play};
 put();fit();$('#pp').onclick=tg;$('#slow').onclick=e=>{film.speed=film.speed==1?.4:1;e.currentTarget.setAttribute('aria-pressed',film.speed!=1)};drag($('#grab'),tg);
 if($('#wrong'))$('#wrong').onclick=()=>{bad=!bad;$('#wrong span').textContent=bad?'الصح':'الغلط';$('#beats').innerHTML=beatsOf(mv).map(()=>'<i></i>').join('');put()}}
function matchOn(){const its=items(dayOf(date)),it=its[cur],rw=it.rows[sel],k=rw.move||it.move;
 $('#exit').onclick=()=>go('home');const{ix}=inPart(),at=ix.indexOf(cur);$('#prev').onclick=()=>{if(at>0)step(ix[at-1])};$('#next').onclick=()=>next();$('#prev').disabled=!at;
 doseUi();rowsUi();fieldsUi();mainUi();stageOn(M[k],k);fit()}
const step=i=>show(()=>{bad=false;openItem(i)});
function next(){const{ix}=inPart(),at=ix.indexOf(cur);if(at<ix.length-1)step(ix[at+1]);else go('win')}
function rowsUi(){const it=items(dayOf(date))[cur];$('#rows').className='rows'+(it.rows.length>4?' six':'');$('#rows').innerHTML=it.rows.length<2?'':it.rows.map((w,i)=>{const r=rowOf(it,w),v=r&&(w.f||[]).map(f=>r[f]).filter(x=>x!=null&&x!=='').join('×')||r?.mark;return `<button data-r="${i}" class="${i==sel?'on':''} ${r?.d?'done':''}">${esc(w.l)}${v?`<span class="n">${esc(v)}</span>`:''}</button>`}).join('');
 $('#rows').querySelectorAll('button').forEach(b=>b.onclick=()=>pick(it,+b.dataset.r))}
function pick(it,i){clearTimer();const was=it.rows[sel].move;sel=i;if(it.rows[sel].move!=was)show();else{doseUi();rowsUi();fieldsUi();mainUi()}}
function fieldsUi(){const it=items(dayOf(date))[cur],w=it.rows[sel],r=rowOf(it,w)||{},box=$('#fields');$('#marks').innerHTML='';if(!w.f){box.innerHTML='';return}
 box.innerHTML=`<div class="line">${w.f.map(f=>{const la=[it.k,'t.'+it.k].flatMap(k=>[w.k,'s2','s1']/* a lift also looks at its own test */.map(z=>Store.last(k,z,f,date))).find(Boolean);return `<label class="fld" for="in-${f}"><input class="n" id="in-${f}" data-f="${f}" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="0"><span>${unit[f]}</span></label>${la?`<button type="button" class="last" data-l="${f}">آخر مرة <bdi class="n">${esc(la.v)}</bdi></button>`:''}`}).join('')}</div>`;
 if(w.f[0]=='cm'&&!it.nomark){const mk=['الركبة','السرّة','الصدر'];$('#marks').innerHTML='<span>أو وصلت لـ</span>'+mk.map(x=>`<button aria-pressed="${r.mark==x}">${x}</button>`).join('');$('#marks').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{setRow(it,w,{mark:rowOf(it,w)?.mark==mk[i]?'':mk[i]});fieldsUi();rowsUi()})}
 box.querySelectorAll('input').forEach(i=>{i.value=r[i.dataset.f]??'';let tm;i.oninput=()=>{i.value=i.value.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[٫,،]/g,'.').replace(/[^\d.]/g,'').slice(0,6);clearTimeout(tm);tm=setTimeout(()=>save(i),400)};i.onchange=()=>{clearTimeout(tm);save(i)};i.onkeydown=e=>{if(e.key=='Enter')i.blur()}});
 const save=i=>{const v=i.value===''?'':+i.value;if(v===(rowOf(it,w)||{})[i.dataset.f]||(v===''&&!rowOf(it,w)))return;if(Number.isNaN(v))return;setRow(it,w,{[i.dataset.f]:v});rowsUi()};
 box.querySelectorAll('.last').forEach(b=>b.onclick=()=>{const i=$('#in-'+b.dataset.l);i.value=Store.last(it.k,w.k,b.dataset.l,date).v;save(i)})}

/* the one big button; the time itself stands big on the film */
const skipLabel=(c,l)=>c=='ink'?'كمّل':l;

function clearTimer(){if(timer){clearInterval(timer.id);timer=null}const c=$('#clock');if(c)c.textContent='';document.body.classList.remove('timing');film.settle?.()}
const clock=(t,cls='')=>{const c=$('#clock');if(c){if(c.textContent!==t)c.textContent=t;c.className='clock n '+cls;if(!document.body.classList.contains('timing')){document.body.classList.add('timing');film.settle?.()}}};
const mmss=s=>s>=60?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:String(Math.ceil(s));
function tick(fn){clearTimer();timer={id:setInterval(fn,200)};fn()}
function countdown(sec,cls,label,end,skip){const t0=Date.now();let lastB=0;tick(()=>{const left=sec-(Date.now()-t0)/1000,m=$('#main');if(!m)return clearTimer();if(left<=0){clearTimer();bell();buzz();return end()}const c=Math.ceil(left);if(c<=3&&c!=lastB){lastB=c;beep()}m.className='go '+cls;clock(mmss(left),cls);m.innerHTML=`<span>${skipLabel(cls,label)}</span>`;m.onclick=()=>{clearTimer();skip()}})}
function mainUi(){const its=items(dayOf(date)),it=its[cur],w=it.rows[sel],r=rowOf(it,w),m=$('#main'),alt=$('#alt');alt.hidden=true;const{ix}=inPart(),nx=its[ix[ix.indexOf(cur)+1]];$('#next').innerHTML=nx?`<span>التالي</span><bdi>${esc(nm(nx))}</bdi>`:'<span>النتيجة</span>';
 const left=it.rows.some(x=>!rowOf(it,x)?.d);
 if(r?.d){if(!left){m.className='go ink';m.innerHTML=nx?'<span>التالي</span>':'<span>النتيجة</span>';m.onclick=next}else{m.className='go ink';m.innerHTML='<span>اللي بعدها</span>';m.onclick=()=>jump(it)}
  alt.hidden=false;alt.textContent='شيل العلامة';alt.onclick=()=>{setRow(it,w,{d:0});paintScore();rowsUi();mainUi()};return}
 const plain=t=>{m.className='go';m.innerHTML=`<span>${t}</span>`};
 const manual=(t='خلصت من غير تايمر')=>{alt.hidden=false;alt.textContent=t;alt.onclick=()=>{clearTimer();win(it,w)}};
 if(w.f?.[0]=='sec'){plain('ابدأ العدّ');manual('خلصت، سجّل بإيدك');m.onclick=()=>{wake();lead(()=>{const t0=Date.now();let said=0;tick(()=>{const s=(Date.now()-t0)/1000;if(Math.floor(s/5)>said){said=Math.floor(s/5);beep()}const fin=()=>{clearTimer();const v=Math.round((Date.now()-t0)/100)/10;setRow(it,w,{sec:w.max?Math.min(w.max,v):v});win(it,w)};if(w.max&&s>=w.max){bell();return fin()}m.className='go hot';clock(s.toFixed(1),'hot');m.innerHTML='<span>وقّف</span>';m.onclick=fin})})}}
 else if(w.hold){plain(`ابدأ ${w.hold} ثانية`);manual();m.onclick=()=>{wake();lead(()=>countdown(w.hold,'hot','خلصت',()=>win(it,w),()=>win(it,w)))}}
 else if(w.min){plain(`ابدأ ${w.min} ${w.min>10?"دقيقة":"دقايق"}`);manual();m.onclick=()=>{wake();bell();countdown(w.min*60,'hot','خلصت',()=>win(it,w),()=>win(it,w))}}
 else if(w.work){plain(w.work>90?`ابدأ ${w.n} × ${w.work/60} دقايق`:`ابدأ ${w.n} × ${w.work}/${w.off}`);manual();m.onclick=()=>{wake();bell();rounds(it,w,Date.now())}}
 else{plain(it.rows.length>1&&it.move?'خلصت دي':'خلصت');m.onclick=()=>{wake();win(it,w)}}}
function lead(fn){ // three seconds to get in position
 const t0=Date.now();let b=0;tick(()=>{const l=3-(Date.now()-t0)/1000,m=$('#main');if(l<=0){clearTimer();bell();return fn()}const c=Math.ceil(l);if(c!=b){b=c;beep()}m.className='go ink';clock(String(c));m.innerHTML='<span>استعد</span>';m.onclick=()=>{clearTimer();mainUi()}})}
function rounds(it,w,t0){const cyc=w.work+w.off;let ph='';tick(()=>{const s=(Date.now()-t0)/1000,n=Math.floor(s/cyc),on=s%cyc<w.work,m=$('#main');if(n>=w.n||(n==w.n-1&&!on)){clearTimer();bell();return win(it,w)}const p=n+(on?'w':'r');if(p!=ph){if(ph){bell();buzz()}ph=p}const left=on?w.work-s%cyc:cyc-s%cyc;m.className='go '+(on?'hot':'ink');clock(w.work>90?mmss(Math.ceil(left)):String(Math.ceil(left)),on?'hot':'ink');m.innerHTML=`<span>${on?'شغل':'راحة'} ${n+1} من ${w.n}</span>`;m.onclick=()=>{clearTimer();mainUi()}})}
function paintScore(){const[a,b]=score(dayOf(date),date,part);if($('#sc')){$('#sc').textContent=a;$('#sh').textContent=b-a}}
function win(it,w){document.activeElement?.blur?.();setRow(it,w,{d:1});thud();buzz();paintScore();film.flash();const bd=$('#board');bd.classList.remove('hit');void bd.offsetWidth;bd.classList.add('hit');rowsUi();fieldsUi();
 const its=items(dayOf(date)),left=it.rows.some(x=>!rowOf(it,x)?.d);
 if(its.every(x=>x.rows.every(y=>rowOf(x,y)?.d)))setVal('end',Date.now());
 if(its.every(x=>x.p!=part||x.rows.every(y=>rowOf(x,y)?.d))){return setTimeout(()=>go('win'),500)}
 if(!left){mainUi();return}
 const rest=w.rest??it.rest??60;if(!rest)return setTimeout(()=>jump(it),450);
 countdown(rest,'ink','راحة',()=>jump(it),()=>jump(it));$('#alt').hidden=false;$('#alt').textContent='راحة';$('#alt').onclick=null}
function jump(it){clearTimer();const was=it.rows[sel].move;const i=it.rows.findIndex((x,ix)=>ix>sel&&!rowOf(it,x)?.d),j=i>=0?i:it.rows.findIndex(x=>!rowOf(it,x)?.d);if(j<0)return mainUi();sel=j;if(it.rows[sel].move!=was)show();else{doseUi();rowsUi();fieldsUi();mainUi()}}

/* ---- the result ---- */
const about=()=>Store.log(date).rows['part:'+(part+1)]||{}; // effort and minutes of this workout
const setAbout=o=>{Store.put(date,l=>{const k='part:'+(part+1);l.rows[k]={...(l.rows[k]||{}),...o,t:Date.now()}});if(!part)for(const k in o)setVal(k,o[k])};
function winS(){const d=dayOf(date),[a,b]=score(d,date,part),l=Store.log(date),w=about(),full=a==b,nm_=pName(d,part),nx=part+1<nParts(d)?partOf(d,part+1):null;
 return `${topBack(nm_)}<div id="grab" class="grab"></div><div class="over"><section class="sheet" id="fold"><h1 class="huge">${full?'كسبت':a?'لحد دلوقتي':'لسه بدري'}</h1>${bar(a,b)}<p class="meta" style="margin-top:14px">${full?(nm_?`${nm_} خلصت. `:'')+(nx?`${esc(nx.brk||'')}، وبعدها تمرينة ${part+2}: ${esc(nx.name)}.`:'كل نقطة بقت بتاعتك.'):'اللي اتعمل اتحسب، والباقي مستنيك النهارده.'}</p></section></div>
 <section class="page under"><h2>${nm_||'التمرينة'} كانت كام من 10؟</h2><div class="eff n">${Array.from({length:10},(_,i)=>`<button data-e="${i+1}" aria-pressed="${w.effort==i+1}">${i+1}</button>`).join('')}</div>
 <h2>خدت كام دقيقة؟</h2><div class="line"><label class="fld" for="in-min"><input class="n" id="in-min" inputmode="numeric" placeholder="0" value="${esc(w.minutes??'')}"><span>دقيقة</span></label></div>
 <h2><label for="note">كلمة للكورنر</label></h2><textarea id="note" maxlength="600" placeholder="حاجة حسّيت بيها، حاجة مش مفهومة"></textarea>
 <p class="soft">الصور والفيديوهات ابعتها في الشات.</p></section><div class="dock"><button class="go" id="home">تمام</button></div>`}
function winOn(){const l=Store.log(date),full=score(dayOf(date),date,part).reduce((x,y)=>x-y)==0;film.show('hero',M.hero,{hero:1,cam:[150,3],keep:1});fit(.5);if(full){wake();bell();setTimeout(()=>film.flash(),500)}
 $('#back').onclick=()=>go('home');
 app.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{setAbout({effort:+b.dataset.e});app.querySelectorAll('[data-e]').forEach(x=>x.setAttribute('aria-pressed',x==b));buzz()});
 $('#in-min').onchange=e=>{const v=parseInt(e.target.value.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)));if(v>0)setAbout({minutes:v})};
 const n=$('#note');n.value=l.note?.v||'';let t;n.oninput=()=>{clearTimeout(t);t=setTimeout(()=>setVal('note',n.value),600)};n.onchange=()=>{clearTimeout(t);setVal('note',n.value)};$('#home').onclick=()=>go('home')}

/* ---- the library ---- */
const used=()=>new Set(allDays().flatMap(d=>items(dayOf(d))).flatMap(i=>[i.move,...i.rows.map(r=>r.move)]));
const lib=()=>{const u=used();return Object.entries(M).filter(([k,m])=>u.has(k)&&!m.wait)};const shots=new Map();
function moves(){if(openMove){const m=M[openMove];return `${topBack()}${wrong(m)}<div id="grab" class="grab"></div><div class="over"><div id="fold">${strip(m)}<section class="sheet"><div class="name"><span class="en">${esc(m.en)}</span><span class="ar">${esc(m.ar)}</span></div></section></div></div>${more(m)}<div class="dock">${tabs()}</div>`}
 return `<header class="top solid"><span class="brand">الحركات</span></header><section class="page list"><input type="search" id="q" placeholder="دوّر باسم الحركة" aria-label="دوّر باسم الحركة"><div id="ml"></div></section><div class="dock">${tabs()}</div>`}
function movesOn(){if(openMove){stageOn(M[openMove],openMove);$('#back').onclick=()=>{openMove=null;simple('moves')};return}
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);queue.push(e.target);pump()}}),{rootMargin:'200px'}),queue=[];let busy=0;
 const pump=()=>{if(busy||!queue.length)return;busy=1;setTimeout(()=>{busy=0;if(!film.ready){return setTimeout(pump,200)}const el=queue.shift();if(el?.isConnected&&screen=='moves'&&!openMove){const k=el.dataset.t;let c=shots.get(k);if(!c){c=film.snap(k,M[k],104,104);if(c)shots.set(k,c)}if(c){el.replaceChildren(c);c.className='in'}}pump()},16)};
 const draw=()=>{const q=$('#q').value.trim().toLowerCase(),hit=lib().filter(([k,m])=>!q||(m.en+' '+m.ar).toLowerCase().includes(q));$('#ml').innerHTML=hit.map(([k,m])=>`<button class="mv" data-m="${k}"><span class="th" data-t="${k}"></span><span class="t"><bdi class="en">${esc(m.en)}</bdi><span>${esc(m.ar)}</span></span></button>`).join('')+(hit.length?'':'<p class="soft">مفيش حركة بالاسم ده.</p>')+(q?'':`<h2>لسه مقفولة</h2><p class="soft">بتتفتح بأرقامك، مش بالتاريخ.</p>${PLAN.locked.map(x=>`<div class="lk"><bdi class="en">${esc(x)}</bdi></div>`).join('')}`);
  $('#ml').querySelectorAll('.mv').forEach(b=>{b.onclick=()=>show(()=>{openMove=b.dataset.m;bad=false})});$('#ml').querySelectorAll('.th').forEach(t=>io.observe(t))};
 draw();$('#q').oninput=draw}

/* ---- his numbers ---- */
function series(){const out={};const names={};for(const d of allDays())for(const it of items(dayOf(d)))names[it.k]=names[it.k]||nm(it);
 for(const[dt,l]of Object.entries(Store.logs()))for(const[k,r]of Object.entries(l.rows||{})){if(!r.d&&!Object.keys(r).some(x=>unit[x]))continue;const i=k.lastIndexOf(':'),it=k.slice(0,i),rk=k.slice(i+1),sd=/^R/.test(rk)?'R':/^L/.test(rk)?'L':'x';if(/^(w|b[RL])/.test(rk))continue;/* warm-ups, and a leg pulled by a belt */
  const f=r.kg!=null&&r.kg!==''?'kg':['reps','sec','cm','bpm','lvl'].find(z=>r[z]!=null&&r[z]!=='');if(!f)continue;const o=out[it]=out[it]||{n:names[it]||it,f,s:{}},s=o.s[sd]=o.s[sd]||{};const v=+r[f],low=f=='bpm'||it=='t.fallout';/* lower is better */if(s[dt]==null||(low?v<s[dt].v:v>s[dt].v))s[dt]={v,reps:r.reps}}
 return out}
function nums(){const S=series(),ks=Object.keys(S);const lab={R:'يمين',L:'شمال',x:'أحسن رقم'};
 return `<header class="top solid"><span class="brand">أرقامي</span></header><section class="page list">${ks.length?`<p class="soft">بتتقارن بنفسك بس. أحسن محاولة في اليوم.</p>`+ks.map(k=>{const o=S[k],tg=PLAN.targets[k],nx=tg&&tg.s.find(x=>x[0]>=today);return `<div class="pr"><bdi class="en">${esc(o.n)}</bdi><div class="v">${['R','L','x'].filter(s=>o.s[s]).map(s=>{const ds=Object.keys(o.s[s]).sort(),z=o.s[s][ds[ds.length-1]];return `<div><span class="n">${esc(z.v)}</span><small>${lab[s]}، ${unit[o.f]}${o.f=='kg'&&z.reps?' × '+esc(z.reps):''}</small></div>`}).join('')}</div>${line(o)}${nx?`<small>هدف ${dm(nx[0])}: ${nx[1]} ${tg.u}${tg.side?' يمين':''}</small>`:''}</div>`}).join(''):`<h1>لسه فاضية</h1><p class="meta">أول رقم هيتسجّل هنا بعد ${esc(dayOf(date)?.name||'أول تمرينة')}.</p>`}
 <h2>أهداف الجمعة الجاية</h2>${Object.values(PLAN.targets).map(t=>{const x=t.s.find(y=>y[0]>=today);return x?`<div class="lk"><bdi class="en">${esc(t.l)}</bdi><span><b class="n">${x[1]}</b> ${t.u}</span></div>`:''}).join('')}<p class="state" id="state"></p></section><div class="dock">${tabs()}</div>`}
function line(o){const ds=[...new Set(Object.values(o.s).flatMap(s=>Object.keys(s)))].sort();if(ds.length<2)return'';const vs=Object.values(o.s).flatMap(s=>Object.values(s).map(z=>z.v)),mn=Math.min(...vs),mx=Math.max(...vs),X=d=>6+ds.indexOf(d)/(ds.length-1)*308,Y=v=>62-(mx==mn?.5:(v-mn)/(mx-mn))*54;
 return `<svg viewBox="0 0 320 70" preserveAspectRatio="none" role="img" aria-label="تطوّر الرقم">${Object.entries(o.s).map(([s,p])=>{const q=Object.keys(p).sort(),c=s=='L'?'var(--red)':'var(--blue)';return `<polyline fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" points="${q.map(d=>X(d).toFixed(1)+','+Y(p[d].v).toFixed(1)).join(' ')}"/>`}).join('')}</svg>`}

/* ---- drawing the screen ---- */
function render(){const S={home:[home,homeOn],match:[match,matchOn],win:[winS,winOn],moves:[moves,movesOn],nums:[nums,state],door:[door,doorOn]}[screen];film.onsay=null;film.visible=true;const flat=screen=='nums'||screen=='door'||screen=='moves'&&!openMove;document.body.className=flat?'flat':'';if(flat)film.visible=false;app.innerHTML=S[0]();S[1]();
 app.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{openMove=null;simple(b.dataset.tab)})}
render();start($('#film'));document.fonts?.ready.then(()=>fit(screen=='home'?.34:.33));
let q=0;Store.on(()=>{clearTimeout(q);q=setTimeout(()=>{if(screen=='match'){if(!document.activeElement?.matches?.('input')){paintScore();rowsUi();if(!timer)mainUi()}}else if(screen=='home'){const d=dayOf(date);if(d&&$('.wk')){const a=score(d)[0];if(home._a!=a||Store.coach(date)&&!home._c||!!$('#key')==Store.signed()&&Store.site()){home._c=1;home._a=a;const y=scrollY;render();scrollTo(0,y)}}state()}else if(screen=='nums'){const y=scrollY;render();scrollTo(0,y)}},120)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cairo()!=today&&screen=='home')location.reload()});
if('serviceWorker'in navigator&&/github\.io$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
window.Mana={film,render,go:simple,open:(i,s)=>{screen='match';bad=false;openItem(i);if(s!=null)sel=s;render()},openMove:k=>{screen='moves';openMove=k;render()},set date(d){date=d},get screen(){return screen}};
