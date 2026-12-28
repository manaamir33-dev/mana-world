/* plan.js: the workouts, as data. Nothing here draws anything. Format: README.md */
const PLAN=(()=>{
const R='يمين',L='شمال';
const both=(o={})=>[{k:'R',l:R,...o},{k:'L',l:L,...o}];
const stand=(o={})=>[{k:'R',l:'واقف يمين',...o},{k:'L',l:'واقف شمال',...o}];
const tries=(r,l,o={})=>[...Array.from({length:r},(_,i)=>({k:'R'+(i+1),l:`${R} ${i+1}`,...o})),...Array.from({length:l},(_,i)=>({k:'L'+(i+1),l:`${L} ${i+1}`,...o}))];
const sets=(n,o={})=>Array.from({length:n},(_,i)=>({k:'s'+(i+1),l:'ست '+(i+1),...o}));
const sidesets=(n,o={},nl=n)=>{const a=[];for(let i=0;i<Math.max(n,nl);i++){if(i<n)a.push({k:'R'+(i+1),l:`${R} ${i+1}`,...o});if(i<nl)a.push({k:'L'+(i+1),l:`${L} ${i+1}`,...o})}return a};
const one=(o={})=>[{k:'x',l:'مرة واحدة',...o}];
const time=(min,o={})=>[{k:'x',l:`${min} دقيقة`,min,...o}];
const sec=(max)=>({f:['sec'],...(max?{max}:{})});
const kr={f:['kg','reps']};
const G=(g,...it)=>it.flat().map(i=>({...i,g})); // drills under one short heading

const days={};
/* ---- الجولة الأولى في الخطة ---- */
days['2026-12-29']={name:'يوم الأرقام',min:150,effort:'اختبارات بنضافة، والباقي 3 من 10',
 cue:'النهارده بنقيس بس. كل رقم بيتسجّل نقطة ليك، مهما كان كام.',
 shoot:['ركلة اللفّ البطيئة من الجنب، سلو موشن','Lying Knee Drive من الجنب، سلو موشن','Hip Rotation من عند رجلك','صور أجهزة وأرضية الجيم'],
 parts:[{name:'يوم الأرقام',why:'بنقيس بداية كل حاجة وإنت فايق',min:60},{name:'سكيل سهل ومشي',why:'حركة وفهم من غير تعب، وتقفل بإطالة',min:90,brk:'راحة 15 لـ 30 دقيقة. اشرب واقعد'}],
 rounds:[
 {name:'يوم الأرقام',min:60,items:[...G('الكاحل والتوازن',[
  {k:'t.heel',move:'heelRaise',dose:'عدّ النضيف بس، لحد 20 كل رجل',rows:both({f:['reps'],max:20}),rest:45,why:'السمّانة دي اللي بتشيل البوش الشمال، وبعدين النطّ.'},
  {k:'t.balance',move:'balance',dose:'3 محاولات كل رجل، والأرض تلمس الوقت يقف',rows:tries(3,3,sec()),rest:20,why:'رجلك اليمين الواقفة هي اللي بتفتح أحسن بوش عندك.'},
  ]),...G('تسخين',[
  {k:'t.bike',move:'bike',dose:'5 دقايق سهلة على مستوى واحد. في آخر دقيقة قيس نبضك وابعته في الشات',rows:time(5,{f:['lvl']}),why:'نفس العجلة ونفس المستوى كل مرة، عشان نقارن.'},
  ]),...G('الارتفاع',[
  {k:'t.front',move:'liftFront',dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين، وعلّم على الحيطة عند الكعب',rows:both({f:['cm']}),rest:30,why:'ارتفاع الركلة بيبدأ من هنا، قوة في آخر المدى.'},
  {k:'t.side',move:'liftSide',dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين، وعلّم على الحيطة عند الكعب',rows:both({f:['cm']}),rest:30,why:'نفس الفكرة من الجنب، دي بتاعة ركلة اللفّ.'},
  {k:'t.kick',move:'slowKick',dose:'أعلى ارتفاع نضيف، ثبّت ثانيتين. صوّرها من الجنب',rows:both({f:['cm']}),rest:40,film:1,why:'علامة النهارده هي اللي هنطلع منها كل أسبوع.'},
  ]),...G('الثبات والسرعة',[
  {k:'t.push',move:'pushHold',dose:'ثبات في التنية لحد ما الشكل يتكسر، وتقف عند 45 ثانية',rows:stand(sec(45)),rest:60,why:'ده الشكل اللي كان بيضيع منك على البساط.'},
  {k:'t.splank',move:'sidePlank',dose:'ثبات كل ناحية، وتقف عند 90 ثانية',rows:both(sec(90)),rest:60,why:'الجذع اللي ما بيتطبّقش لما حد يزقّك.'},
  {k:'t.drive',move:'kneeDrive',dose:'5 محاولات بأقصى سرعة كل رجل، متصوّرين',rows:both({}),rest:45,film:1,why:'دي سرعة بداية أي ركلة.'},
  ]),...G('الأوزان',[
  {k:'t.legpress',move:'legPress',dose:'تسخين مرتين، وبعدين محاولتين: 10 عدّات نضيفة وفاضل عندك 3',rows:[{k:'w1',l:'تسخين 1',...kr},{k:'w2',l:'تسخين 2',...kr},{k:'s1',l:'محاولة 1',...kr},{k:'s2',l:'محاولة 2',...kr}],rest:120,why:'ده وزن البداية لكل أسابيع الرجل.'},
  {k:'t.pulldown',move:'pulldown',dose:'تسخين مرتين، وبعدين محاولتين: 10 عدّات نضيفة وفاضل عندك 3',rows:[{k:'w1',l:'تسخين 1',...kr},{k:'w2',l:'تسخين 2',...kr},{k:'s1',l:'محاولة 1',...kr},{k:'s2',l:'محاولة 2',...kr}],rest:120,why:'ده وزن البداية للضهر.'},
  ]),...G('فيديو وصور',[
  {k:'t.hiprot',move:'hipRotation',dose:'مرة كل رجل، فيديو واحد من عند رجلك',rows:both({}),rest:15,film:1,why:'بيوريني وسطك بيلفّ قد إيه لجوّه ولبرّه.'},
  {k:'photos',title:'صور الجيم',dose:'صوّر الأرضية والأجهزة وابعتهم في الشات',rows:one(),film:1,why:'عشان التمارين تركب على اللي موجود قدامك.'},
  {k:'bout',title:'ماتش قديم',dose:'اختار ماتش فاكره وقولّي في الشات: مين سجّل الأول، وبإيه',rows:one(),why:'كلام كفاية، مش محتاج فيديو.'},
  ]),...G('إطالة، وخلصت',[
  {k:'st.flexor',move:'hipFlexor',dose:'60 ثانية كل ناحية، شدّة 3 من 10',rows:both({hold:60}),rest:0},
  {k:'st.ham',move:'hamstring',dose:'60 ثانية كل رجل، شدّة 3 من 10',rows:both({hold:60}),rest:0},
  {k:'st.frog',move:'frog',dose:'مرتين، 60 ثانية',rows:sets(2,{hold:60}),rest:10},
  {k:'st.calf',move:'calfStretch',dose:'30 ثانية كل رجل',rows:both({hold:30}),rest:0}])]},
 {name:'سكيل سهل',min:60,effort:'3 من 10',items:[...G('سكيل',[
  {k:'lines',move:'threeLines',dose:'15 دقيقة مشي: 30 ثانية شغل، 30 راحة',rows:[{k:'x',l:'15 جولة',work:30,off:30,n:15}],why:'إنت بتكسب وإنت بتعدّي جوّه المدى، مش وإنت واقف فيه.'},
  {k:'combo',move:'combo',dose:'4 × 4 مشي وبطيء، 10 دقايق',rows:sets(4),rest:45,why:'5 حركات تبقى حركة واحدة في دماغك قبل ما تبقى سريعة.'},
  ]),...G('كور',[
  {k:'core',title:'Floor Core',move:'isoDeadBug',dose:'3 لفّات سهلة، من غير ما توصل للفشل',rest:20,
   rows:[1,2,3].flatMap(i=>[{k:'a'+i,l:`لفّة ${i}`,move:'isoDeadBug',d:'30 ثانية',hold:30},{k:'b'+i,l:`لفّة ${i}`,move:'slBridge',d:'8 عدّات كل رجل'},{k:'c'+i,l:`لفّة ${i}`,move:'sidePlankDips',d:'10 عدّات كل ناحية'}]),why:'الجذع هو اللي بيوصّل القوة من الأرض للركلة.'},
  ]),...G('ماتش',[
  {k:'watch',title:'ماتش على الموبايل',dose:'20 دقيقة. وقّف قبل كل هجمة وقول بصوتك: Push، ركلة، ولا Fake؟',rows:time(20),why:'بتدرّب عينك تقرا قبل ما جسمك يتحرك.'}])]},
 {name:'مشي وإطالة',min:30,items:[...G('مشي وإطالة، وخلصت',[
  {k:'walk',move:'walk',dose:'20 دقيقة سريع، وإنت قادر تتكلم',rows:time(20)},
  {k:'st.fig4',move:'figure4',dose:'60 ثانية كل ناحية',rows:both({hold:60}),rest:0},
  {k:'st.butter',move:'butterfly',dose:'60 ثانية',rows:one({hold:60}),rest:0}])]}]};


/* ---- blocks that come back every week. n = sets this week (2 until 1 Jan, then 3) ---- */
const ankle=(bent)=>[
  bent?{k:'soleus',move:'soleus',dose:'2 × 8 لـ 12 كل رجل، ثانيتين طلوع و3 نزول',rows:sidesets(2,{f:['reps']}),rest:30,why:'الجزء اللي تحت من السمّانة، بيشيل وإنت راكب على رجلك.'}
      :{k:'heel',move:'heelRaise',dose:'2 × 8 لـ 12 كل رجل، ثانيتين طلوع و3 نزول',rows:sidesets(2,{f:['reps']}),rest:30,why:'السمّانة دي بتشيل البوش الشمال، وبعدين النطّ.'},
  {k:'eversion',move:'eversion',dose:'15 كل رجل، ارجع في 3 ثواني',rows:both({f:['reps']}),rest:15,why:'بيثبّت الكاحل من برّه.'},
  {k:'balance',move:'balance',dose:'اليمين 4، الشمال 3، من 15 لـ 20 ثانية بمحاولات قصيرة',rows:tries(4,3,sec()),rest:15,why:'اليمين ليه ست زيادة لأنه اللي بيفتح البوش الشمال.'}];
const height=n=>[
  {k:'liftF',move:'liftFront',dose:`${n} × 5 كل رجل، ثبّت 3 ثواني فوق`,rows:sidesets(n,{f:['reps']}),rest:20,why:'الارتفاع قوة في آخر المدى.'},
  {k:'liftS',move:'liftSide',dose:`${n} × 5 كل رجل، ثبّت 3 ثواني فوق`,rows:sidesets(n,{f:['reps']}),rest:20},
  {k:'kneeHold',move:'kneeHold',dose:`${n} × 10 ثواني، والوقفة على اليمين مرة زيادة`,rows:[...Array.from({length:n+1},(_,i)=>({k:'R'+(i+1),l:`واقف يمين ${i+1}`,hold:10})),...Array.from({length:n},(_,i)=>({k:'L'+(i+1),l:`واقف شمال ${i+1}`,hold:10}))],rest:15,why:'ركبة ما بتقعش يعني بوش ما بينزلش.'},
  {k:'kick',move:'slowKick',dose:`${n} × 6 كل رجل على أعلى ارتفاع نضيف`,rows:sidesets(n,{f:['reps']}),rest:30,why:'لما الـ 6 يبقوا نضاف كلهم، العلامة تطلع 5 سم.'}];
const calm=()=>({name:'مشي وإطالة',min:30,items:G('مشي وإطالة، وخلصت',[
  {k:'walk',move:'walk',dose:'20 دقيقة سريع، وإنت قادر تتكلم',rows:time(20)},
  {k:'st.fig4',move:'figure4',dose:'60 ثانية كل ناحية',rows:both({hold:60}),rest:0},
  {k:'st.butter',move:'butterfly',dose:'60 ثانية',rows:one({hold:60}),rest:0},
  {k:'st.flexor',move:'hipFlexor',dose:'60 ثانية كل ناحية، شدّة 3 من 10',rows:both({hold:60}),rest:0}])});
const firstAttack={k:'first',title:'أول هجمة وعينك مقفولة',dose:'10 دقايق. اقعد، غمّض، وشوف أول هجمة ليك من جوّه عينيك: خطوة، Push، دخول، تسجيل، وخروج',rows:time(10),why:'أول ما الماتش يبدأ جسمك يبقى عملها قبل كده.'};

days['2026-12-30']={name:'يوم السلاحين',min:165,effort:'4 من 10 في الأول، و3 من 10 في السكيل',
 cue:'التيتشاجي: بصّ، الكتف، خط مستقيم، وحطّ رجلك.',shoot:['التيتشاجي الشمال من الجنب'],
 parts:[{name:'السلاحين والارتفاع',why:'التيتشاجي الشمال والـ Punch الشمال',min:75},{name:'ستايل ومشي',why:'دخولك وخروجك بهدوء، وتقفل بإطالة',min:90,brk:'راحة 4 ساعات على الأقل، أو 30 دقيقة لو ورا بعض'}],
 rounds:[{name:'مهارة وقوة',min:75,items:[...G('الكاحل',ankle(0)),...G('تسخين',[
  {k:'bike',move:'bike',dose:'25 دقيقة سهلة، وإنت قادر تتكلم',rows:time(25)}]),...G('الارتفاع',height(2)),...G('السلاحين',[
  {k:'ball',move:'ballThrow',dose:'2 × 5 كل ناحية، كورة 3 كيلو',rows:sidesets(2),rest:45,why:'الجذع بيلفّ قبل الرجل، ودي بداية سرعة الركلة.'},
  {k:'punch',move:'leftPunch',dose:'4 × 5 على الشنطة، 5 ثواني بين كل واحدة',rows:sets(4),rest:60,why:'ناشف لحظة اللمس بس. ده «العصب».'},
  {k:'backkick',move:'backKick',dose:'2 × 5 بطيء، والحيطة جنبك',rows:sets(2),rest:60,film:1,why:'سلاحك الأول: 4 نقط لما الراس والكتف يلفّوا.'},
  ]),...G('مرونة الوسط، وخلصت',[{k:'m.ninety',move:'ninety',dose:'5 دقايق بهدوء',rows:time(5)},{k:'m.cars',move:'hipCars',dose:'5 دواير بطيئة كل رجل',rows:both(),rest:0}])]},
 {name:'ستايل',min:60,effort:'3 من 10',items:[...G('دخول وخروج',[
  {k:'branch',move:'comboBranch',dose:'3 × 4 مشي وبطيء، 12 دقيقة',rows:sets(3),rest:60,why:'لو اندفع عليك بعد البوش، رجلك جاهزة ورا للتيتشاجي.'},
  {k:'lines',move:'threeLines',dose:'10 دقايق: 30 شغل، 30 راحة، وتجمّد لحظة على كل خط',rows:[{k:'x',l:'10 جولات',work:30,off:30,n:10}],why:'التجميد بيوريك وزنك فين في كل مدى.'},
  {k:'soft',move:'softBall',dose:'4 × 6: تفادي صغير وبعده Punch شمال',rows:sets(4),rest:45,why:'تميل وترد، مش تهرب.'},
  {k:'clinch',move:'clinchEntry',dose:'12 دقيقة، والهدف 10 دخلات نضيفة من 10',rows:time(12),why:'الجزء الأول من ركلة الراس اللي بتحبها، من غير الركلة.'},
  {k:'angle',move:'angleExit',dose:'6 دقايق مشي',rows:time(6),why:'تسجّل وتخرج من الناحية اللي مش مستنيك فيها.'}]),...G('في دماغك',[firstAttack])]},calm()]};

days['2026-12-31']={name:'يوم السحب والعصب',min:165,effort:'6 من 10 في الأول، و3 من 10 في السكيل',cue:'عدّ بصوت عالي في كل ثبات. ما تكتمش نفسك.',
 parts:[{name:'سحب وعصب',why:'جذع ما بيتطبّقش، وضهر أعرض',min:75},{name:'سكيل على الأرض ومشي',why:'ارتفاع ومرونة من غير حمل على الكاحل',min:90,brk:'راحة 30 دقيقة. اشرب واقعد'}],
 rounds:[{name:'سحب وعصب',min:75,items:[...G('الكاحل',ankle(1)),...G('تسخين وسرعة',[
  {k:'bike',move:'bike',dose:'10 دقايق سهلة',rows:time(10)},
  {k:'bandDrive',move:'bandDrive',dose:'2 × 8 كل رجل: بسرعة فوق، وبهدوء تحت',rows:sidesets(2,{f:['reps']}),rest:90,why:'قوة رفع الركبة هي بداية كل ركلة.'},
  ]),...G('العصب',[
  {k:'splitHold',move:'splitHold',dose:'2 × 20 لـ 30 ثانية، اليمين قدّام الأول',rows:sidesets(2,sec(30)),rest:45,why:'رجل واقفة ما بتتنيش تحت الضغط.'},
  {k:'birdDog',move:'birdDog',dose:'2 × 10 ثواني كل ناحية',rows:sidesets(2,{hold:10}),rest:20,why:'ضهر ناشف وإنت رافع رجلك.'},
  {k:'splank',move:'sidePlank',dose:'3 وبعدين 2 وبعدين 1، كل ثبات 10 ثواني، كل ناحية',rows:both(),rest:30},
  ]),...G('سحب وكتف',[
  {k:'pulldown',move:'pulldown',dose:'2 × 8 لـ 10 وفاضل عندك 3. ابدأ من وزن يوم الأرقام',rows:sets(2,kr),rest:75},
  {k:'lateral',move:'lateral',dose:'2 × 12 لـ 15',rows:sets(2,kr),rest:60,why:'كتف أعرض وجارد ما بينزلش.'},
  {k:'row',move:'chestRow',dose:'2 × 8 لـ 10 وفاضل عندك 3',rows:sets(2,kr),rest:75},
  {k:'face',move:'facePull',dose:'2 × 12 لـ 15',rows:sets(2,kr),rest:60},
  {k:'cope',move:'copenhagen',dose:'2 × 15 لـ 20 ثانية كل ناحية. وجع في الضامة؟ وقّف',rows:sidesets(2,sec(20)),rest:45,why:'الضامة هي اللي بتشيل الرجل العالية.'},
  ]),...G('نَفَس، وخلصت',[
  {k:'burst',title:'Bike Bursts',move:'bike',dose:'4 مرات: 20 ثانية سريع، 80 ثانية سهل',rows:[{k:'x',l:'4 مرات',work:20,off:80,n:4}],why:'هجمة، راحة، هجمة. زي الماتش.'},
  {k:'hang',move:'deadHang',dose:'2 × 20 لـ 40 ثانية',rows:sets(2,sec(40)),rest:45}])]},
 {name:'سكيل على الأرض',min:60,effort:'3 من 10',items:[...G('رجل مفرودة',[
  {k:'floorF',move:'legLift',dose:'6 دقايق: عدّات بطيئة، بدّل بين الرجلين',rows:time(6),why:'نفس قوة الارتفاع، من غير تعب على الكاحل.'},
  {k:'floorS',move:'legLiftSide',dose:'6 دقايق: عدّات بطيئة، بدّل بين الناحيتين',rows:time(6)}]),...G('مرونة',[
  {k:'m.ninety',move:'ninety',dose:'7 دقايق بهدوء',rows:time(7)},{k:'m.cars',move:'hipCars',dose:'6 دقايق، دواير بطيئة',rows:time(6)},{k:'m.book',move:'openBook',dose:'7 دقايق، بدّل الناحية',rows:time(7),why:'صدر بيلفّ يعني وسط حر في الركلة.'},
  ]),...G('كور',[
  {k:'pallof',move:'pallof',dose:'2 × 10 خفيف كل ناحية',rows:sidesets(2),rest:30,why:'بيزقّك وإنت ما بتلفّش.'},
  ]),...G('مذاكرة',[
  {k:'shots',title:'3 لقطات من ركلاتك',dose:'10 دقايق: اختار 3 صور ثابتة من فيديوهات الأسبوع: الركبة، اللمسة، النزلة. قول إنت شايف إيه الأول وابعتهم في الشات',rows:one()},firstAttack])]},calm()]};

days['2027-01-01']={name:'تيست الجمعة',min:15,effort:'اختبار، وباقي اليوم راحة',cue:'ربع ساعة وتمشي. الراحة النهارده جزء من الخطة، ويومها مكسب.',
 rounds:[{name:'التيست',min:15,items:[
  {k:'warm',move:'bike',dose:'من 3 لـ 5 دقايق حركة سهلة',rows:time(4)},
  {k:'t.balance',move:'balance',dose:'3 محاولات كل رجل. هدف اليمين: 10 ثواني أحسن محاولة',rows:tries(3,3,sec()),rest:20},
  {k:'t.heel',move:'heelRaise',dose:'عدّ النضيف. الهدف 15 كل رجل',rows:both({f:['reps']}),rest:45,why:'الـ 15 بتفتح لك البوش من غير حيطة.'},
  {k:'t.push',move:'pushHold',dose:'ثبات كل ناحية. الهدف 15 ثانية',rows:stand(sec(45)),rest:45}]}]};

/* أهداف تيست الجمعة: خط الهدف في شاشة أرقامي */
const targets={'t.balance':{f:'sec',side:'R',l:'توازن، عين مقفولة، يمين',u:'ث',s:[['2027-01-01',10],['2027-01-08',12],['2027-01-15',14],['2027-01-22',16],['2027-01-29',18],['2027-02-05',20]]},
 't.heel':{f:'reps',l:'سمّانة برجل واحدة',u:'عدّة',s:[['2027-01-01',15],['2027-01-08',17],['2027-01-15',20],['2027-01-22',20],['2027-01-29',22],['2027-02-05',23]]},
 't.push':{f:'sec',l:'Push Hold',u:'ث',s:[['2027-01-01',15],['2027-01-08',18],['2027-01-15',20],['2027-01-22',23],['2027-01-29',27],['2027-02-05',30]]},
 't.splank':{f:'sec',l:'Side Plank',u:'ث',s:[['2027-01-08',45],['2027-01-15',50],['2027-01-22',50],['2027-01-29',55],['2027-02-05',60]]}};
/* لسه مقفولة: بالاسم بس، من غير حركة */
const locked=['نطّ وحبل وBounce','Doubles','الركلة السريعة على هدف','ركلة الراس بسرعة','Box Jump','Sprints','النطّ وإنت رافع الرجل القدّامية','الركلة من الـ Clinch في الماتش','Twist Kick','تلامس كامل'];
return{days,targets,locked,first:'2026-12-29'}})();
if(typeof module!=='undefined')module.exports=PLAN;
