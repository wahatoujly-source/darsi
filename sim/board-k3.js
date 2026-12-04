/* دروس الخط الخاصة: المسافات، الصفحة والأسطر، علامات الترقيم */
function kW(t,size){const m=window.KPW&&KPW[t];return (m?m[0]:60)*size/100;}
/* صفّ كلمات من اليمين إلى اليسار: tokens=[{t,att}] att: 'p' ملاصقة لما قبلها، 'n' ملاصقة لما بعدها */
function kRow(tk,size,y,gap,col,j,o){o=o||{};const sm=Math.max(1,size*.02),ws=tk.map(t=>kW(t.t,size)),gs=tk.map((t,i)=>i===0?0:(t.att==='p'||tk[i-1].att==='n')?sm:gap);
 const tot=ws.reduce((a,b)=>a+b,0)+gs.reduce((a,b)=>a+b,0);let xr=400+tot/2;const out=[];
 tk.forEach((t,i)=>{xr-=gs[i];const x=xr-ws[i]/2;const MR={'(':')',')':'(','«':'»','»':'«'};const e=kT(x,y,MR[t.t]||t.t,size,t.c||col,j);out.push({x,w:ws[i],r:xr,l:xr-ws[i],e,t});xr-=ws[i];});return out;}
function kBase(y,j,c){L(60,y+8,740,y+8,{stroke:c||'#ffffff55',w:2},j);}
function kBr(xr,xl,y,col,j,txt){/* قوس مسافة بين xr و xl */L(xl,y,xr,y,{stroke:col,w:4},j);L(xl,y-9,xl,y+9,{stroke:col,w:4},j);L(xr,y-9,xr,y+9,{stroke:col,w:4},j);if(txt)lab2((xl+xr)/2,y+34,txt,col,22,j);}
function lab2(x,y,s,c,sz,j){const e=T(x,y,s,{size:sz||24,fill:c,bold:1},j);e.style.fontFamily='Alexandria,Tahoma,sans-serif';return e;}
var KSZ=(tk,max)=>{const tot=tk.reduce((a,t)=>a+kW(t.t,100),0);return Math.min(95,Math.floor(95*max/Math.max(tot+tk.length*40*.95,1)));};
function kTitle(t,col){return[0,j=>{CLR();ttl(t,j,col);}];}

KS.n15=function(){const T0='حسّن خطك: المسافة بين الكلمات',C=SCOL()[2],H=kTitle(T0,C),S=[],ws=['ذهب','الولد','إلى','المدرسة'].map(t=>({t})),sz=50,d=sz*KD/170;
 const row=(y,gap,lb,lc)=>j=>{kRow(ws,sz,y,gap,CH,j);kBase(y,j);lab2(690,y-46,lb,lc,22,j);};
 S.push(SC([{t:'المسافة بين الكلمات تسهّل القراءة وتجمّل السطر. هذه ثلاث كتابات للجملة نفسها.',minMs:6500,ops:[H]},
  {t:'في الأولى الكلمات ملتصقة تقريباً، فيصعب قراءتها.',minMs:4500,ops:[[0,row(190,3,'✗ ملتصقة',RED)]]},
  {t:'وفي الثانية متباعدة جداً، فتتفكّك الجملة.',minMs:4500,ops:[[0,row(300,60,'✗ متباعدة',RED)]]},
  {t:'وهذه الثالثة مناسبة: مسافة صغيرة وثابتة.',minMs:5000,ops:[[0,row(410,3*d,'✓ مناسبة',GRN)]]}]));
 const w2=[{t:'ذهب'},{t:'الولد'}],s2=130,d2=s2*KD/170;
 S.push(SC([{t:'ونقيس المسافة المناسبة بنقط القلم: تقارب ثلاث نقاط تقريباً، بين آخر حرف في الكلمة وأول حرف في التي بعدها.',minMs:9000,ops:[H,[200,j=>{kSheet(j,0);const r=kRow(w2,s2,KB,3*d2,YEL,j);const xr=r[0].l,xl=r[1].r;for(let i=0;i<3;i++)kDot(xl+(xr-xl)*(i+.5)/3,KB-d2*1.2,PINK,j,Math.max(5,d2*.38));lab2((xl+xr)/2,KB+60,'ثلاث نقاط',PINK,26,j);}]]},
  {t:'ويجب أن تكون المسافة نفسها بين كل كلمتين في السطر كله، فلا تضيق مرة وتتسع مرة.',minMs:6500,ops:[[0,j=>{CLR();ttl(T0,j,C);const ww=ws,r=kRow(ww,62,300,3*(62*KD/170),CH,j);kBase(300,j);for(let i=0;i<r.length-1;i++)kBr(r[i].l,r[i+1].r,360,GRN,j);lab2(400,440,'مسافات متساوية',GRN,26,j);}]]}]));
 const w3=[{t:'دار'},{t:'الولد'}],s3=120,d3=s3*KD/170;
 S.push(SC([{t:'وبعض الحروف لا تتصل بما بعدها، مثل الألف والدال والراء والواو. نترك بعدها فراغاً صغيراً داخل الكلمة، أصغر بكثير من الفراغ بين الكلمتين.',minMs:10500,ops:[H,[200,j=>{kSheet(j,0);const r=kRow(w3,s3,KB,3.2*d3,CH,j),a=KPW['دار'][1],wd=r[0],sc=s3/100,x0=wd.l,x1=x0+a[0][0]*sc;kDot(wd.r-a[0][0]*sc-a[0][1]*sc,KB+1.6*KD,PINK,j,8);lab2(wd.x+20,KB+3*KD+34,'فراغ صغير داخل الكلمة',PINK,22,j);kBr(r[0].l,r[1].r,KB+1.4*KD,YEL,j);lab2((r[0].l+r[1].r)/2,KB+3*KD+74,'فراغ أكبر بين الكلمتين',YEL,22,j);}]]}]));
 let st={};
 S.push(SC([{t:'والآن نكتب جملة: ذهب الولد إلى المدرسة. وننتبه للمسافات.',minMs:7000,ops:[H,[200,j=>{kSheet(j,0);const r=kRow(ws,70,KB,3*(70*KD/170),CH,j);r.forEach(o=>o.e.setAttribute('opacity',.2));r.forEach((o,i)=>{const s={};kRTL(o.x,KB,o.t.t,70,YEL,o.w,0,1,1.2,j,null);});}]]},
  kPause(8000,'✍️ اكتب الجملة، وانتبه لأن تكون المسافات متساوية')]));
 S.push(SC([{t:'أحسنت! تذكّر: مسافة صغيرة وثابتة بين الكلمات، وفراغ أصغر داخل الكلمة بعد الحروف التي لا تتصل.',minMs:7000,ops:[H,[200,j=>{lab2(400,230,'✔ ثلاث نقاط بين الكلمات',YEL,36,j);lab2(400,310,'✔ المسافة نفسها في السطر كله',GRN,36,j);lab2(400,390,'✔ فراغ أصغر داخل الكلمة',SKY,36,j);}]]}]));
 return S;};

KS.n16=function(){const T0='حسّن خطك: الصفحة والأسطر',C=SCOL()[3],H=kTitle(T0,C),S=[],PX=210,PW=380,PT=75,PH=420,RM=560,LM=240,YS=Array.from({length:8},(_,i)=>140+i*42);
 const page=j=>{SV(svg,'rect',{x:PX,y:PT,width:PW,height:PH,rx:10,fill:'#fffdf5',stroke:'#e7dcc0','stroke-width':4});YS.forEach(y=>L(PX+10,y,PX+PW-10,y,{stroke:'#9ec5d8',w:1.5},j));};
 const margins=j=>{const a=L(RM,PT+8,RM,PT+PH-8,{stroke:'#e03131',w:2.5},j);a.setAttribute('stroke-dasharray','8 6');const b=L(LM,PT+8,LM,PT+PH-8,{stroke:'#1971c2',w:2.5},j);b.setAttribute('stroke-dasharray','8 6');};
 const sA=[560,538,568,548,574,540,562,552],eA=[260,290,252,278,245,300,256,270],eB=[242,244,241,243,240,242,243,241];
 let bars=[];
 const mkbars=(j,starts,ends)=>{bars.forEach(b=>b.remove());bars=[];YS.slice(0,7).forEach((y,i)=>{const e=SV(svg,'rect',{x:ends[i],y:y-17,width:starts[i]-ends[i],height:12,rx:6,fill:i%2?'#4263eb':'#2b8a3e',opacity:.85});bars.push(e);});};
 const to=(starts,ends,dur)=>YS.slice(0,7).forEach((y,i)=>{const b=bars[i];an(b,'x',b.getAttribute('x')+';'+ends[i],dur);an(b,'width',b.getAttribute('width')+';'+(starts[i]-ends[i]),dur);b.setAttribute('x',ends[i]);b.setAttribute('width',starts[i]-ends[i]);});
 const cap=(s,c,j)=>lab2(700,PT+30,s,c,26,j);
 S.push(SC([{t:'الصفحة لوحة واحدة. وكما يرتّب الرسّام لوحته، نرتّب نحن الكتابة على الصفحة.',minMs:6500,ops:[H,[200,j=>page(j)]]},
  {t:'نبدأ بالهوامش: نترك هامشاً على اليمين وهامشاً على اليسار، ونرسم لهما خطّين خفيفين بقلم الرصاص.',minMs:7500,ops:[[200,j=>{margins(j);lab2(690,200,'هامش أيمن',RED,24,j);lab2(110,200,'هامش أيسر',SKY,24,j);}]]},
  {t:'هنا الأسطر تبدأ من أماكن مختلفة، فتبدو الصفحة مضطربة.',minMs:5000,ops:[[200,j=>{mkbars(j,sA,eA);cap('✗ بداية مضطربة',RED,j);}]]},
  {t:'بداية السطر: نبدأ كل الأسطر من خطّ الهامش الأيمن، فتكون على استقامة واحدة.',minMs:6500,ops:[[200,j=>{if(j){mkbars(j,sA.map(()=>RM),eA);}else to(sA.map(()=>RM),eA,1.6);lab2(700,PT+66,'✓ بداية واحدة',GRN,26,j);}]]},
  {t:'ونهاية السطر: نحاول أن تنتهي الأسطر قرب الهامش الأيسر. وإن بقي فراغ صغير مددنا حرفاً في كلمة مدّاً خفيفاً، بدل أن نترك السطر قصيراً.',minMs:10500,ops:[[300,j=>{if(j)mkbars(j,sA.map(()=>RM),eB);else to(sA.map(()=>RM),eB,2.2);lab2(110,PT+66,'✓ نهاية واحدة',GRN,26,j);}]]},
  {t:'ولا نقطع الكلمة الواحدة بين سطرين، بل ننقلها كلها إلى السطر التالي.',minMs:6000,ops:[[0,j=>{lab2(110,PT+260,'✗ لا نقطع الكلمة',RED,22,j);lab2(110,PT+296,'✓ ننقلها كلها',GRN,22,j);lab2(110,PT+340,'مدّ خفيف',PINK,22,j);}]]}]));
 /* المسافة بين الأسطر */
 const s7=84;
 S.push(SC([{t:'المسافة بين سطر وسطر: ثابتة، وتكفي كي لا تلمس الحروف النازلة من السطر العلوي الحروف الطالعة من السطر السفلي.',minMs:10500,ops:[H,[200,j=>{
   [[250,90,'✗ أسطر متقاربة',RED],[560,150,'✓ مسافة مناسبة',GRN]].forEach(([cx,gap,lb,lc])=>{
     const a=kT(cx,170,'الحجر',s7,CH,j),b=kT(cx,170+gap,'الفجر',s7,CH,j);
     lab2(cx,PH+25,lb,lc,26,j);});}]]}]));
 S.push(SC([{t:'العنوان نكتبه في منتصف السطر، ونترك بعده سطراً فارغاً قبل أن نبدأ الكتابة.',minMs:6500,ops:[H,[200,j=>{page(j);margins(j);const t=SV(svg,'rect',{x:350,y:YS[0]-20,width:100,height:16,rx:8,fill:'#e8590c'});lab2(400,PT+PH+30,'عنوان في المنتصف + سطر فارغ',YEL,24,j);mkbars(j,sA.map(()=>RM),eB);bars[1].remove();bars[1]=SV(svg,'rect',{x:0,y:0,width:0,height:0});}]]}]));
 /* لوحة كاملة */
 const lines=['جاء الربيع بالورد','وغردت العصافير','على الأشجار العالية','فخرج الأولاد فرحين'];const fs=Math.floor(Math.min(...lines.map(s=>(RM-LM-6)/kW(s,100)*100)));
 S.push(SC([{t:'والآن انظر إلى الصفحة كلها كأنها لوحة: هوامش متساوية، وأسطر مستقيمة، وحروف بحجم واحد، وفراغات منتظمة.',minMs:8500,ops:[H,[200,j=>{page(j);margins(j);const t=kT(400,YS[0]-4,'الربيع',fs+6,'#e8590c',j);lines.forEach((s,i)=>{const e=kT(0,YS[i+2]-4,s,fs,'#2d3436',j);e.style.textAnchor='start';e.setAttribute('x',RM-2);});}]]},
  {t:'وهناك ثلاثة أشياء تبقى ثابتة في الصفحة كلها: ميل القلم، وحجم الحرف، وبُعد النقط عن الحروف.',minMs:7500,ops:[[0,j=>{CLR();ttl(T0,j,C);[[170,'✏️','ميل القلم ثابت',YEL],[400,'🔠','حجم الحرف ثابت',GRN],[630,'⚫','بعد النقط ثابت',PINK]].forEach(([x,e,s,c])=>{nChip(x,285,200,210,c,j);T(x,265,e,{size:78,fill:CH},j);lab2(x,350,s,c,24,j);});}]]},
  kPause(9000,'✍️ اكتب فقرة من أربعة أسطر على صفحة بهوامش'),
  {t:'أحسنت! تذكّر: بداية واحدة، ونهاية واحدة، ومسافة ثابتة بين الأسطر، وعنوان في المنتصف.',minMs:6500,ops:[[0,j=>{CLR();ttl(T0,j,C);lab2(400,200,'✔ بداية الأسطر واحدة',YEL,36,j);lab2(400,270,'✔ نهاية الأسطر واحدة',GRN,36,j);lab2(400,340,'✔ مسافة ثابتة بين الأسطر',SKY,36,j);lab2(400,410,'✔ عنوان في المنتصف',PINK,36,j);}]]}]));
 return S;};

/* علامات الترقيم */
function kPunct(key,title,items,extra){return()=>{const C=SCOL()[(key.charCodeAt(2))%6],H=kTitle(title,C),S=[];
 items.forEach((it,ii)=>{const tk=it.tk,size=Math.min(110,Math.floor(700/(tk.reduce((a,t)=>a+kW(t.t,100),0)/100+0.46*tk.length))),gap=3*(size*KD/170);
  const wrong=tk.map(t=>t.att?Object.assign({},t,{att:null}):t);
  S.push(SC([{t:`${it.name}: ${it.rule}`,minMs:9500,ops:[H,[200,j=>{kBase(250,j);const r=kRow(tk.map(t=>Object.assign({},t,{c:t.m?PINK:null})),size,250,gap,CH,j);lab2(690,160,'✓ الصحيح',GRN,26,j);const m=r.filter(o=>o.t.m)[0];if(m)lab2(m.x,320,it.name,PINK,26,j);}]]},
   {t:it.bad,minMs:6500,ops:[[0,j=>{kBase(430,j);const r=kRow(wrong.map(t=>Object.assign({},t,{c:t.m?RED:null})),size,430,gap*(it.bgap||1.6),CH,j);lab2(690,340,'✗ خطأ',RED,26,j);}]]},
   kPause(6000,'✍️ اكتب الجملة على دفترك، وانتبه للعلامة ومكانها')]));});
 S.push(SC([{t:extra,minMs:7500,ops:[H,[200,j=>{items.forEach((it,i)=>{const m=it.tk.find(t=>t.m);lab2(400+(items.length-1)*80-i*160,250,m?m.t:'',PINK,90,j);lab2(400+(items.length-1)*80-i*160,310,it.name,CH,22,j);});}]]}]));
 return S;};}
var P=(t,o)=>Object.assign({t},o||{});
KS.n17=kPunct('n17','حسّن خطك: علامات الترقيم (1)',[
 {name:'النقطة',tk:[P('ذهب'),P('الولد'),P('إلى'),P('المدرسة'),P('.',{att:'p',m:1})],rule:'نكتبها في آخر الجملة، ملاصقة لآخر حرف بلا مسافة قبلها، وتقف على سطر القاعدة. وبعدها مسافة قبل أن نبدأ جملة جديدة.',bad:'وهنا تُركت مسافة قبل النقطة، فانفصلت عن الجملة. هذا خطأ.'},
 {name:'الفاصلة',tk:[P('زرت'),P('جدي'),P('،',{att:'p',m:1}),P('وجدتي'),P('،',{att:'p',m:1}),P('وعمي')],rule:'نستعملها بين الكلمات المتشابهة. نلصقها بالكلمة التي قبلها، ثم نترك بعدها مسافة. وشكلها كالتسعة المقلوبة.',bad:'وهنا انفصلت الفاصلة عن الكلمة، وبدت كأنها تتبع الكلمة التي بعدها. هذا خطأ.'},
 {name:'الفاصلة المنقوطة',tk:[P('اجتهد'),P('سعيد'),P('؛',{att:'p',m:1}),P('فنجح')],rule:'نستعملها حين يكون ما بعدها سبباً أو نتيجة لما قبلها. نلصقها بالكلمة، وبعدها مسافة.',bad:'وهنا تُركت مسافة قبلها فانفصلت. هذا خطأ.'},
 {name:'النقطتان',tk:[P('قال'),P('المعلم'),P(':',{att:'p',m:1}),P('اكتبوا'),P('الدرس')],rule:'نكتبهما بعد كلمة القول، أو قبل التفصيل. نلصقهما بالكلمة، وبعدهما مسافة.',bad:'وهنا انفصلت النقطتان عن الكلمة. هذا خطأ.'}],
 'أربع علامات: النقطة والفاصلة والفاصلة المنقوطة والنقطتان. القاعدة واحدة: تلتصق بالكلمة التي قبلها، وتترك بعدها مسافة.');
KS.n18=kPunct('n18','حسّن خطك: علامات الترقيم (2)',[
 {name:'علامة الاستفهام',tk:[P('أين'),P('ذهب'),P('الولد'),P('؟',{att:'p',m:1})],rule:'نكتبها في آخر الجملة التي نسأل بها، ملاصقة لآخر كلمة. وشكلها في العربية معكوس عن الإنجليزية، لأننا نكتب من اليمين.',bad:'وهنا انفصلت علامة الاستفهام. هذا خطأ.'},
 {name:'علامة التعجب',tk:[P('ما'),P('أجمل'),P('السماء'),P('!',{att:'p',m:1})],rule:'نكتبها بعد الجملة التي نتعجّب بها أو ننادي بها، ملاصقة لآخر كلمة.',bad:'وهنا تُركت مسافة قبلها. هذا خطأ.'},
 {name:'القوسان',tk:[P('قرأت'),P('قصة'),P('(',{att:'n',m:1}),P('الأسد'),P('والفأر'),P(')',{att:'p',m:1}),P('البارحة')],rule:'يحيطان بالكلام من غير مسافة بينهما وبينه، وتكون المسافة قبل القوس الأول وبعد القوس الثاني.',bad:'وهنا تُركت مسافة داخل القوسين. هذا خطأ.'},
 {name:'علامتا التنصيص',tk:[P('قال'),P('المعلم'),P(':',{att:'p'}),P('«',{att:'n',m:1}),P('اقرأ'),P('»',{att:'p',m:1})],rule:'نضع بينهما كلام غيرنا كما قيل، ونلصقهما بالكلام بلا مسافة.',bad:'وهنا تُركت مسافة داخل العلامتين. هذا خطأ.'}],
 'والآن علامات جديدة: الاستفهام والتعجب والقوسان والتنصيص. وتذكّر قاعدة مهمة: لا نبدأ سطراً جديداً بعلامة ترقيم، بل نبقيها مع الكلمة التي قبلها.');
if(window.KHL){KHD.n15={t:'حسّن خطك: المسافة بين الكلمات'};KHD.n16={t:'حسّن خطك: الصفحة والأسطر'};KHD.n17={t:'حسّن خطك: علامات الترقيم (1)'};KHD.n18={t:'حسّن خطك: علامات الترقيم (2)'};}
