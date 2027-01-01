/* plan.js: the workouts, as data. Nothing here draws anything. Format: README.md */
const PLAN=(()=>{
const R='يمين',L='شمال';
const both=(o={})=>[{k:'R',l:R,...o},{k:'L',l:L,...o}];
const stand=(o={})=>[{k:'R',l:'واقف يمين',...o},{k:'L',l:'واقف شمال',...o}];
const tries=(r,l,o={})=>[...Array.from({length:r},(_,i)=>({k:'R'+(i+1),l:`${R} ${i+1}`,...o})),...Array.from({length:l},(_,i)=>({k:'L'+(i+1),l:`${L} ${i+1}`,...o}))];
const sets=(n,o={})=>Array.from({length:n},(_,i)=>({k:'s'+(i+1),l:'ست '+(i+1),...o}));
const sidesets=(n,o={},nl=n)=>{const a=[];for(let i=0;i<Math.max(n,nl);i++){if(i<n)a.push({k:'R'+(i+1),l:`${R} ${i+1}`,...o});if(i<nl)a.push({k:'L'+(i+1),l:`${L} ${i+1}`,...o})}return a};
const one=(o={})=>[{k:'x',l:'مرة واحدة',...o}];
const mn=m=>m>10?`${m} دقيقة`:`${m} دقايق`;
const time=(min,o={})=>[{k:'x',l:mn(min),min,...o}];
const sec=(max)=>({f:['sec'],...(max?{max}:{})});
const kr={f:['kg','reps']};
const G=(g,...it)=>it.flat().map(i=>({...i,g})); // drills under one short heading

const days={};
/* ---- الجولة الأولى في الخطة ---- */
/* order of 28 Dec: warm, range, balance, speed, strength, and the calf last */
days['2026-12-29']={name:'يوم الأرقام',min:150,effort:'اختبارات بنضافة، والباقي 3 من 10',
 cue:'النهارده بنقيس بس. كل رقم بيتسجّل نقطة ليك، مهما كان كام.',
 shoot:['Hip Rotation من عند رجلك، والموبايل على الأرض','ركلة اللفّ البطيئة من الجنب، سلو موشن','Push Hold من الجنب','Lying Knee Drive من الجنب، الكليب كله سلو موشن','أرضية وأجهزة الجيم في الراحة'],
 parts:[{name:'يوم الأرقام',why:'بنقيس بداية كل حاجة وإنت فايق',min:60},{name:'سكيل سهل ومشي',why:'حركة وفهم من غير تعب، وتقفل بإطالة',min:90,brk:'راحة 15 لـ 30 دقيقة. اشرب واقعد، وصوّر أرضية وأجهزة الجيم'}],
 rounds:[
 {name:'يوم الأرقام',min:60,items:[...G('تسخين',[
  {k:'t.bike',move:'bike',dose:'5 دقايق سهلة على مستوى واحد. اكتب المستوى، وفي آخر دقيقة قيس النبض من إيد العجلة أو 15 ثانية من رقبتك × 4، واكتبه',rows:time(5,{f:['lvl','bpm']}),why:'نفس العجلة ونفس المستوى كل مرة، عشان نقارن.'},
  {k:'swing',move:'legSwing',dose:'10 كل رجل، والمدى يزيد لوحده',rows:both(),rest:0},
  {k:'m.cars',move:'hipCars',dose:'5 دواير بطيئة كل رجل',rows:both(),rest:0},
  ]),...G('المرونة',[
  {k:'t.hiprot',move:'hipRotation',dose:'مرة كل رجل، فيديو واحد من عند رجلك، والموبايل على مستوى الأرض',rows:both({}),rest:15,film:1,why:'بيوريني وسطك بيلفّ قد إيه لجوّه ولبرّه.'},
  {k:'t.fallout',title:'ركبة تقع لبرّه',dose:'على ضهرك، ركبك متنية وكعوبك جنب بعض. سيب ركبة واحدة تقع لبرّه من وزنها، من غير ما تزقّها. قيس من برّه الركبة للأرض',rows:both({f:['cm']}),rest:10,nomark:1,why:'ده رقم التربيعة. كل ما يقلّ أحسن.'},
  {k:'t.slr',title:'رجل مفرودة: لوحدها، وبالحزام',move:'legLift',dose:'على ضهرك والركبة التانية متنية. ارفع رجلك مفرودة لوحدها وقيس ارتفاع الكعب عن الأرض، وبعدها اسحبها بحزام بالراحة وقيس تاني',rest:10,nomark:1,
   rows:[['R','يمين'],['L','شمال']].flatMap(([k,l])=>[{k,l:l+' لوحدها',move:'legLift',f:['cm'],d:'على ضهرك والركبة التانية متنية. ارفع رجلك مفرودة لوحدها، وقيس ارتفاع الكعب عن الأرض'},{k:'b'+k,l:l+' بالحزام',move:'beltLift',f:['cm'],d:'اسحبها بحزام بالراحة، وقيس ارتفاع الكعب تاني'}]),why:'الفرق بيقول محتاج قوة ولا إطالة.'},
  ]),...G('الارتفاع',[
  {k:'t.front',move:'liftFront',dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين، وعلّم على الحيطة عند الكعب',rows:both({f:['cm']}),rest:30,why:'ارتفاع الركلة بيبدأ من هنا، قوة في آخر المدى.'},
  {k:'t.side',move:'liftSide',dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين، وعلّم على الحيطة عند الكعب',rows:both({f:['cm']}),rest:30,why:'نفس الفكرة من الجنب، دي بتاعة ركلة اللفّ.'},
  {k:'t.kick',move:'slowKick',dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين. صوّرها من الجنب',rows:both({f:['cm']}),rest:40,film:1,why:'علامة النهارده هي اللي هنطلع منها كل أسبوع.'},
  ]),...G('الثبات',[
  {k:'t.balance',move:'balance',dose:'3 محاولات كل رجل، والأرض تلمس الوقت يقف',rows:tries(3,3,sec()),rest:20,why:'رجلك اليمين الواقفة هي اللي بتفتح أحسن بوش عندك.'},
  {k:'t.push',move:'pushHold',dose:'ثبات في التنية لحد ما الشكل يتكسر، وتقف عند 45 ثانية. صوّرها من الجنب',rows:stand(sec(45)),rest:60,film:1,why:'ده الشكل اللي كان بيضيع منك على البساط. الفيديو بيوريني وسطك ثابت ولا بيرجع.'},
  ]),...G('السرعة والقوة',[
  {k:'t.drive',move:'kneeDrive',dose:'5 محاولات بأقصى سرعة كل رجل، متصوّرين والكليب كله سلو موشن',rows:both({}),rest:45,film:1,why:'دي سرعة بداية أي ركلة.'},
  {k:'t.splank',move:'sidePlank',dose:'ثبات كل ناحية، وتقف عند 90 ثانية',rows:both(sec(90)),rest:60,why:'الجذع اللي ما بيتطبّقش لما حد يزقّك.'},
  {k:'t.legpress',move:'legPress',dose:'تسخين مرتين، وبعدين محاولتين: 10 عدّات نضيفة وفاضل عندك 3',rows:[{k:'w1',l:'تسخين 1',...kr},{k:'w2',l:'تسخين 2',...kr},{k:'s1',l:'محاولة 1',...kr},{k:'s2',l:'محاولة 2',...kr}],rest:120,why:'ده وزن البداية لكل أسابيع الرجل.'},
  {k:'t.heel',move:'heelRaise',dose:'عدّ النضيف بس، لحد 20 كل رجل. لو السمّانة شدّت، وقّف',rows:both({f:['reps'],max:20}),rest:45,why:'السمّانة دي اللي بتشيل البوش الشمال. في الآخر عشان ما تبوّظش التوازن.'},
  ]),...G('إطالة، وخلصت',[
  {k:'st.flexor',move:'hipFlexor',dose:'60 ثانية كل ناحية، شدّة 3 من 10',rows:both({hold:60}),rest:0},
  {k:'st.ham',move:'hamstring',dose:'60 ثانية كل رجل، شدّة 3 من 10',rows:both({hold:60}),rest:0}])]},
 {name:'سكيل سهل',min:60,effort:'3 من 10',items:[...G('سكيل',[
  {k:'lines',move:'threeLines',dose:'15 دقيقة مشي: 30 ثانية شغل، 30 راحة',rows:[{k:'x',l:'15 جولة',work:30,off:30,n:15}],why:'إنت بتكسب وإنت بتعدّي جوّه المدى، مش وإنت واقف فيه.'},
  {k:'combo',move:'combo',dose:'4 × 4 مشي وبطيء، 10 دقايق',rows:sets(4),rest:45,why:'5 حركات تبقى حركة واحدة في دماغك قبل ما تبقى سريعة.'},
  ]),...G('كور',[
  {k:'core',title:'Floor Core',move:'isoDeadBug',dose:'3 لفّات سهلة، من غير ما توصل للفشل',rest:20,
   rows:[1,2,3].flatMap(i=>[{k:'a'+i,l:`لفّة ${i}`,move:'isoDeadBug',d:'30 ثانية',hold:30},{k:'b'+i,l:`لفّة ${i}`,move:'slBridge',d:'8 عدّات كل رجل'},{k:'c'+i,l:`لفّة ${i}`,move:'sidePlankDips',d:'10 عدّات كل ناحية'}]),why:'الجذع هو اللي بيوصّل القوة من الأرض للركلة.'},
  ]),...G('ماتش',[
  {k:'watch',title:'ماتش على الموبايل',dose:'20 دقيقة. وقّف قبل كل هجمة وقول بصوتك: Push، ركلة، ولا Fake؟',rows:time(20),why:'بتدرّب عينك تقرا قبل ما جسمك يتحرك.'},
  {k:'bout',title:'ماتش قديم ليك',dose:'اختار ماتش فاكره وقولّي في الشات: مين سجّل الأول، وبإيه',rows:one(),why:'كلام كفاية، مش محتاج فيديو.'}])]},
 {name:'مشي وإطالة',min:30,items:[...G('مشي وإطالة، وخلصت',[
  {k:'walk',move:'walk',dose:'20 دقيقة سريع، وإنت قادر تتكلم',rows:time(20)},
  {k:'st.fig4',move:'figure4',dose:'60 ثانية كل ناحية',rows:both({hold:60}),rest:0},
  {k:'st.butter',move:'butterfly',dose:'60 ثانية',rows:one({hold:60}),rest:0}])]}]};


/* ---- blocks that come back every week. n = sets this week (2 until 1 Jan, then 3) ---- */
/* ankle(): balance, band, then the calf. calf: 0 none, 1 straight knee (Mon), 2 bent knee (Wed). A tired calf spoils balance, and it needs a day between */
const ankle=(calf)=>[
  {k:'balance',move:'balance',dose:'اليمين 4، الشمال 3، من 15 لـ 20 ثانية بمحاولات قصيرة',rows:tries(4,3,sec()),rest:15,why:'اليمين ليه ست زيادة لأنه اللي بيفتح البوش الشمال.'},
  {k:'eversion',move:'eversion',dose:'15 كل رجل، ارجع في 3 ثواني. الأستك متني حوالين القدمين، والتانية ماسكاه',rows:both({f:['reps']}),rest:15,why:'بيثبّت الكاحل من برّه.'},
  ...(calf==2?[{k:'soleus',move:'soleus',dose:'3 × 8 لـ 12 كل رجل، ثانيتين طلوع و3 نزول. شدّة في السمّانة؟ وقّف',rows:sidesets(3,{f:['reps']}),rest:20,why:'الجزء اللي تحت من السمّانة، بيشيل وإنت راكب على رجلك.'}]
   :calf==1?[{k:'heel',move:'heelRaise',dose:'3 × 8 لـ 12 كل رجل، ثانيتين طلوع و3 نزول. شدّة في السمّانة؟ وقّف',rows:sidesets(3,{f:['reps']}),rest:20,why:'السمّانة دي بتشيل البوش الشمال، وبعدين النطّ.'}]:[])];
const lifts=(n,reps=5)=>[
  {k:'liftF',move:'liftFront',dose:`${n} × ${reps} كل رجل، ثبّت 3 ثواني فوق`,rows:sidesets(n,{f:['reps']}),rest:20,why:'الارتفاع قوة في آخر المدى.'},
  {k:'liftS',move:'liftSide',dose:`${n} × ${reps} كل رجل، ثبّت 3 ثواني فوق`,rows:sidesets(n,{f:['reps']}),rest:20}];
const height=(n,reps=5)=>[...lifts(n,reps),
  {k:'kneeHold',move:'kneeHold',dose:`${n} × 10 ثواني، والوقفة على اليمين مرة زيادة`,rows:[...Array.from({length:n+1},(_,i)=>({k:'R'+(i+1),l:`واقف يمين ${i+1}`,hold:10})),...Array.from({length:n},(_,i)=>({k:'L'+(i+1),l:`واقف شمال ${i+1}`,hold:10}))],rest:15,why:'ركبة ما بتقعش يعني بوش ما بينزلش.'},
  {k:'kick',move:'slowKick',dose:`${n} × 6 كل رجل على أعلى ارتفاع نضيف`,rows:sidesets(n,{f:['reps']}),rest:30,why:'لما الـ 6 يبقوا نضاف كلهم، العلامة تطلع 5 سم.'}];
const clam={k:'clam',move:'clamshell',title:'Clamshell',dose:'2 × 12 كل ناحية، ثانيتين فتح. ما تلفّش وسطك لورا',rows:sidesets(2,{f:['reps']}),rest:10,why:'العضلة اللي بتلفّ فخدك لبرّه، يعني ناحية التربيعة.'};
const calm=()=>({name:'مشي وإطالة',min:30,items:G('مشي وإطالة، وخلصت',[
  {k:'walk',move:'walk',dose:'20 دقيقة سريع، وإنت قادر تتكلم',rows:time(20)},
  {k:'st.fig4',move:'figure4',dose:'60 ثانية كل ناحية',rows:both({hold:60}),rest:0},
  {k:'st.butter',move:'butterfly',dose:'60 ثانية',rows:one({hold:60}),rest:0},
  {k:'st.flexor',move:'hipFlexor',dose:'60 ثانية كل ناحية، شدّة 3 من 10',rows:both({hold:60}),rest:0}])});
const firstAttack={k:'first',title:'أول هجمة وعينك مقفولة',dose:'10 دقايق. اقعد، غمّض، وشوف أول هجمة ليك من جوّه عينيك: خطوة، Push، دخول، تسجيل، وخروج',rows:time(10),why:'أول ما الماتش يبدأ جسمك يبقى عملها قبل كده.'};

days['2026-12-30']={name:'يوم التيتشاجي والبانش',min:165,effort:'4 من 10 في الأول، و3 من 10 في السكيل',
 cue:'التيتشاجي: بصّ، الكتف، خط مستقيم، وحطّ رجلك.',shoot:['التيتشاجي الشمال من الجنب'],
 parts:[{name:'تيتشاجي وبانش وارتفاع',why:'التيتشاجي الشمال والـ Punch الشمال',min:75},{name:'ستايل ومشي',why:'دخولك وخروجك بهدوء، وتقفل بإطالة',min:90,brk:'راحة 4 ساعات على الأقل، أو 30 دقيقة لو ورا بعض'}],
 rounds:[{name:'مهارة وقوة',min:75,items:[...G('تسخين',[
  {k:'bike',move:'bike',dose:'10 دقايق سهلة، وإنت قادر تتكلم',rows:time(10)}]),...G('الكاحل',ankle(0)),...G('الارتفاع',height(2)),...G('تيتشاجي وبانش',[
  {k:'ball',move:'ballThrow',dose:'2 × 5 كل ناحية، كورة 3 كيلو',rows:sidesets(2),rest:45,why:'الجذع بيلفّ قبل الرجل، ودي بداية سرعة الركلة.'},
  {k:'punch',move:'leftPunch',dose:'4 × 5 على الشنطة، 5 ثواني بين كل واحدة',rows:sets(4),rest:60,why:'ناشف لحظة اللمس بس. ده «العصب».'},
  {k:'backkick',move:'backKick',dose:'2 × 5 بطيء، والحيطة جنبك',rows:sets(2),rest:60,film:1,why:'أقوى ركلة عندك: 4 نقط لما الراس والكتف يلفّوا.'},
  ]),...G('نَفَس سهل',[{k:'bike2',move:'bike',dose:'15 دقيقة ثابتة: نَفَسك مسموع، وتعرف تقول جملة كاملة',rows:time(15)}]),...G('مرونة الوسط، وخلصت',[{k:'m.ninety',move:'ninety',dose:'5 دقايق بهدوء',rows:time(5)},{k:'m.cars',move:'hipCars',dose:'5 دواير بطيئة كل رجل',rows:both(),rest:0}])]},
 {name:'ستايل',min:60,effort:'3 من 10',items:[...G('دخول وخروج',[
  {k:'branch',move:'comboBranch',dose:'3 × 4 مشي وبطيء، 12 دقيقة',rows:sets(3),rest:60,why:'لو اندفع عليك بعد البوش، رجلك جاهزة ورا للتيتشاجي.'},
  {k:'lines',move:'threeLines',dose:'10 دقايق: 30 شغل، 30 راحة، وتجمّد لحظة على كل خط',rows:[{k:'x',l:'10 جولات',work:30,off:30,n:10}],why:'التجميد بيوريك وزنك فين في كل مدى.'},
  {k:'soft',move:'softBall',dose:'4 × 6: تفادي صغير وبعده Punch شمال',rows:sets(4),rest:45,why:'تميل وترد، مش تهرب.'},
  {k:'clinch',move:'clinchEntry',dose:'12 دقيقة، والهدف 10 دخلات نضيفة من 10',rows:time(12),why:'الجزء الأول من ركلة الراس اللي بتحبها، من غير الركلة.'},
  {k:'angle',move:'angleExit',dose:'6 دقايق مشي',rows:time(6),why:'تسجّل وتخرج من الناحية اللي مش مستنيك فيها.'}]),...G('في دماغك',[firstAttack])]},calm()]};

days['2026-12-31']={name:'يوم السحب والعصب',min:145,effort:'6 من 10 في الأول، و3 من 10 في السكيل',cue:'عدّ بصوت عالي في كل ثبات. ما تكتمش نفسك.',
 parts:[{name:'سحب وعصب',why:'جذع ما بيتطبّقش، وضهر أعرض',min:75},{name:'سكيل على الأرض ومشي',why:'ارتفاع ومرونة من غير حمل على الكاحل',min:70,brk:'راحة 30 دقيقة. اشرب واقعد'}],
 rounds:[{name:'سحب وعصب',min:75,items:[...G('تسخين',[
  {k:'bike',move:'bike',dose:'10 دقايق سهلة',rows:time(10)}]),...G('الكاحل',ankle(0)),...G('سرعة',[
  {k:'bandDrive',move:'bandDrive',dose:'2 × 8 كل رجل: فوق بأقصى سرعة، وانزل في 3 ثواني. دايس على طرف الأستك، والرجل التانية في الطرف التاني',rows:sidesets(2,{f:['reps']}),rest:90,why:'قوة رفع الركبة هي بداية كل ركلة.'},
  ]),...G('العصب',[
  {k:'splitHold',move:'splitHold',dose:'2 × 20 لـ 30 ثانية، اليمين قدّام الأول',rows:sidesets(2,sec(30)),rest:45,why:'رجل واقفة ما بتتنيش تحت الضغط.'},
  {k:'birdDog',move:'birdDog',dose:'2 × 10 ثواني كل ناحية',rows:sidesets(2,{hold:10}),rest:20,why:'ضهر ناشف وإنت رافع رجلك.'},
  {k:'splank',move:'sidePlank',dose:'3 وبعدين 2 وبعدين 1، كل ثبات 10 ثواني، كل ناحية',rows:both(),rest:30},
  ]),...G('سحب وكتف',[
  {k:'pulldown',move:'pulldown',dose:'تسخين مرتين، وبعدين 2 × 8 لـ 10. دوّر على وزن 10 عدّات نضيفة وفاضل عندك 3',rows:[{k:'w1',l:'تسخين 1',...kr},{k:'w2',l:'تسخين 2',...kr},...sets(2,kr)],rest:90,why:'ده وزن البداية للضهر.'},
  {k:'lateral',move:'lateral',dose:'2 × 12 لـ 15',rows:sets(2,kr),rest:60,why:'كتف أعرض وجارد ما بينزلش.'},
  {k:'row',move:'chestRow',dose:'2 × 8 لـ 10 وفاضل عندك 3',rows:sets(2,kr),rest:75},
  {k:'face',move:'facePull',dose:'2 × 12 لـ 15',rows:sets(2,kr),rest:60},
  {k:'cope',move:'copenhagen',dose:'2 × 15 لـ 20 ثانية كل ناحية. وجع في الضامة؟ وقّف',rows:sidesets(2,sec(20)),rest:45,why:'الضامة هي اللي بتشيل الرجل العالية.'},
  ]),...G('نَفَس، وخلصت',[
  {k:'burst',move:'bikeFast',dose:'4 مرات: 20 ثانية سريع، 80 ثانية سهل',rows:[{k:'x',l:'4 مرات',work:20,off:80,n:4}],why:'هجمة، راحة، هجمة. زي الماتش.'},
  {k:'hang',move:'deadHang',dose:'2 × 20 لـ 40 ثانية',rows:sets(2,sec(40)),rest:45}])]},
 {name:'سكيل على الأرض',min:40,effort:'3 من 10',items:[...G('ارتفاع',lifts(2)),...G('لفّة الفخدة لبرّه',[clam]),...G('مرونة',[
  {k:'m.ninety',move:'ninety',dose:'7 دقايق بهدوء',rows:time(7)},{k:'m.cars',move:'hipCars',dose:'6 دقايق، دواير بطيئة',rows:time(6)},{k:'m.book',move:'openBook',dose:'7 دقايق، بدّل الناحية',rows:time(7),why:'صدر بيلفّ يعني وسط حر في الركلة.'},
  ]),...G('كور',[
  {k:'pallof',move:'pallof',dose:'2 × 10 خفيف كل ناحية',rows:sidesets(2),rest:30,why:'بيزقّك وإنت ما بتلفّش.'},
  ])]},calm()]};

days['2027-01-01']={name:'تيست الجمعة',min:20,effort:'اختبار، وباقي اليوم راحة',cue:'تلت ساعة وتمشي. الراحة النهارده جزء من الخطة، ويومها مكسب.',
 rounds:[{name:'التيست',min:20,items:[
  {k:'t.bike',move:'bike',dose:'5 دقايق على نفس عجلة ونفس مستوى يوم الأرقام. اكتب نبض آخر دقيقة',rows:time(5,{f:['lvl','bpm']}),why:'ده رقم نَفَسك. لما ينزل على نفس المستوى يبقى قلبك قوي.'},
  {k:'t.balance',move:'balance',dose:'3 محاولات كل رجل. هدف اليمين: 10 ثواني أحسن محاولة',rows:tries(3,3,sec()),rest:20},
  {k:'t.push',move:'pushHold',dose:'ثبات كل ناحية. الهدف 15 ثانية. صوّرها من الجنب',film:1,rows:stand(sec(45)),rest:45},
  {k:'t.heel',move:'heelRaise',dose:'عدّ النضيف. الهدف 15 كل رجل. شدّة في السمّانة؟ وقّف',rows:both({f:['reps']}),rest:45,why:'الـ 15 بتفتح لك البوش من غير حيطة.'}]}]};

/* ---- الأسابيع الأساسية: من Jan 2 لحد Jan 15. week 1 or 2 ---- */
const press=(k,move,n,dose,o={})=>({k,move,dose,rows:[{k:'w1',l:'تسخين 1',...kr},{k:'w2',l:'تسخين 2',...kr},...sets(n,kr)],rest:135,...o});
/* one arm at a time, his way: one row a set, because the second arm copies the first one's reps */
const ARM='كل دراع. ابدأ بالأضعف، والتاني نفس عدّاته، و30 ثانية بينهم';
const lift=(k,move,n,dose,o={})=>({k,move,dose,rows:[{k:'w1',l:'تسخين',...kr},...sets(n,kr)],rest:90,...o});
const sSides=(r,l,o={})=>[...Array.from({length:Math.max(r,l)},(_,i)=>[i<r&&{k:'R'+(i+1),l:`واقف يمين ${i+1}`,...o},i<l&&{k:'L'+(i+1),l:`واقف شمال ${i+1}`,...o}])].flat().filter(Boolean);
const bike=(min,dose,o={})=>({k:'bike',move:'bike',dose:dose||`${mn(min)} سهلة، وإنت قادر تتكلم`,rows:time(min),...o});
/* stretches: one drill with a row for each stretch, so the list stays short */
const ST={fig4:['figure4','Figure 4',2],butter:['butterfly','Butterfly',1],flexor:['hipFlexor','أول الفخدة',2],ham:['hamstring','ورا الفخدة',2],frog:['frog','Frog',1],calf:['calfStretch','السمّانة',2,30]};
const stretch=(k,min,n,...ks)=>({k,title:'إطالة',move:ST[ks[0]][0],dose:`حوالي ${min} ${min>10?'دقيقة':'دقايق'}، شدّة 3 من 10`,rest:0,rows:ks.flatMap(x=>{const[m,l,sd,h=60]=ST[x],N=h<60?1:n;return Array.from({length:N},(_,j)=>(sd==2?[['R',' يمين'],['L',' شمال']]:[['','']]).map(([q,ql])=>({k:x+q+(j+1),l:l+ql+(j?' 2':''),move:m,d:`${h} ثانية`,hold:h}))).flat()})});
const done=(...it)=>G('إطالة، وخلصت',it);
const walkEnd=(min,dose,...st)=>({name:'مشي وإطالة',min:30,items:G('مشي وإطالة، وخلصت',[{k:'walk',move:'walk',dose:`${min} دقيقة ${dose}`,rows:time(min)},...st])});
const core=[{k:'core',title:'Floor Core',move:'isoDeadBug',dose:'3 لفّات: Dead Bug، كوبري، وقفة الدب، Side Plank Dips. دقيقة راحة بين اللفّات',rest:10,
  rows:[1,2,3].flatMap(i=>[{k:'a'+i,l:`لفّة ${i}`,move:'isoDeadBug',d:'30 ثانية',hold:30},{k:'b'+i,l:`لفّة ${i}`,move:'slBridge',d:'8 عدّات كل رجل'},{k:'c'+i,l:`لفّة ${i}`,move:'bearTaps',d:'30 ثانية',hold:30},{k:'d'+i,l:`لفّة ${i}`,move:'sidePlankDips',d:'10 عدّات كل ناحية',rest:60}]),why:'اللفّة اللي حبيتها. الجذع بيوصّل القوة من الأرض للركلة.'}];
const cars=(min)=>({k:'m.cars',move:'hipCars',dose:`${mn(min)}، دواير بطيئة وبدّل بين الرجلين`,rows:time(min)});
const ninety=min=>({k:'m.ninety',move:'ninety',dose:`${mn(min)} بهدوء`,rows:time(min)});
const clinchFloor=[{k:'ground',move:'groundKick',dose:'3 × 5 بطيء وواطي، والإيد ثابتة على الأرض',rows:sets(3),rest:45,why:'أول سلّمة في ركلة الراس اللي بتحبها، من الأرض وبهدوء.'},{k:'clinch',move:'clinchEntry',dose:'10 دخلات مشي، سيب وانزل على البنش',rows:one(),why:'الدخلة والخروج، من غير الركلة.'}];
const lines=(n,o={})=>({k:'lines',move:'threeLines',dose:`${n} مرات مشي: 30 ثانية شغل، 30 راحة`,rows:[{k:'x',l:`${n} مرات`,work:30,off:30,n}],why:'إنت بتكسب وإنت بتعدّي جوّه المدى، مش وإنت واقف فيه.',...o});
const floorLegs=()=>[{k:'floorF',move:'legLift',dose:'2 × 8 كل رجل، ثبّت 3 ثواني فوق. الركبة التانية متنية وضهرك لازق',rows:sidesets(2,{f:['reps']}),rest:10,why:'نفس قوة الارتفاع، من غير تعب على الكاحل.'},{k:'floorS',move:'legLiftSide',dose:'2 × 8 كل ناحية، ثبّت 3 ثواني فوق',rows:sidesets(2,{f:['reps']}),rest:10}];
const crHam={k:'crham',title:'ورا الفخدة: زقّ وارخي',move:'hamstring',dose:'4 مرات كل رجل: زقّ إيدك برجلك 10 ثواني، ارخي، وقرّبها أكتر 20 ثانية. شدّة 3 من 10',rows:both({work:10,off:20,n:4}),rest:10,why:'أسرع طريقة تكسب بيها مدى، مرتين في الأسبوع.'};
const same='راحة 30 دقيقة. اشرب واقعد',apart='راحة 4 ساعات على الأقل، وترجع فايق',easy2='3 من 10، تخرج منها أفوق مما دخلت';

const week=(w,D)=>{const R0=4+w; /* reps of the straight-leg holds */
const up=w==2?'لو كملت كل العدّات المرة اللي فاتت، زوّد أصغر طارة':'وفاضل عندك 3';
/* السبت: رجل */
days[D[0]]={name:'يوم الرجل',min:160,effort:'6 من 10 في الأول، و3 من 10 في السكيل',cue:'زقّ الأرض. كل ركلة بتبدأ من تحت.',
 parts:[{name:'رجل',why:'زقّة الأرض اللي ورا كل ركلة',min:90},{name:'سكيل على الأرض',why:'ارتفاع وكور، ورجلك مرتاحة',min:70,brk:apart}],
 rounds:[{name:'رجل',min:90,items:[...G('تسخين',[bike(10)]),...G('الكاحل',ankle(0)),...G('تحريك الوسط',[
  {k:'swing',move:'legSwing',dose:'15 كل رجل، والمدى يزيد لوحده',rows:both(),rest:0},{k:'m.cars',move:'hipCars',dose:'5 دواير بطيئة كل رجل',rows:both(),rest:0}]),
  ...G('سرعة',[{k:'strapSide',move:'strapSide',dose:'2 × 5 كل رجل: زقّ الحيطة بركبتك ثانية بأقصى سرعة، وسيب 4 ثواني',rows:sidesets(2),rest:60,why:'سرعة الوسط وهو بيفتح على الجنب. اللي بيركلوا أحسن أسرع فيها بوضوح.'}]),
  ...G('الأوزان',[press('legpress','legPress',3,`3 × 8 لـ 10. ${up}`,{why:'نزول 3 ثواني، وطلوع بسرعة.'}),
   {k:'split',move:'splitSquat',dose:'3 × 8 كل رجل، اليمين قدّام الأول',rows:sidesets(3,kr),rest:75,why:'الرجل اليمين الواقفة هي اللي بتفتح أحسن بوش عندك.'},
   press('hipthrust','hipThrust',3,`3 × 8 لـ 10. ${up}`,{why:'المقعدة ورا الركلة، وفرامل الرجل الواقفة.'}),
   {k:'curl',move:'legCurl',dose:'2 × 10، والرجوع في 3 ثواني',rows:sets(2,kr),rest:75,why:'توازن للركبة.'}]),...done(stretch('stretch',8,1,'ham','flexor','frog','calf'))]},
 {name:'سكيل على الأرض',min:40,effort:easy2,items:[...G('رجل مفرودة',floorLegs()),...G('لفّة الفخدة لبرّه',[clam]),...G('كور',core),...G('ركلة الـ Clinch من الأرض',clinchFloor)]},
 walkEnd(15,'سهلة',stretch('stretch2',15,2,'fig4','frog','flexor','ham'))]};
/* الأحد: نَفَس سهل */
days[D[1]]={name:'يوم النَفَس',min:180,effort:'4 من 10 في الأول، و3 من 10 في السكيل',cue:'النهارده بتبني الراوند التالت. سهل يعني سهل.',
 parts:[{name:'نَفَس سهل',why:'رجل فايقة في الراوند التالت',min:90},{name:'خطوات وكومبو',why:'كل اللي بتلعب بيه، بهدوء',min:90,brk:same}],
 rounds:[{name:'نَفَس',min:90,items:[...G('نَفَس',[{k:'bike40',move:'bike',dose:'40 دقيقة ثابتة: نَفَسك مسموع، وتعرف تقول جملة كاملة. آخر 5 دقايق أسرع سنّة',rows:time(40,{f:['lvl']}),why:'ده الأساس اللي بيخليك فايق في الراوند التالت.'}]),
  ...G('الكاحل',ankle(0)),...G('الارتفاع',height(3,R0)),...done(cars(7),stretch('stretch',8,1,'fig4','butter','flexor','ham'))]},
 {name:'خطوات وكومبو',min:60,effort:easy2,items:[...G('خطوات',[lines(12)]),...G('الكومبو',[{k:'combo',move:'combo',dose:'4 × 4 مشي وبطيء',rows:sets(4),rest:45,why:'5 حركات تبقى حركة واحدة في دماغك قبل ما تبقى سريعة.'}]),
  ...G('تفادي وتيتشاجي',[{k:'soft',move:'softBall',dose:'6 × 6: تفادي صغير وبعده Punch شمال',rows:sets(6),rest:45,why:'تميل وترد، مش تهرب.'},{k:'backkick',move:'backKick',dose:'3 × 5 شمال بطيء، والحيطة جنبك',rows:sets(3),rest:60,why:'بصّ، الكتف، خط مستقيم، وحطّ رجلك.'},
   {k:'change',move:'stanceChange',dose:'3 × 5 مشي، من وقفة البوش للوقفة اللي الشمال فيها ورا',rows:sets(3),rest:45,why:'الشمال قدّام للبوش، وورا للتيتشاجي والبانش.'}]),...G('كور',core)]},
 {name:'إطالة',min:30,items:G('إطالة طويلة، وخلصت',[crHam,stretch('stretch2',20,2,'fig4','butter','flexor','frog','calf'),{k:'m.book',move:'openBook',dose:'5 دقايق، بدّل الناحية',rows:time(5)}])}]};
/* الاثنين: هجمات وإيد */
days[D[2]]={name:'يوم الهجمات',min:180,effort:w==1?'6 من 10 في الأول، و3 من 10 في السكيل':'من 6 لـ 8 من 10 في الأول، و3 من 10 في السكيل',cue:w==1?'هجمة، راحة، هجمة. كلهم بنفس السرعة.':'أول شغل تقيل في المعسكر. الرابعة تطلع بنفس سرعة الأولى.',
 parts:[{name:'هجمات وإيد',why:'هجوم متكرر، وبانش شمال',min:90},{name:'بوش وكور',why:'الرجل القدّامية تفضل عالية وناشفة',min:90,brk:apart}],
 rounds:[{name:'هجمات',min:90,items:[...G('تسخين',[bike(5,'5 دقايق سهلة، وآخر دقيقة أسرع',{k:'bike'})]),...G('الكاحل',[...ankle(1),...(w==2?[calfIso]:[])]),
  ...G('خطوات وإيد',[lines(w==1?6:4),{k:'cablePunch',move:'cablePunch',dose:'3 شمال و2 يمين، 8 لـ 10. بسرعة لقدّام وبهدوء لورا',rows:sidesets(2,kr,3),rest:60,why:'الوسط يلفّ الأول، والإيد تطلع وراه.'},
   {k:'punch',move:'leftPunch',dose:'8 دقايق على الشنطة: مرخي، ناشف لحظة اللمس، مرخي',rows:time(8),why:'ناشف لحظة اللمس بس. ده «العصب».'}]),
    ...G('هجمات على العجلة',[w==1?{k:'burst',move:'bikeFast',dose:'8 مرات: 20 ثانية سريع، 60 ثانية سهل',rows:[{k:'x',l:'8 مرات',work:20,off:60,n:8}],why:'هجمة، راحة، هجمة. زي الماتش.'}
       :{k:'hard',move:'bikeHard',dose:'4 مرات: 3 دقايق جامد، و3 دقايق سهل. الجامد 6 من 10 وتعرف تقول كلمتين، ومش أعلى من كده غير لما نتفق في الشات. لو الأيام السهلة كانت تقيلة عليك، اعمل 8 × 20 ثانية بدالها',rows:[{k:'x',l:'4 مرات',work:180,off:180,n:4,f:['lvl']}],why:'الراوند التالت بيتكسب من النَفَس ده.'},
   bike(w==1?15:10,null,{k:'bike2'})]),
  ...done(ninety(8),stretch('stretch',8,1,'fig4','butter','flexor','calf'))]},
 {name:'بوش وكور',min:60,effort:easy2,items:[...G('البوش',[{k:'wall',move:'wallStack',dose:'15 ثانية: 4 وإنت واقف على اليمين، 3 على الشمال',rows:sSides(4,3,{hold:15}),rest:30,why:'الحيطة بتمنع وسطك يرجع لورا، فجسمك يحفظ الشكل.'},
   {k:'slowpush',move:'pushExtend',dose:'3 × 5 كل ناحية، وثبّت 3 ثواني وإنت مفرود',rows:sidesets(3),rest:30,why:'نفس البوش بتاعك، بطيء لحد ما يبقى ناعم.'}]),...G('الارتفاع',height(2,R0)),...G('لفّة الفخدة لبرّه',[clam]),...G('كور',core),...G('مرونة',[{...ninety(6),k:'m.ninety2'},cars(4)])]},
 walkEnd(20,'سريع، وإنت قادر تتكلم',stretch('stretch2',10,1,'fig4','frog','flexor','ham'))]};
/* الثلاثاء: زقّ وعصب */
days[D[3]]={name:'يوم الزقّ والعصب',min:180,effort:'6 من 10 في الأول، و3 من 10 في السكيل',cue:'رجل قدّامية محدش يتنيها.',
 parts:[{name:'زقّ وعصب',why:'رجل قدّامية محدش يتنيها، وبانش أتقل',min:110},{name:'سكيل على الأرض',why:'ارتفاع ومرونة، ورجلك مرتاحة',min:70,brk:same}],
 rounds:[{name:'زقّ وعصب',min:110,items:[...G('تسخين',[bike(10)]),...G('الكاحل',ankle(0)),...G('سرعة',[{k:'strapDrive',move:'strapDrive',dose:'3 × 5 كل رجل: زقّ ركبتك في إيديك ثانية بأقصى سرعة، وسيب 4 ثواني',rows:sidesets(3),rest:90,why:'رفع الركبة بسرعة هو بداية كل ركلة.'}]),
  ...G('العصب',[{k:'legiso',move:'legIso',dose:'5 ثواني × 6 يمين و5 شمال، نصهم والركبة 90 ونصهم شبه مفرودة. مفيش جهاز يتقفل؟ نام وزقّ الحيطة بباطن رجلك',rows:sidesets(6,{hold:5},5),rest:30,why:'رجل واقفة ما بتتنيش تحت الضغط.'},
   {k:'pallof',move:'pallof',dose:'3 × 10 ثواني ثبات كل ناحية',rows:sidesets(3,{hold:10}),rest:20,why:'بيزقّك وإنت ما بتلفّش.'},{k:'suitcase',move:'suitcase',dose:'2 × 20 لـ 30 ثانية كل ناحية',rows:sidesets(2,{f:['kg','sec']}),rest:45,why:'جذع واقف مستقيم والحمل على ناحية واحدة.'},
   {k:'wall',move:'wallStack',dose:'2 × 15 لـ 20 ثانية كل ناحية، واقف يمين الأول',rows:sSides(2,2,{hold:20}),rest:30,why:'شكل البوش بتاعك، ووسطك مش راجع.'}]),
  ...G('صدر وضهر، بدّل بينهم',[lift('incline','incline',3,`3 × 8 لـ 10. ${w==2?up:'فاضل عندك 3'}`,{why:'البانش وأعلى الصدر.'}),lift('cablerow','cableRow',3,`3 × 8 لـ 10 ${ARM}. ${w==2?up:'فاضل عندك 3'}`,{why:'جارد ما بينزلش.'})]),
  ...G('كتف وخلفية، بدّل بينهم',[{k:'lateral',move:'lateral',dose:'3 × 12 لـ 15 '+ARM,rows:sets(3,kr),rest:60,why:'كتف أعرض وجارد ما بينزلش.'},{k:'curl',move:'legCurl',dose:'2 × 10، والرجوع في 3 ثواني',rows:sets(2,kr),rest:75,why:'رجلك محتاجة يوم تاني في الأسبوع أكتر من دراعك.'}]),
  ...G('تراي',[{k:'triceps',move:'pushdown',dose:'3 × 10 لـ 12 '+ARM+'. كوعك لازق في جنبك، ورجّع في 3 ثواني، وفاضل عندك 2',rows:sets(3,kr),rest:60,why:'آخر فردة في الـ Punch، وشكل الدراع.'}]),
  ...done(stretch('stretch',8,1,'flexor','fig4','butter','calf'))]},
 {name:'سكيل على الأرض',min:40,effort:easy2,items:[...G('رجل مفرودة',floorLegs()),...G('ركلة الـ Clinch من الأرض',clinchFloor),...G('مرونة',[ninety(8),cars(5),{k:'m.book',move:'openBook',dose:'5 دقايق، بدّل الناحية',rows:time(5),why:'صدر بيلفّ يعني وسط حر في الركلة.'}])]},
 walkEnd(15,'سهلة',crHam,stretch('stretch2',11,2,'fig4','frog','flexor'))]};
/* الأربعاء: تيتشاجي وبانش وارتفاع */
const T2=k=>({...days['2026-12-29'].rounds[0].items.find(x=>x.k==k),g:undefined}); // the same test as Numbers Day
const mark=(k,move,film)=>({k,move,dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين، وعلّم على الحيطة عند الكعب',rows:both({f:['cm']}),rest:30,...(film?{film:1,why:'بنقارنها بعلامة يوم الأرقام.'}:{})});
days[D[4]]={name:'يوم التيتشاجي والبانش',min:170,effort:'4 من 10 في الأول، و3 من 10 في السكيل',cue:'التيتشاجي: بصّ، الكتف، خط مستقيم، وحطّ رجلك.',shoot:['التيتشاجي الشمال من الجنب',...(w==2?['ركلة اللفّ البطيئة من الجنب']:[])],
 parts:[{name:'تيتشاجي وبانش وارتفاع',why:'الاتنين بالشمال وبهدوء، وركلتك تعلى',min:90},{name:'ستايل',why:'دخولك وخروجك، زي ما هتلعبهم',min:80,brk:apart}],
 rounds:[{name:'تيتشاجي وبانش',min:90,items:[...G('تسخين',[bike(10)]),...G('الكاحل',[...ankle(2),...(w==2?[calfIso]:[])]),...(w==2?G('قياس الارتفاع',[mark('t.front','liftFront'),mark('t.side','liftSide'),mark('t.kick','slowKick',1),T2('t.hiprot'),T2('t.fallout'),T2('t.slr')]):[]),...G('الارتفاع',w==2?height(3).slice(2):height(3,R0)),
  ...G('تيتشاجي وبانش',[{k:'ball',move:'ballThrow',dose:'3 × 5 كل ناحية، كورة 3 كيلو',rows:sidesets(3),rest:45,why:'الجذع بيلفّ قبل الرجل، ودي بداية سرعة الركلة.'},{k:'punch',move:'leftPunch',dose:'4 × 5 على الشنطة، 5 ثواني بين كل واحدة',rows:sets(4),rest:75,why:'ناشف لحظة اللمس بس. ده «العصب».'},
   {k:'backkick',move:'backKick',dose:'3 × 5 بطيء، وثبّت ثانيتين بعد النزلة',rows:sets(3),rest:75,film:1,why:'4 نقط لما الراس والكتف يلفّوا. شوف الفيديو قبل الست الأخيرة.'}]),...G('نَفَس ثابت',[bike(w==2?10:15,`${w==2?10:15} دقيقة ثابتة: نَفَسك مسموع، وتعرف تقول جملة كاملة`,{k:'bike2'})]),...done(...(w==2?[]:[ninety(4)]),stretch('stretch',8,1,'fig4','butter','flexor','calf'))]},
 {name:'ستايل',min:50,effort:easy2,items:[...G('دخول وخروج',[{k:'branch',move:'comboBranch',dose:'3 × 4 مشي وبطيء',rows:sets(3),rest:60,why:'لو اندفع عليك بعد البوش، رجلك جاهزة ورا للتيتشاجي.'},
   lines(10,{dose:'10 مرات: 30 شغل، 30 راحة، وتجمّد لحظة على كل خط',why:'التجميد بيوريك وزنك فين في كل مدى.'}),{k:'soft',move:'softBall',dose:'5 × 6: تفادي صغير وبعده Punch شمال',rows:sets(5),rest:45,why:'تميل وترد، مش تهرب.'},
   {k:'clinch',move:'clinchEntry',dose:'12 دقيقة مشي، والهدف 10 دخلات نضيفة من 10',rows:time(12),why:'الجزء الأول من ركلة الراس اللي بتحبها، من غير الركلة.'},{k:'angle',move:'angleExit',dose:'6 دقايق مشي',rows:time(6),why:'تسجّل وتخرج من الناحية اللي مش مستنيك فيها.'}])]},
 walkEnd(20,'سريع، وإنت قادر تتكلم',stretch('stretch2',10,1,'fig4','frog','flexor','ham'))]};
/* الخميس: سحب وعصب */
days[D[5]]={name:'يوم السحب والعصب',min:175,effort:(w==2?'7':'6')+' من 10 في الأول، و3 من 10 في السكيل',cue:'عدّ بصوت عالي في كل ثبات. ما تكتمش نفسك.',
 parts:[{name:'سحب وعصب',why:'جذع ما بيتطبّقش، وضهر أعرض',min:105},{name:'سكيل على الأرض',why:'ارتفاع ومرونة من غير حمل على الكاحل',min:70,brk:same}],
 rounds:[{name:'سحب وعصب',min:105,items:[...G('تسخين',[bike(10)]),...G('الكاحل',ankle(0)),...G('سرعة',[{k:'bandDrive',move:'bandDrive',dose:'3 × 8 كل رجل: فوق بأقصى سرعة، وانزل في 3 ثواني. دايس على طرف الأستك، والرجل التانية في الطرف التاني',rows:sidesets(3,{f:['reps']}),rest:90,why:'قوة رفع الركبة هي بداية كل ركلة.'}]),
  ...G('العصب',[{k:'splitHold',move:'splitHold',dose:'20 لـ 30 ثانية: 3 واليمين قدّام، 2 والشمال قدّام',rows:sidesets(3,sec(30),2),rest:45,why:'رجل واقفة ما بتتنيش تحت الضغط.'},{k:'birdDog',move:'birdDog',dose:'3 × 10 ثواني كل ناحية',rows:sidesets(3,{hold:10}),rest:20,why:'ضهر ناشف وإنت رافع رجلك.'},{k:'splank',move:'sidePlank',dose:'3 وبعدين 2 وبعدين 1، كل ثبات 10 ثواني، كل ناحية',rows:both(),rest:30}]),
  ...G('ضهر وكتف، بدّل بينهم',[lift('pulldown','pulldown',3,`3 × 8 لـ 10. ${w==2?up:'فاضل عندك 3'}`),{k:'lateral',move:'lateral',dose:'2 × 12 لـ 15 '+ARM,rows:sets(2,kr),rest:60,why:'كتف أعرض وجارد ما بينزلش.'},lift('row','chestRow',3,`3 × 8 لـ 10. ${w==2?up:'فاضل عندك 3'}. سجّل وزن الطارات بس`),{k:'face',move:'facePull',dose:'2 × 12 لـ 15',rows:sets(2,kr),rest:60}]),
  ...G('باي',[{k:'curl1',move:'dbCurl',dose:'3 × 10 لـ 12 '+ARM+'. انزل في 3 ثواني، وفاضل عندك 2',rows:sets(3,kr),rest:60,why:'قوة الشدّ، وشكل الدراع.'}]),
  ...G('الضامة',[{k:'cope',move:'copenhagen',dose:'2 × 15 لـ 20 ثانية كل ناحية. وجع في الضامة؟ وقّف',rows:sidesets(2,sec(20)),rest:45,why:'الضامة هي اللي بتشيل الرجل العالية.'}]),
  ...G('نَفَس',[w==1?{k:'burst',move:'bikeFast',dose:'4 مرات: 30 ثانية سريع، 90 ثانية سهل',rows:[{k:'x',l:'4 مرات',work:30,off:90,n:4}],why:'هجمة، راحة، هجمة. زي الماتش.'}:{k:'hard',move:'bikeHard',dose:'3 مرات: 3 دقايق جامد، و3 دقايق سهل. بس لو كملت الأربعة بتوع الاتنين بنفس السرعة. ما كملتش؟ 6 × 20 ثانية سريع و60 سهل',rows:[{k:'x',l:'3 مرات',work:180,off:180,n:3,f:['lvl']}],why:'مرتين في الأسبوع أحسن من مرة عشان نَفَسك يرجع.'},{k:'hang',move:'deadHang',dose:'2 × 20 لـ 40 ثانية',rows:sets(2,sec(40)),rest:45}]),...done(stretch('stretch',8,1,'flexor','fig4','butter','calf'))]},
 {name:'سكيل على الأرض',min:40,effort:easy2,items:[...G('ارتفاع',lifts(2,R0)),...G('لفّة الفخدة لبرّه',[clam]),...G('مرونة',[ninety(6),cars(5),{k:'m.book',move:'openBook',dose:'7 دقايق، بدّل الناحية',rows:time(7),why:'صدر بيلفّ يعني وسط حر في الركلة.'}]),...G('كور',[{k:'pallof',move:'pallof',dose:'2 × 10 خفيف كل ناحية',rows:sidesets(2),rest:30,why:'بيزقّك وإنت ما بتلفّش.'}])]},
 walkEnd(20,'سريع، وإنت قادر تتكلم',stretch('stretch2',10,1,'fig4','frog','flexor','ham'))]};
/* الجمعة: التيست */
const T=w==1?[12,17,18,45,'6 نضاف كل رجل عند علامتك، والرجلين في مستوى واحد']:[14,20,20,50,'6 نضاف كل رجل، فوق علامتك بـ 5 سم'];
days[D[6]]={name:'تيست الجمعة',min:20,effort:'اختبار، وباقي اليوم راحة',cue:w==1?'أول أسبوع كامل خلص. الأرقام دي بتاعتك إنت، مش بتاعة حد تاني.':'أسبوعين ورا بعض. شوف أول رقم سجّلته، وبعدين سجّل بتاع النهارده.',
 rounds:[{name:'التيست',min:20,items:[{k:'t.bike',move:'bike',dose:'5 دقايق على نفس عجلة ونفس مستوى يوم الأرقام. اكتب نبض آخر دقيقة',rows:time(5,{f:['lvl','bpm']}),why:'ده رقم نَفَسك. لما ينزل على نفس المستوى يبقى قلبك قوي.'},
  {k:'t.balance',move:'balance',dose:`3 محاولات كل رجل. هدف اليمين: ${T[0]} ثانية أحسن محاولة`,rows:tries(3,3,sec()),rest:20},
  {k:'t.kick6',move:'slowKick',dose:`الهدف: ${T[4]}`,rows:both({f:['reps'],max:6}),rest:30,film:1},{k:'t.push',move:'pushHold',dose:`ثبات كل ناحية. الهدف ${T[2]} ثانية. صوّرها من الجنب`,film:1,rows:stand(sec(45)),rest:45},{k:'t.splank',move:'sidePlank',dose:`ثبات كل ناحية. الهدف ${T[3]} ثانية`,rows:both(sec(90)),rest:45},{k:'t.heel',move:'heelRaise',dose:`عدّ النضيف. الهدف ${T[1]} كل رجل. شدّة في السمّانة؟ وقّف`,rows:both({f:['reps']}),rest:45,why:w==2?'الـ 20 مفتاح من مفاتيح النطّ.':'السمّانة دي بتشيل البوش الشمال.'}]}]}};
const calfIso={k:'calfiso',move:'calfIso',dose:'4 × 5 ثواني بقوة. أي حاجة حادّة؟ وقّف',rows:sets(4,{hold:5}),rest:20,why:'الوتر الأول، والنطّ بعدين.'};
week(1,['2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-08']);
week(2,['2027-01-09','2027-01-10','2027-01-11','2027-01-12','2027-01-13','2027-01-14','2027-01-15']);

/* أهداف تيست الجمعة: خط الهدف في شاشة أرقامي */
const targets={'t.balance':{f:'sec',side:'R',l:'توازن، عين مقفولة، واقف يمين',u:'ث',s:[['2027-01-01',10],['2027-01-08',12],['2027-01-15',14],['2027-01-22',16],['2027-01-29',18],['2027-02-05',20]]},
 't.heel':{f:'reps',l:'سمّانة برجل واحدة',u:'عدّة',s:[['2027-01-01',15],['2027-01-08',17],['2027-01-15',20],['2027-01-22',20],['2027-01-29',22],['2027-02-05',23]]},
 't.push':{f:'sec',l:'Push Hold',u:'ث',s:[['2027-01-01',15],['2027-01-08',18],['2027-01-15',20],['2027-01-22',23],['2027-01-29',27],['2027-02-05',30]]},
 't.splank':{f:'sec',l:'Side Plank',u:'ث',s:[['2027-01-08',45],['2027-01-15',50],['2027-01-22',50],['2027-01-29',55],['2027-02-05',60]]}};
/* لسه مقفولة: بالاسم بس، من غير حركة */
const locked=['الحبل والنطّ برجل واحدة','Doubles','الركلة السريعة على هدف','ركلة الراس بسرعة','Box Jump عالي','Sprints','النطّ وإنت رافع الرجل القدّامية','الركلة من الـ Clinch في الماتش','Twist Kick','تلامس كامل'];
/* which leg stands and which one works, said in every row. A bare "يمين 1" gets its word from the movement; keys never change */
const SIDE={balance:'واقف',heelRaise:'واقف',soleus:'واقف',calfLoad:'واقف',pushHold:'واقف',kneeHold:'واقف',wallStack:'واقف',
 liftFront:'رافع',liftSide:'رافع',legLift:'رافع',legLiftSide:'رافع',legSwing:'مرجحة',hipCars:'دواير',slowKick:'ركلة',pushExtend:'بوش',
 kneeDrive:'ركبة',bandDrive:'ركبة',strapDrive:'ركبة',strapSide:'زقّ',clamshell:'ركبة',splitSquat:'قدّام',splitHold:'قدّام',legIso:'زقّ',eversion:'قدم',
 copenhagen:'فوق',sidePlank:'كوع',birdDog:'رجل',hipRotation:'لفّ',hamstring:'رجل',figure4:'فوق',hipFlexor:'راكع',suitcase:'شايل',cablePunch:'إيد','t.fallout':'ركبة'};
const NOTE={balance:'الرجل المكتوبة هي اللي ساند عليها، والتانية في الهوا. حافي.',copenhagen:'الرجل المكتوبة هي اللي فوق، ركبتها على البنش.',bandDrive:'الرجل المكتوبة هي اللي بتطلع، والتانية على الأرض.',strapDrive:'الرجل المكتوبة هي اللي بتزقّ.',strapSide:'الرجل المكتوبة هي اللي بتزقّ، والتانية على الأرض.',legSwing:'الرجل المكتوبة هي اللي بتتمرجح، والتانية على الأرض.',hipCars:'الرجل المكتوبة هي اللي بتلفّ، والتانية على الأرض.',kneeHold:'الرجل المكتوبة هي اللي على الأرض، والتانية ركبتها فوق.',hipFlexor:'الرجل المكتوبة هي اللي ركبتها على الأرض.',sidePlank:'الناحية المكتوبة هي اللي كوعها على الأرض.',pushExtend:'الرجل المكتوبة هي اللي بتزقّ.',splitHold:'الرجل المكتوبة هي اللي قدّام ثابتة على الأرض، والتانية ورا.',splitSquat:'الرجل المكتوبة هي اللي قدّام ثابتة على الأرض، والتانية ورا.',
 liftFront:'الرجل المكتوبة هي اللي بتترفع، والتانية على الأرض.',liftSide:'الرجل المكتوبة هي اللي بتترفع، والتانية على الأرض.',slowKick:'الرجل المكتوبة هي اللي بتركل، والتانية على الأرض.'};
/* rows written in the database without a movement get theirs by key */
const DRAWN={triceps:'pushdown',clappush:'clapPush',pushup:'pushUp',invrow:'invRow','t.knee10':'kneeDrives',boxjump:'boxJump',stepup:'stepUp',slides:'slides',star:'slides',shotput:'shotPut',plank:'plankHard',ladder:'ladder','t.ladder':'ladder',pushpow:'pushPow',crawl:'bearCrawl',droppush:'dropPush',shpress:'shPress',fly:'cableFly',pushdown:'pushdown',calfpress:'calfPress',calfpress1:'calfPress',soleusdb:'seatedCalf',ballchest:'ballChest',strarm:'straightArm',biceps:'preacher',stir:'stirPot',bulg:'bulgarian',rollout:'ballRoll',decpush:'declinePush',pike:'pikePush',dips:'dips',slide:'slideCurl',bugball:'bugBall',pullup:'pullUp',ohcarry:'ohCarry'};
const clear=i0=>{const it=!i0.move&&DRAWN[i0.k]?{...i0,move:DRAWN[i0.k]}:i0,n=NOTE[it.move];return{...it,...(n&&it.dose&&!/المكتوبة/.test(it.dose)&&it.rows.every(w=>/^(\S+ )?(يمين|شمال)( \d+)?$|^ال(يمين|شمال) /.test(w.l))?{dose:n+' '+it.dose}:{}),rows:it.rows.map(w=>{const s=SIDE[w.move||it.move||it.k];return s&&/^(يمين|شمال)( \d+)?$/.test(w.l)?{...w,l:s=='قدّام'?w.l.replace(/^(يمين|شمال)/,'ال$1 قدّام'):s+' '+w.l}:w})}};
for(const d of Object.values(days))for(const r of d.rounds)r.items=r.items.map(clear);
return{days,targets,locked,clear,first:'2026-12-29'}})();
if(typeof module!=='undefined')module.exports=PLAN;
