/* سبورة الخط العربي: كتابة الحروف على الأسطر بخط النسخ والرقعة */
var KF='Amiri,"Traditional Arabic",serif',KB=330,KD=26;
function kT(x,y,s,size,col,j,dim){const t=T(x,y,s,{size,fill:col,bold:1},j);t.style.fontFamily=KF;if(dim)t.setAttribute('opacity',dim);return t;}
function kPen(x0,y0,x1,y1,dur,j,b){if(j)return;const p=T(x0,y0,'✏️',{size:38},j);an(p,'x',x0+';'+x1,dur,{b:b||0});an(p,'y',y0+';'+y1,dur,{b:b||0});an(p,'opacity','1;1;0',dur+.5,{kt:'0;.9;1',b:b||0});}
/* كتابة من اليمين إلى اليسار بكشف تدريجي للكلمة: a و b نسبتان من عرض الكلمة */
function kRTL(x,y,txt,size,col,w,a,b,dur,j,K,dim){let k=K;if(!k){const id='kw'+Math.random().toString(36).slice(2,8),cp=SV(svg,'clipPath',{id}),R=x+w/2,r=SV(cp,'rect',{x:R,y:y-size*1.1,width:0,height:size*2});const t=kT(x,y,txt,size,col,j,dim);t.setAttribute('clip-path','url(#'+id+')');k={r,R,w,t};}
  const R=k.R,xa=R-a*w,xb=R-b*w;
  if(j){k.r.setAttribute('x',xb);k.r.setAttribute('width',b*w);}else{an(k.r,'x',xa+';'+xb,dur);an(k.r,'width',(a*w)+';'+(b*w),dur);kPen(xa,y-size*.1,xb,y-size*.1,dur,j);}
  return k;}
/* كتابة من أعلى إلى أسفل (الألف) */
function kDown(x,y,txt,size,col,top,h,dur,j,b){const id='kd'+Math.random().toString(36).slice(2,8),cp=SV(svg,'clipPath',{id}),r=SV(cp,'rect',{x:x-size*.6,y:top,width:size*1.2,height:j?h:0});
  const t=kT(x,y,txt,size,col,j);t.setAttribute('clip-path','url(#'+id+')');if(!j){an(r,'height','0;'+h,dur,{b:b||0});kPen(x+22,top,x+22,top+h,dur,j,b);}return t;}
function kDot(x,y,col,j,r){r=r||9;return mk('rect',{x:-r,y:-r,width:2*r,height:2*r,fill:col,transform:'translate('+x+','+y+') rotate(45)'},j);}
function kPause(ms,msg){return{t:'',minMs:ms,ops:[[0,j=>{T(400,512,msg,{size:26,fill:SKY,bold:1},j);}]]};}
function kSheet(j,labels){const d=KD,B=KB;L(40,B,760,B,{stroke:'#ffffffee',w:4},j);L(40,B-5*d,760,B-5*d,{stroke:'#ffffff77',w:2},j);
  const e=L(40,B+3*d,760,B+3*d,{stroke:'#ffffff55',w:2},j);e.setAttribute('stroke-dasharray','10 8');const m=L(40,B-2*d,760,B-2*d,{stroke:'#ffffff22',w:1},j);m.setAttribute('stroke-dasharray','4 8');
  if(labels){[['السطر العلوي',B-5*d-10,YEL],['سطر القاعدة',B-10,GRN],['تحت السطر',B+3*d-10,SKY]].forEach(([s,y,c])=>{const t=T(712,y,s,{size:24,fill:c,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';});}}
/* الألف: ارتفاعها 5 نقاط */
var KAL={size:185,top:KB-5*KD-4,h:5*KD+10};
function kScene(fn){return fn;}
var KS={};
KS.k1=function(){const C=SCOL()[0],H=[0,j=>{CLR();ttl('حسّن خطك: خط النسخ',j,C);}],S=[];
 /* 1 — مقدمة */
 let K1;
 S.push(SC([{t:'أهلاً بكم في درس: حسّن خطّك. اليوم نتعلّم خطّ النسخ، وهو الخطّ الذي نقرؤه في الكتب والصحف، لأنّه واضح وجميل.',minMs:7000,ops:[H,[600,j=>{K1=kRTL(400,270,'النسخ',210,YEL,520,0,1,2.6,j);}],[3600,j=>{const t=T(400,420,'✏️  الكتابة الجميلة مهارة تتعلّمها بالتدريب',{size:26,fill:CH,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  {t:'اجلس معتدلاً، وضع الدفتر أمامك، وأمسك القلم بهدوء بثلاثة أصابع. الخطّ الجميل يحتاج إلى صبر وتدريب كلّ يوم.',minMs:8000,ops:[[0,j=>{CLR();ttl('حسّن خطك: خط النسخ',j,C);}],[300,j=>{[[170,'🪑','جلسة معتدلة',GRN],[400,'✏️','مسكة هادئة',YEL],[630,'🔁','تدريب كل يوم',PINK]].forEach(([x,e,s,c],i)=>{nChip(x,285,200,210,c,j);T(x,265,e,{size:78,fill:CH},j);const t=T(x,350,s,{size:26,fill:c,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';});}]]}]));
 /* 2 — الأسطر والنقطة */
 S.push(SC([{t:'قبل أن نكتب، نتعرّف على الأسطر. هذا سطر القاعدة. تقف عليه الحروف كما يقف الناس على الأرض.',minMs:6500,ops:[H,[400,j=>{L(40,KB,760,KB,{stroke:'#ffffffee',w:4},j);const t=T(400,KB-14,'سطر القاعدة',{size:26,fill:GRN,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  {t:'وهذا السطر العلوي. طول الألف يصل إليه.',minMs:4500,ops:[[300,j=>{L(40,KB-5*KD,760,KB-5*KD,{stroke:'#ffffff88',w:2},j);const t=T(400,KB-5*KD-12,'السطر العلوي',{size:26,fill:YEL,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  {t:'وهذا الخطّ المتقطّع تحت السطر. تنزل إليه الحروف التي لها ذيل، مثل الجيم.',minMs:6000,ops:[[300,j=>{const e=L(40,KB+3*KD,760,KB+3*KD,{stroke:'#ffffff66',w:2},j);e.setAttribute('stroke-dasharray','10 8');const t=T(400,KB+3*KD-12,'تحت السطر',{size:26,fill:SKY,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  {t:'ونقيس الحروف بنقطة القلم. هي المربّع المائل الذي يصنعه رأس القلم على الورقة. وارتفاع الألف في النسخ خمس نقاط تقريباً.',minMs:11000,ops:[[300,j=>{for(let i=0;i<5;i++){const y=KB-(i+.5)*KD;[()=>{kDot(110,y,PINK,j,9);const t=T(150,y+9,String(i+1),{size:24,fill:PINK,bold:1},j);}][0]();}}]]}]));
 /* 3 — الألف */
 let A1;
 S.push(SC([{t:'نبدأ بحرف الألف. ضع القلم عند السطر العلوي.',minMs:5000,ops:[H,[200,j=>{kSheet(j,1);kT(400,KB,'ا',KAL.size,CH,j,.22);const c=mk('circle',{cx:400,cy:KB-5*KD,r:15,fill:'none',stroke:'#ff6b6b','stroke-width':5},j);const t=T(520,KB-5*KD+10,'ابدأ من هنا',{size:26,fill:'#ff8787',bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  {t:'ثم اسحبه إلى الأسفل في خطّ مستقيم، بيد ثابتة، وبدون تردّد.',minMs:5500,ops:[[200,j=>kDown(400,KB,'ا',KAL.size,YEL,KAL.top,KAL.h,2.4,j)]]},
  {t:'وتوقّف عند سطر القاعدة، ثم ارفع القلم. الألف مستقيمة، وليست مائلة.',minMs:5500,ops:[[300,j=>{const t=T(520,KB-60,'↓ مستقيمة',{size:28,fill:GRN,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  kPause(7000,'✍️ والآن اكتب ألفاً على دفترك'),
  {t:'الآن نكتب ثلاث ألفات. كلّها بالارتفاع نفسه، وبينها مسافات متساوية.',minMs:8000,ops:[[0,j=>{CLR();ttl('حسّن خطك: خط النسخ',j,C);kSheet(j,0);}],[300,j=>kDown(560,KB,'ا',KAL.size,YEL,KAL.top,KAL.h,1.4,j)],[2200,j=>kDown(400,KB,'ا',KAL.size,GRN,KAL.top,KAL.h,1.4,j)],[4100,j=>kDown(240,KB,'ا',KAL.size,PINK,KAL.top,KAL.h,1.4,j)]]},
  kPause(8000,'✍️ اكتب صفّاً كاملاً من الألفات')]));
 /* 4 — الباء */
 let B1;
 S.push(SC([{t:'حرف الباء ينام على سطر القاعدة، مثل قارب صغير على الماء.',minMs:5500,ops:[H,[200,j=>{kSheet(j,1);kT(400,KB,'ٮ',KAL.size,CH,j,.22);}]]},
  {t:'نبدأ من اليمين، ونسحب القلم إلى اليسار في قاعدة منبسطة، ثم نرفع الطرف الأيسر قليلاً.',minMs:7000,ops:[[200,j=>{B1=kRTL(400,KB,'ٮ',KAL.size,YEL,170,0,1,2.6,j);}]]},
  {t:'وفي النهاية نضع نقطة واحدة تحت الجسم. النقطة تأتي دائماً بعد أن ننتهي من الحرف.',minMs:7500,ops:[[400,j=>{kDot(400,KB+1.6*KD,PINK,j,11);const t=T(400,KB+3*KD+34,'نقطة واحدة من تحت',{size:26,fill:PINK,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  kPause(7500,'✍️ اكتب الباء ثلاث مرات على دفترك')]));
 /* 5 — الباء والتاء والثاء */
 S.push(SC([{t:'الباء والتاء والثاء إخوة. لهم الجسم نفسه، والفرق في النقط فقط.',minMs:6500,ops:[H,[200,j=>{kSheet(j,0);[[600,YEL],[400,GRN],[200,PINK]].forEach(([x,c])=>kT(x,KB,'ٮ',150,c,j));}]]},
  {t:'الباء نقطة واحدة من تحت.',minMs:3800,ops:[[200,j=>{kDot(600,KB+1.4*KD,YEL,j,10);}]]},
  {t:'والتاء نقطتان من فوق.',minMs:3800,ops:[[200,j=>{kDot(385,KB-2.6*KD,GRN,j,10);kDot(415,KB-2.6*KD,GRN,j,10);}]]},
  {t:'والثاء ثلاث نقاط من فوق: اثنتان، وفوقهما واحدة.',minMs:5200,ops:[[200,j=>{kDot(185,KB-2.2*KD,PINK,j,10);kDot(215,KB-2.2*KD,PINK,j,10);kDot(200,KB-3.1*KD,PINK,j,10);}]]},
  {t:'انتبه: النقط صغيرة، ومتساوية، وقريبة من الحرف.',minMs:5000,ops:[]},
  kPause(8000,'✍️ اكتب الباء والتاء والثاء على دفترك')]));
 /* 6 — كلمة باب */
 let W1;const WX=400,WW=229,WS=170;
 S.push(SC([{t:'هيّا نكتب كلمة كاملة: باب. تُكتب الكلمة من اليمين إلى اليسار.',minMs:6500,ops:[H,[200,j=>{kSheet(j,1);kT(WX,KB,'ٮاٮ',WS,CH,j,.2);W1=kRTL(WX,KB,'ٮاٮ',WS,YEL,WW,0,0,0,true);}]]},
  {t:'نكتب الباء من اليمين، ثم نصلها بالألف.',minMs:5500,ops:[[200,j=>{W1=kRTL(WX,KB,'ٮاٮ',WS,YEL,WW,0,.34,2.2,j,W1);}]]},
  {t:'والألف لا تتّصل بما بعدها، فنرفع القلم ونكتب الباء الأخيرة.',minMs:6000,ops:[[200,j=>{W1=kRTL(WX,KB,'ٮاٮ',WS,YEL,WW,.34,1,2.4,j,W1);}]]},
  {t:'وأخيراً نضع النقطتين تحت الباءين، بعد أن تنتهي الكلمة كلّها.',minMs:6000,ops:[[300,j=>{kDot(498,KB+1.5*KD,PINK,j,11);}],[1300,j=>{kDot(364,KB+1.5*KD,PINK,j,11);}]]},
  kPause(9000,'✍️ اكتب كلمة «باب» خمس مرّات')]));
 /* 7 — خلاصة */
 S.push(SC([{t:'أحسنت! تعلّمنا اليوم أربعة أشياء.',minMs:3500,ops:[H,[200,j=>{}]]},
  {t:'الأسطر ونقطة القلم.',minMs:3000,ops:[[0,j=>{const t=T(400,170,'✔  الأسطر ونقطة القلم',{size:38,fill:YEL,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  {t:'كتابة الألف مستقيمة من أعلى إلى أسفل.',minMs:3500,ops:[[0,j=>{const t=T(400,250,'✔  الألف: خمس نقاط، مستقيمة',{size:38,fill:GRN,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  {t:'والباء والتاء والثاء، ونقطها.',minMs:3500,ops:[[0,j=>{const t=T(400,330,'✔  الباء والتاء والثاء',{size:38,fill:SKY,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]},
  {t:'وكتابة كلمة: باب. تدرّب كلّ يوم عشر دقائق، وسترى خطّك يتحسّن.',minMs:7000,ops:[[0,j=>{const t=T(400,410,'✔  كلمة «باب» كاملة',{size:38,fill:PINK,bold:1},j);t.style.fontFamily='Alexandria,Tahoma,sans-serif';}]]}]));
 return S;};
var KHD={k1:{t:'حسّن خطك: خط النسخ — الأسطر والألف والباء'}};
TPL.vkhat={def:'k1',fields:['k1'],w:100,title:p=>KHD[p[0]]?KHD[p[0]].t:'',check:v=>KHD[v[0]]?'':'مفتاح غير معروف',build:p=>{VH=540;return KS[p[0]]();}};
