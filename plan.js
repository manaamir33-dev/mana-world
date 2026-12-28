/* plan.js: the workouts, as data. Nothing here draws anything. Format: README.md */
const PLAN=(()=>{
const R='يمين',L='شمال';
const both=(o={})=>[{k:'R',l:R,...o},{k:'L',l:L,...o}];
const tries=(r,l,o={})=>[...Array.from({length:r},(_,i)=>({k:'R'+(i+1),l:`${R} ${i+1}`,...o})),...Array.from({length:l},(_,i)=>({k:'L'+(i+1),l:`${L} ${i+1}`,...o}))];
const sets=(n,o={})=>Array.from({length:n},(_,i)=>({k:'s'+(i+1),l:'ست '+(i+1),...o}));
const sidesets=(n,o={},nl=n)=>{const a=[];for(let i=0;i<Math.max(n,nl);i++){if(i<n)a.push({k:'R'+(i+1),l:`${R} ${i+1}`,...o});if(i<nl)a.push({k:'L'+(i+1),l:`${L} ${i+1}`,...o})}return a};
const one=(o={})=>[{k:'x',l:'مرة واحدة',...o}];
const time=(min,o={})=>[{k:'x',l:`${min} دقيقة`,min,...o}];
const sec=(max)=>({f:['sec'],...(max?{max}:{})});
const kr={f:['kg','reps']};

const days={};
/* ---- الجولة الأولى في الخطة ---- */
days['2026-12-29']={name:'يوم الأرقام',min:150,effort:'اختبارات بنضافة، والباقي 3 من 10',
 cue:'النهارده بنقيس بس. كل رقم بيتسجّل نقطة ليك، مهما كان كام.',
 shoot:['ركلة اللفّ البطيئة من الجنب، سلو موشن','Lying Knee Drive من الجنب، سلو موشن','Hip Rotation من عند رجلك','صور أجهزة وأرضية الجيم'],
 rounds:[
 {name:'يوم الأرقام',min:60,items:[
  {k:'t.heel',move:'heelRaise',dose:'عدّ النضيف بس، لحد 20 كل رجل',rows:both({f:['reps'],max:20}),rest:45,why:'السمّانة دي اللي بتشيل البوش الشمال، وبعدين النطّ.'},
  {k:'t.balance',move:'balance',dose:'3 محاولات كل رجل، والأرض تلمس الوقت يقف',rows:tries(3,3,sec()),rest:20,why:'رجلك اليمين الواقفة هي اللي بتفتح أحسن بوش عندك.'},
  {k:'t.bike',move:'bike',dose:'5 دقايق سهلة على مستوى واحد. في آخر دقيقة قيس نبضك وابعته في الشات',rows:time(5,{f:['lvl']}),why:'نفس العجلة ونفس المستوى كل مرة، عشان نقارن.'},
  {k:'t.front',move:'liftFront',dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين، وعلّم على الحيطة عند الكعب',rows:both({f:['cm']}),rest:30,why:'ارتفاع الركلة بيبدأ من هنا، قوة في آخر المدى.'},
  {k:'t.side',move:'liftSide',dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين، وعلّم على الحيطة عند الكعب',rows:both({f:['cm']}),rest:30,why:'نفس الفكرة من الجنب، دي بتاعة ركلة اللفّ.'},
  {k:'t.kick',move:'slowKick',dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين. صوّرها من الجنب',rows:both({f:['cm']}),rest:40,film:1,why:'علامة النهارده هي اللي هنطلع منها كل أسبوع.'},
  {k:'t.push',move:'pushHold',dose:'ثبات لحد ما الشكل يتكسر، وتقف عند 45 ثانية',rows:both(sec(45)),rest:60,why:'ده الشكل اللي كان بيضيع منك على البساط.'},
  {k:'t.splank',move:'sidePlank',dose:'ثبات كل ناحية، وتقف عند 90 ثانية',rows:both(sec(90)),rest:60,why:'الجذع اللي ما بيتطبّقش لما حد يزقّك.'},
  {k:'t.drive',move:'kneeDrive',dose:'5 محاولات بأقصى سرعة كل رجل، متصوّرين',rows:both({}),rest:45,film:1,why:'دي سرعة بداية أي ركلة.'},
  {k:'t.legpress',move:'legPress',dose:'ستين تسخين، وبعدين محاولتين: 10 عدّات نضيفة وفاضل عندك 3',rows:[{k:'w1',l:'تسخين 1',...kr},{k:'w2',l:'تسخين 2',...kr},{k:'s1',l:'محاولة 1',...kr},{k:'s2',l:'محاولة 2',...kr}],rest:120,why:'ده وزن البداية لكل أسابيع الرجل.'},
  {k:'t.pulldown',move:'pulldown',dose:'ستين تسخين، وبعدين محاولتين: 10 عدّات نضيفة وفاضل عندك 3',rows:[{k:'w1',l:'تسخين 1',...kr},{k:'w2',l:'تسخين 2',...kr},{k:'s1',l:'محاولة 1',...kr},{k:'s2',l:'محاولة 2',...kr}],rest:120,why:'ده وزن البداية للضهر.'},
  {k:'t.hiprot',move:'hipRotation',dose:'مرة كل رجل، فيديو واحد من عند رجلك',rows:both({}),rest:15,film:1,why:'بيوريني وسطك بيلفّ قد إيه لجوّه ولبرّه.'},
  {k:'photos',title:'صور الجيم',dose:'صوّر الأرضية والأجهزة وابعتهم في الشات',rows:one(),film:1,why:'عشان التمارين تركب على اللي موجود قدامك.'},
  {k:'bout',title:'ماتش قديم',dose:'اختار ماتش فاكره وقولّي في الشات: مين سجّل الأول، وبإيه',rows:one(),why:'كلام كفاية، مش محتاج فيديو.'},
  {k:'st.flexor',move:'hipFlexor',dose:'60 ثانية كل ناحية، شدّة 3 من 10',rows:both({hold:60}),rest:0},
  {k:'st.ham',move:'hamstring',dose:'60 ثانية كل رجل، شدّة 3 من 10',rows:both({hold:60}),rest:0},
  {k:'st.frog',move:'frog',dose:'مرتين، 60 ثانية',rows:sets(2,{hold:60}),rest:10},
  {k:'st.calf',move:'calfStretch',dose:'30 ثانية كل رجل',rows:both({hold:30}),rest:0}]},
 {name:'سكيل سهل',min:60,effort:'3 من 10',brk:'خد 15 لـ 30 دقيقة الأول: اشرب واقعد. مش محسوبين من الوقت.',items:[
  {k:'lines',move:'threeLines',dose:'15 دقيقة مشي: 30 ثانية شغل، 30 راحة',rows:[{k:'x',l:'15 جولة',work:30,off:30,n:15}],why:'إنت بتكسب وإنت بتعدّي جوّه المدى، مش وإنت واقف فيه.'},
  {k:'combo',move:'combo',dose:'4 × 4 مشي وبطيء، 10 دقايق',rows:sets(4),rest:45,why:'5 حركات تبقى حركة واحدة في دماغك قبل ما تبقى سريعة.'},
  {k:'core',title:'Floor Core',move:'isoDeadBug',dose:'3 لفّات سهلة، من غير ما توصل للفشل',rest:20,
   rows:[1,2,3].flatMap(i=>[{k:'a'+i,l:`لفّة ${i}`,move:'isoDeadBug',d:'30 ثانية',hold:30},{k:'b'+i,l:`لفّة ${i}`,move:'slBridge',d:'8 عدّات كل رجل'},{k:'c'+i,l:`لفّة ${i}`,move:'sidePlankDips',d:'10 عدّات كل ناحية'}]),why:'الجذع هو اللي بيوصّل القوة من الأرض للركلة.'},
  {k:'watch',title:'ماتش على الموبايل',dose:'20 دقيقة. وقّف قبل كل هجمة وقول بصوتك: Push، ركلة، ولا Fake؟',rows:time(20),why:'بتدرّب عينك تقرا قبل ما جسمك يتحرك.'}]},
 {name:'مشي وإطالة',min:30,items:[
  {k:'walk',move:'walk',dose:'20 دقيقة سريع، وإنت قادر تتكلم',rows:time(20)},
  {k:'st.fig4',move:'figure4',dose:'60 ثانية كل ناحية',rows:both({hold:60}),rest:0},
  {k:'st.butter',move:'butterfly',dose:'60 ثانية',rows:one({hold:60}),rest:0}]}]};

/* أهداف تيست الجمعة: خط الهدف في شاشة أرقامي */
const targets={'t.balance':{f:'sec',side:'R',l:'توازن، عين مقفولة، يمين',u:'ث',s:[['2027-01-01',10],['2027-01-08',12],['2027-01-15',14],['2027-01-22',16],['2027-01-29',18],['2027-02-05',20]]},
 't.heel':{f:'reps',l:'سمّانة برجل واحدة',u:'عدّة',s:[['2027-01-01',15],['2027-01-08',17],['2027-01-15',20],['2027-01-22',20],['2027-01-29',22],['2027-02-05',23]]},
 't.push':{f:'sec',l:'Push Hold',u:'ث',s:[['2027-01-01',15],['2027-01-08',18],['2027-01-15',20],['2027-01-22',23],['2027-01-29',27],['2027-02-05',30]]},
 't.splank':{f:'sec',l:'Side Plank',u:'ث',s:[['2027-01-08',45],['2027-01-15',50],['2027-01-22',50],['2027-01-29',55],['2027-02-05',60]]}};
/* لسه مقفولة: بالاسم بس، من غير حركة */
const locked=['نطّ وحبل وBounce','Doubles','الركلة السريعة على هدف','ركلة الراس بسرعة','Box Jump','Sprints','النطّ وإنت رافع الرجل القدّامية','الركلة من الـ Clinch في الماتش','Twist Kick','تلامس كامل'];
return{days,targets,locked,first:'2026-12-29'}})();
if(typeof module!=='undefined')module.exports=PLAN;
