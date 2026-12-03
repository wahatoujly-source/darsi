/* قوالب السبورة الإضافية — كلها تحسب بالكود (لا أخطاء حسابية) وتُنطَق خطوة خطوة */
var TPL={};
const MN='−';
function gcd2(a,b){a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;}
function lcm2(a,b){return a/gcd2(a,b)*b;}
function fr(n,d){if(d<0){n=-n;d=-d;}const g=gcd2(n,d)||1;n/=g;d/=g;return d===1?String(n):n+'/'+d;}
function sg(x){return String(x).replace(/-/g,MN);}
function sp(x){x=String(x);return x.charAt(0)==='-'?'سالب '+x.slice(1):x;}
function rnd(x,k){return Math.round(x*Math.pow(10,k))/Math.pow(10,k);}
function term(c,sym){if(c===0)return null;const a=Math.abs(c);return{neg:c<0,s:(sym&&a===1?'':String(a))+(sym||'')};}
function poly(ts){let o='';ts.forEach(([c,sym])=>{const t=term(c,sym);if(!t)return;o+=o?(t.neg?' '+MN+' ':' + ')+t.s:(t.neg?MN:'')+t.s;});return o||'0';}
function polySay(ts){let o='';ts.forEach(([c,sym])=>{const t=term(c,sym);if(!t)return;const w=(sym?(Math.abs(c)===1?'':Math.abs(c)+' ')+sym.replace('²',' تربيع').replace('³',' تكعيب'):Math.abs(c));o+=o?(t.neg?' ناقص ':' زائد ')+w:(t.neg?'سالب ':'')+w;});return o||'صفر';}
function cx(a,v){return a===1?v:a===-1?MN+v:a+v;}
/* لوحة أسطر: rows = [{m:'المعادلة', s:'النطق', n:'ملاحظة صغيرة', c:'g|y|p', opt:1}] */
function LN(rows,keep){
  const N=rows.length,hasF=rows.some(r=>/\d+\/\d+/.test(String(r.m))),gap=Math.max(N>6?Math.floor(560/N):92,hasF?124:0),sc=[];S={};Y=Object.assign({},Y0);VH=Math.max(540,70+N*gap+40);
  rows.forEach((r,i)=>{
    const y=70+i*gap+gap*0.55;
    sc.push(SC([{t:r.s,opt:r.opt,ops:[[0,j=>{const size=Math.min(58,Math.floor(740/(Math.max(String(r.m).length,1)*0.56)));
      T(400,y,r.m,{size,fill:r.c==='g'?GRN:r.c==='y'?YEL:r.c==='p'?PINK:CH,bold:r.c?1:0},j);if(r.n)T(400,y+gap*(hasF?0.44:0.36),r.n,{size:23,fill:YEL},j);}]]}]));});
  return sc;
}
const nump=v=>{const x=parseFloat(v);return isFinite(x)?x:NaN;};
const allNum=v=>v.every(x=>isFinite(parseFloat(x)));
/* ---------- معادلة خطية: ax + b = c ---------- */
TPL.veq={def:'2,3,11',fields:['أ','ب','ج'],w:64,title:p=>`حل المعادلة: ${poly([[+p[0],'س'],[+p[1],'']])} = ${sg(p[2])}`,
 check:v=>(!allNum(v)||+v[0]===0)?'اكتب ثلاثة أعداد (أ لا تساوي صفراً): أ س + ب = ج':'',
 build:p=>{const a=+p[0],b=+p[1],c=+p[2],r=c-b,x=fr(r,a);const L=poly([[a,'س'],[b,'']]);
  const rows=[{m:`${L} = ${sg(c)}`,s:`لنحل المعادلة ${polySay([[a,'س'],[b,'']])} يساوي ${sp(c)}. هدفنا أن نجد قيمة س وحدها.`}];
  if(b!==0)rows.push({m:`${poly([[a,'س']])} = ${sg(c)} ${b>0?MN:'+'} ${Math.abs(b)} = ${sg(r)}`,s:`${b>0?'نطرح':'نضيف'} ${Math.abs(b)} ${b>0?'من':'إلى'} الطرفين، فيصبح ${polySay([[a,'س']])} يساوي ${sp(r)}.`,n:`نفعل الشيء نفسه في الطرفين`,c:'y'});
  if(a!==1)rows.push({m:`س = ${sg(r)} ÷ ${sg(a)} = ${sg(x)}`,s:`نقسم الطرفين على ${sp(a)}، فتكون س تساوي ${sp(x)}.`,c:'g'});
  else rows.push({m:`س = ${sg(x)}`,s:`إذن س تساوي ${sp(x)}.`,c:'g'});
  rows.push({m:`${poly([[a,'']])}×(${sg(x)}) ${b<0?MN:'+'} ${Math.abs(b)} = ${sg(c)} ✓`,s:`للتحقق نعوّض بقيمة س في المعادلة الأصلية فنحصل على ${sp(c)}، فالحل صحيح.`,n:'التحقق',opt:1});
  return LN(rows);}};
/* ---------- ضرب مقدارين جبريين (أس+ب)(جس+د) ---------- */
TPL.vexp={def:'1,2,1,3',fields:['أ','ب','ج','د'],w:60,title:p=>`فك القوسين: (${poly([[+p[0],'س'],[+p[1],'']])})(${poly([[+p[2],'س'],[+p[3],'']])})`,
 check:v=>!allNum(v)?'اكتب 4 أعداد: (أس+ب)(جس+د)':'',
 build:p=>{const [a,b,c,d]=p.map(Number);const A=poly([[a,'س'],[b,'']]),B=poly([[c,'س'],[d,'']]);
  const t1=a*c,t2=a*d,t3=b*c,t4=b*d,mid=t2+t3;
  return LN([{m:`(${A})(${B})`,s:`لنفك القوسين ونضرب كل حد في القوس الأول في كل حد في القوس الثاني.`},
   {m:poly([[t1,'س²'],[t2,'س'],[t3,'س'],[t4,'']]),s:`نضرب الحدود: ${polySay([[a,'س']])} في ${polySay([[c,'س']])} يساوي ${polySay([[t1,'س²']])}، و${polySay([[a,'س']])} في ${sp(d)} يساوي ${polySay([[t2,'س']])}، و${sp(b)} في ${polySay([[c,'س']])} يساوي ${polySay([[t3,'س']])}، و${sp(b)} في ${sp(d)} يساوي ${sp(t4)}.`,n:'كل حد في كل حد',c:'y'},
   {m:poly([[t1,'س²'],[mid,'س'],[t4,'']]),s:`نجمع الحدود المتشابهة: ${polySay([[t2,'س']])} مع ${polySay([[t3,'س']])} يساويان ${polySay([[mid,'س']])}.`,n:'نجمع الحدود المتشابهة',c:'g'}]);}};
/* ---------- مربع المقدار (أس+ب)² ---------- */
TPL.vsqr={def:'1,3',fields:['أ','ب'],w:64,title:p=>`مفكوك: (${poly([[+p[0],'س'],[+p[1],'']])})²`,check:v=>!allNum(v)?'اكتب عددين: (أس+ب)²':'',
 build:p=>{const a=+p[0],b=+p[1];const A=poly([[a,'س'],[b,'']]);const t1=a*a,t2=2*a*b,t3=b*b;
  return LN([{m:`(${A})² = (${A})(${A})`,s:`مربع المقدار يعني ضربه في نفسه.`},
   {m:`(${poly([[a,'س']])})² ${b<0?MN:'+'} 2×(${poly([[a,'س']])})×(${Math.abs(b)}) + (${b})²`.replace('+ 2×','+ 2×'),s:`القانون: مربع الحد الأول، زائد ضعف حاصل ضرب الحدين، زائد مربع الحد الثاني.`,n:'(أ + ب)² = أ² + 2أب + ب²',c:'y'},
   {m:poly([[t1,'س²'],[t2,'س'],[t3,'']]),s:`فيكون الناتج ${polySay([[t1,'س²'],[t2,'س'],[t3,'']])}.`,c:'g'}]);}};
/* ---------- الفرق بين مربعين (أس+ب)(أس−ب) ---------- */
TPL.vdsq={def:'2,5',fields:['أ','ب'],w:64,title:p=>`(${poly([[+p[0],'س'],[+p[1],'']])})(${poly([[+p[0],'س'],[-p[1],'']])})`,check:v=>!allNum(v)?'اكتب عددين':'',
 build:p=>{const a=+p[0],b=Math.abs(+p[1]);const t1=a*a,t2=b*b;
  return LN([{m:`(${poly([[a,'س'],[b,'']])})(${poly([[a,'س'],[-b,'']])})`,s:`هذا حاصل ضرب مجموع في فرق للحدين نفسيهما.`},
   {m:`(${poly([[a,'س']])})² ${MN} (${b})²`,s:`الناتج هو مربع الحد الأول ناقص مربع الحد الثاني، والحدان الوسطيان يلغي أحدهما الآخر.`,n:'أ² − ب²',c:'y'},
   {m:poly([[t1,'س²'],[-t2,'']]),s:`فيكون الناتج ${polySay([[t1,'س²'],[-t2,'']])}.`,c:'g'}]);}};
/* ---------- تحليل أس² + ب س + ج ---------- */
TPL.vfacq={def:'1,5,6',fields:['أ','ب','ج'],w:64,title:p=>`حلّل: ${poly([[+p[0],'س²'],[+p[1],'س'],[+p[2],'']])}`,check:v=>(!allNum(v)||+v[0]<1)?'اكتب أ (موجب) وب وج':'',
 build:p=>{const a=+p[0],b=+p[1],c=+p[2],ac=a*c;let m=null,n=null;for(let i=-Math.abs(ac)-1;i<=Math.abs(ac)+1;i++){if(i&&ac%i===0){const j=ac/i;if(i+j===b){m=i;n=j;break;}}}
  const E=poly([[a,'س²'],[b,'س'],[c,'']]);
  if(m===null)return LN([{m:E,s:`لنحاول تحليل ${polySay([[a,'س²'],[b,'س'],[c,'']])}.`},{m:`${sg(ac)} = ؟ × ؟ ، ${sg(b)} = ؟ + ؟`,s:`نبحث عن عددين حاصل ضربهما ${sp(ac)} ومجموعهما ${sp(b)}.`,c:'y'},{m:'لا يوجد عددان صحيحان',s:`لا يوجد عددان صحيحان يحققان الشرطين، فلا يمكن تحليل هذا المقدار بأعداد صحيحة.`,c:'p'}]);
  const rows=[{m:E,s:`لنحلل ${polySay([[a,'س²'],[b,'س'],[c,'']])} إلى حاصل ضرب قوسين.`},
   {m:`${m} × ${n} = ${sg(ac)} ، ${m} + ${n} = ${sg(b)}`.replace(/-/g,MN),s:`نبحث عن عددين حاصل ضربهما ${sp(ac)} ومجموعهما ${sp(b)}. إنهما ${sp(m)} و${sp(n)}.`,n:'الضرب = أ×ج ، المجموع = ب',c:'y'}];
  if(a===1){rows.push({m:`(${poly([[1,'س'],[m,'']])})(${poly([[1,'س'],[n,'']])})`,s:`فيكون التحليل: س ${m<0?'ناقص':'زائد'} ${Math.abs(m)} في س ${n<0?'ناقص':'زائد'} ${Math.abs(n)}.`,c:'g'});}
  else{rows.push({m:poly([[a,'س²'],[m,'س'],[n,'س'],[c,'']]),s:`نكتب الحد الأوسط مجزأً إلى ${polySay([[m,'س']])} و${polySay([[n,'س']])}.`,c:'y'});
   const g1=gcd2(a,m),g2=gcd2(n,c);const f1=poly([[a/g1,'س'],[m/g1,'']]);const f2=poly([[n/g2,'س'],[c/g2,'']]);
   const k1=cx(g1,'س'),k2=(n/g2>0?'':'')+(g2*Math.sign(n/g2||1));
   rows.push({m:`${poly([[g1,'س']])}(${poly([[a/g1,'س'],[m/g1,'']])}) ${poly([[g2*Math.sign(n/g2||1),'']]).replace(/^(\d)/,'+ $1').replace(/^−/,MN+' ')}(${f2})`,s:`نخرج عاملاً مشتركاً من كل زوج من الحدود.`,n:'التحليل بالتجميع',c:'y'});
   const cc=gcd2(a,gcd2(m,gcd2(n,c)));
   rows.push({m:`(${poly([[a/g1,'س'],[m/g1,'']])})(${poly([[g1,'س'],[g2*Math.sign(n/g2||1),'']])})`,s:`القوس المشترك يصبح عاملاً، والباقي هو القوس الثاني.`,c:'g'});}
  return LN(rows);}};
/* ---------- عامل مشترك أعلى ---------- */
TPL.vgcf={def:'6,9',fields:['أ','ب'],w:64,title:p=>`حلّل: ${poly([[+p[0],'س²'],[+p[1],'س']])}`,check:v=>!allNum(v)?'اكتب عددين: أس² + بس':'',
 build:p=>{const a=+p[0],b=+p[1],g=gcd2(a,b),sgn=a<0?-1:1,G=g*sgn;
  return LN([{m:poly([[a,'س²'],[b,'س']]),s:`لنحلل ${polySay([[a,'س²'],[b,'س']])} بإخراج العامل المشترك الأعلى.`},
   {m:`ع.م.أ = ${poly([[G,'س']])}`,s:`العامل المشترك الأعلى للعددين ${Math.abs(a)} و${Math.abs(b)} هو ${g}، وللمتغير هو س. فالعامل المشترك ${polySay([[G,'س']])}.`,n:'نبحث عن أكبر عامل مشترك',c:'y'},
   {m:`${poly([[G,'س']])}(${poly([[a/G,'س'],[b/G,'']])})`,s:`نقسم كل حد على العامل المشترك فنحصل على القوس: ${polySay([[a/G,'س'],[b/G,'']])}.`,c:'g'}]);}};
/* ---------- فرق مربعين (للتحليل): أ²س² − ب² ---------- */
TPL.vfacd={def:'3,4',fields:['أ','ب'],w:64,title:p=>`حلّل: ${poly([[+p[0]*+p[0],'س²'],[-p[1]*p[1],'']])}`,check:v=>!allNum(v)?'اكتب عددين: (أس)² − ب²':'',
 build:p=>{const a=Math.abs(+p[0]),b=Math.abs(+p[1]);
  return LN([{m:poly([[a*a,'س²'],[-b*b,'']]),s:`هذا فرق بين مربعين.`},
   {m:`(${cx(a,'س')})² ${MN} (${b})²`,s:`${a*a} س تربيع هو مربع ${a} س، و${b*b} هو مربع ${b}.`,n:'أ² − ب² = (أ − ب)(أ + ب)',c:'y'},
   {m:`(${poly([[a,'س'],[-b,'']])})(${poly([[a,'س'],[b,'']])})`,s:`فيكون التحليل: ${polySay([[a,'س'],[-b,'']])} في ${polySay([[a,'س'],[b,'']])}.`,c:'g'}]);}};
/* ---------- نظام معادلتين آنيتين بالحذف ---------- */
TPL.vsim={def:'2,1,7,1,-1,2',fields:['أ١','ب١','ج١','أ٢','ب٢','ج٢'],w:52,title:p=>`${poly([[+p[0],'س'],[+p[1],'ص']])} = ${sg(p[2])}  ،  ${poly([[+p[3],'س'],[+p[4],'ص']])} = ${sg(p[5])}`,
 check:v=>(!allNum(v)||(+v[0]*+v[4]-+v[3]*+v[1])===0)?'اكتب 6 أعداد (المعادلتان أس+بص=ج) ولا يكون النظام بلا حل وحيد.':'',
 build:p=>{let [a1,b1,c1,a2,b2,c2]=p.map(Number);const E1=`${poly([[a1,'س'],[b1,'ص']])} = ${sg(c1)}`,E2=`${poly([[a2,'س'],[b2,'ص']])} = ${sg(c2)}`;
  const rows=[{m:E1,s:`معادلتان في مجهولين: المعادلة الأولى ${polySay([[a1,'س'],[b1,'ص']])} يساوي ${sp(c1)}.`},{m:E2,s:`والمعادلة الثانية ${polySay([[a2,'س'],[b2,'ص']])} يساوي ${sp(c2)}. سنحل بطريقة الحذف.`}];
  const L=lcm2(Math.abs(b1),Math.abs(b2)),m1=L/Math.abs(b1),m2=L/Math.abs(b2);
  // نحذف ص: نضرب لتتساوى القيم المطلقة لمعامل ص
  let A1=a1*m1,B1=b1*m1,C1=c1*m1,A2=a2*m2,B2=b2*m2,C2=c2*m2;
  if(m1!==1||m2!==1)rows.push({m:`${poly([[A1,'س'],[B1,'ص']])} = ${sg(C1)}  ،  ${poly([[A2,'س'],[B2,'ص']])} = ${sg(C2)}`,s:`لنحذف ص نجعل معاملي ص متساويين في القيمة المطلقة: نضرب الأولى في ${m1} والثانية في ${m2}.`,n:'نساوي معامل ص',c:'y'});
  const same=Math.sign(B1)===Math.sign(B2);const AA=same?A1-A2:A1+A2,CC=same?C1-C2:C1+C2;
  rows.push({m:`${same?'(1) − (2)':'(1) + (2)'}  :  ${poly([[AA,'س']])} = ${sg(CC)}`,s:`${same?'نطرح':'نجمع'} المعادلتين فيختفي ص، وتصبح ${polySay([[AA,'س']])} يساوي ${sp(CC)}.`,c:'y'});
  const x=CC/AA;const xs=fr(CC,AA);
  rows.push({m:`س = ${sg(xs)}`,s:`إذن س تساوي ${sp(xs)}.`,c:'g'});
  const yv=(c1-a1*x)/b1,ys=fr(c1*AA-a1*CC,b1*AA);
  rows.push({m:`${poly([[a1,'']])}×(${sg(xs)}) ${b1<0?MN:'+'} ${Math.abs(b1)} ص = ${sg(c1)}  ⟹  ص = ${sg(ys)}`,s:`نعوّض س في المعادلة الأولى لنجد ص، فتكون ص تساوي ${sp(ys)}.`,c:'g'});
  rows.push({m:`(س , ص) = (${sg(xs)} , ${sg(ys)})`,s:`الحل هو س تساوي ${sp(xs)} وص تساوي ${sp(ys)}.`,c:'g'});
  return LN(rows);}};
/* ---------- المعادلة التربيعية بالصيغة العامة ---------- */
TPL.vqf={def:'1,-5,6',fields:['أ','ب','ج'],w:64,title:p=>`${poly([[+p[0],'س²'],[+p[1],'س'],[+p[2],'']])} = 0`,check:v=>(!allNum(v)||+v[0]===0)?'اكتب أ (لا تساوي صفراً) وب وج':'',
 build:p=>{const a=+p[0],b=+p[1],c=+p[2],D=b*b-4*a*c;const rows=[{m:`${poly([[a,'س²'],[b,'س'],[c,'']])} = 0`,s:`لنحل المعادلة التربيعية ${polySay([[a,'س²'],[b,'س'],[c,'']])} يساوي صفراً بالقانون العام. أ = ${sp(a)}، ب = ${sp(b)}، ج = ${sp(c)}.`},
  {m:`المميز = ب² − 4أج = ${sg(b*b)} ${MN} 4×(${sg(a)})×(${sg(c)}) = ${sg(D)}`,s:`نحسب المميز: ب تربيع ناقص أربعة أ ج، يساوي ${sp(D)}.`,n:'المميز',c:'y'}];
  if(D<0)rows.push({m:'المميز سالب',s:`المميز سالب، فلا توجد جذور حقيقية للمعادلة.`,c:'p'});
  else{const sq=Math.sqrt(D),ex=Number.isInteger(sq);rows.push({m:`س = (${sg(-b)} ± √${D}) ÷ ${2*a}`.replace('±','±'),s:`س تساوي سالب ب زائد أو ناقص جذر المميز، على اثنين أ.`,n:'س = (−ب ± √المميز) ÷ 2أ',c:'y'});
   if(ex){const x1=fr(-b+sq,2*a),x2=fr(-b-sq,2*a);rows.push({m:`س = ${sg(x1)}   أو   س = ${sg(x2)}`,s:`الجذران: س تساوي ${sp(x1)} أو س تساوي ${sp(x2)}.`,c:'g'});}
   else{const x1=rnd((-b+sq)/(2*a),2),x2=rnd((-b-sq)/(2*a),2);rows.push({m:`س ≈ ${sg(x1)}   أو   س ≈ ${sg(x2)}`,s:`الجذران تقريباً: ${sp(x1)} و${sp(x2)}.`,c:'g'});}}
  return LN(rows);}};
/* ---------- قوانين الأسس ---------- */
TPL.vpow={def:'mul,2,3,4',fields:['mul|div|pow|zero|neg','الأساس','m','n'],w:70,title:p=>`قانون الأسس: ${({mul:'الضرب',div:'القسمة',pow:'قوة القوة',zero:'الأس الصفري',neg:'الأس السالب'})[p[0]]||''}`,check:v=>!['mul','div','pow','zero','neg'].includes(v[0])||!allNum(v.slice(1))?'اكتب النوع (mul أو div أو pow أو zero أو neg) ثم الأساس وm وn':'',
 build:p=>{const k=p[0],a=+p[1],m=+p[2],n=+p[3];const P=(x,e)=>`${x}^${e}`.replace(/\^(\d+)/g,(t,d)=>[...d].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')).replace('^-','^'+MN);
  const sup=e=>String(e).replace(/-/g,'⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);const pw=(x,e)=>x+sup(e);
  if(k==='mul')return LN([{m:`${pw(a,m)} × ${pw(a,n)}`,s:`لنضرب ${a} أس ${m} في ${a} أس ${n}. الأساس واحد.`},{m:`${pw(a,m)} × ${pw(a,n)} = ${pw(a,m+'+'+n)}`,s:`عند ضرب قوتين لهما الأساس نفسه، نجمع الأسين ونبقي الأساس.`,n:'أ^م × أ^ن = أ^(م+ن)',c:'y'},{m:`= ${pw(a,m+n)} = ${Math.pow(a,m+n)}`,s:`فيكون الناتج ${a} أس ${m+n}، وقيمته ${Math.pow(a,m+n)}.`,c:'g'}]);
  if(k==='div')return LN([{m:`${pw(a,m)} ÷ ${pw(a,n)}`,s:`لنقسم ${a} أس ${m} على ${a} أس ${n}.`},{m:`= ${pw(a,m+MN+n)}`,s:`عند قسمة قوتين لهما الأساس نفسه، نطرح الأسين ونبقي الأساس.`,n:'أ^م ÷ أ^ن = أ^(م−ن)',c:'y'},{m:`= ${pw(a,m-n)} = ${rnd(Math.pow(a,m-n),6)}`,s:`فيكون الناتج ${a} أس ${sp(m-n)}.`,c:'g'}]);
  if(k==='pow')return LN([{m:`(${pw(a,m)})${sup(n)}`,s:`لنرفع ${a} أس ${m} إلى القوة ${n}.`},{m:`= ${pw(a,m+'×'+n)}`,s:`عند رفع قوة إلى قوة، نضرب الأسين.`,n:'(أ^م)^ن = أ^(م×ن)',c:'y'},{m:`= ${pw(a,m*n)} = ${Math.pow(a,m*n)}`,s:`فيكون الناتج ${a} أس ${m*n}.`,c:'g'}]);
  if(k==='zero')return LN([{m:`${pw(a,0)}`,s:`ما قيمة ${a} أس صفر؟`},{m:`${pw(a,m)} ÷ ${pw(a,m)} = ${pw(a,m+MN+m)} = ${pw(a,0)}`,s:`نقسم عدداً على نفسه فيكون الناتج واحداً. ومن قانون القسمة نطرح الأسين فنحصل على أس صفر.`,c:'y'},{m:`${pw(a,0)} = 1`,s:`إذن أي عدد غير الصفر مرفوعاً للأس صفر يساوي واحداً.`,c:'g'}]);
  return LN([{m:pw(a,-m),s:`ما معنى ${a} أس سالب ${m}؟`},{m:`${pw(a,-m)} = 1 ÷ ${pw(a,m)}`,s:`الأس السالب يعني مقلوب القوة الموجبة.`,n:'أ^(−م) = 1 ÷ أ^م',c:'y'},{m:`= 1/${Math.pow(a,m)}`,s:`فيكون الناتج واحداً على ${Math.pow(a,m)}.`,c:'g'}]);}};
/* ---------- تبسيط الجذور ---------- */
TPL.vroot={def:'72',fields:['العدد'],w:80,title:p=>`بسّط: √${p[0]}`,check:v=>!(parseInt(v[0])>1)?'اكتب عدداً صحيحاً أكبر من 1':'',
 build:p=>{const n=parseInt(p[0]);let sqf=1;for(let i=2;i*i<=n;i++)if(n%(i*i)===0)sqf=i;const r=n/(sqf*sqf);
  if(sqf===1)return LN([{m:`√${n}`,s:`لنبسط جذر ${n}.`},{m:`${n} لا يقبل القسمة على مربع كامل`,s:`${n} لا يقبل القسمة على أي مربع كامل غير الواحد، فالجذر مبسّط بالفعل.`,c:'g'}]);
  return LN([{m:`√${n}`,s:`لنبسط جذر ${n}.`},{m:`√${n} = √(${sqf*sqf} × ${r})`,s:`نكتب ${n} كحاصل ضرب أكبر مربع كامل يقسمه، وهو ${sqf*sqf}، في ${r}.`,n:'نبحث عن أكبر مربع كامل يقسم العدد',c:'y'},{m:`= √${sqf*sqf} × √${r}`,s:`جذر حاصل الضرب يساوي حاصل ضرب الجذرين.`},{m:r===1?`= ${sqf}`:`= ${sqf}√${r}`,s:`وجذر ${sqf*sqf} يساوي ${sqf}، فيكون الناتج ${sqf} جذر ${r}.`,c:'g'}]);}};
/* ---------- اللوغاريتمات ---------- */
TPL.vlog={def:'2,5',fields:['الأساس','الأس'],w:80,title:p=>`لوغاريتم: ${p[0]}^${p[1]}`,check:v=>!allNum(v)||+v[0]<=1?'اكتب أساساً أكبر من 1 وأساً':'',
 build:p=>{const b=+p[0],e=+p[1],x=Math.pow(b,e);const sup=t=>String(t).replace(/-/g,'⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]),sub=t=>String(t).replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[c]);
  return LN([{m:`${b}${sup(e)} = ${x}`,s:`لدينا ${b} أس ${sp(e)} يساوي ${x}. هذه الصيغة الأسية.`},{m:`لو${sub(b)} ${x} = ${sg(e)}`,s:`نكتبها بصيغة اللوغاريتم: لوغاريتم ${x} للأساس ${b} يساوي ${sp(e)}.`,n:'اللوغاريتم هو الأس',c:'y'},{m:`لو${sub(b)} (${x}) = ${sg(e)}  ⟺  ${b}${sup(e)} = ${x}`,s:`اللوغاريتم يسأل: إلى أي قوة نرفع ${b} لنحصل على ${x}؟ والجواب ${sp(e)}.`,c:'g'}]);}};
/* ---------- نظرية الأعداد ---------- */
function pfac(n){const f=[];let m=n,d=2;while(m>1&&d*d<=m){while(m%d===0){f.push(d);m/=d;}d++;}if(m>1)f.push(m);return f;}
function expStr(f){const c={};f.forEach(x=>c[x]=(c[x]||0)+1);return Object.keys(c).map(k=>c[k]>1?k+String(c[k]).replace(/\d/g,x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[x]):k).join(' × ');}
const posInt=v=>/^\d+$/.test(v)&&+v>1&&+v<=100000;
TPL.vpf={def:'60',fields:['العدد'],w:80,title:p=>`العوامل الأولية للعدد ${p[0]}`,check:v=>!posInt(v[0])?'اكتب عدداً صحيحاً من 2 إلى 100000':'',
 build:p=>{const n=+p[0],f=pfac(n);const rows=[{m:String(n),s:`لنحلل ${n} إلى عوامله الأولية. نقسمه على أصغر عدد أولي يقسمه، ونكرر ذلك حتى نصل إلى واحد.`}];
  if(f.length===1)return LN([rows[0],{m:`${n} عدد أولي`,s:`${n} لا يقبل القسمة إلا على واحد وعلى نفسه، فهو عدد أولي.`,c:'g'}]);
  let m=n;f.forEach(d=>{rows.push({m:`${m} ÷ ${d} = ${m/d}`,s:`${m} يقبل القسمة على ${d}، والناتج ${m/d}.`,c:'y'});m/=d;});
  rows.push({m:`${n} = ${f.join(' × ')}`,s:`إذن ${n} يساوي ${f.join(' ضرب ')}.`,c:'g'});
  if(expStr(f)!==f.join(' × '))rows.push({m:`${n} = ${expStr(f)}`,s:`وبصيغة الأسس.`,c:'g',opt:1});return LN(rows);}};
function pmap(n){const c={};pfac(n).forEach(x=>c[x]=(c[x]||0)+1);return c;}
const supd=t=>String(t).replace(/\d/g,x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[x]);
TPL.vhcf={def:'12,18',fields:['العدد الأول','العدد الثاني'],w:80,title:p=>`ع.م.أ للعددين ${p[0]} و${p[1]}`,check:v=>!posInt(v[0])||!posInt(v[1])?'اكتب عددين صحيحين من 2 إلى 100000':'',
 build:p=>{const a=+p[0],b=+p[1],A=pmap(a),B=pmap(b),ks=Object.keys(A).filter(k=>B[k]);const parts=ks.map(k=>Math.min(A[k],B[k]));const g=gcd2(a,b);
  return LN([{m:`${a}  ،  ${b}`,s:`لنوجد العامل المشترك الأعلى للعددين ${a} و${b}.`},
   {m:`${a} = ${expStr(pfac(a))}`,s:`نحلل ${a} إلى عوامله الأولية.`,c:'y'},{m:`${b} = ${expStr(pfac(b))}`,s:`ونحلل ${b} إلى عوامله الأولية.`,c:'y'},
   {m:ks.length?ks.map((k,i)=>parts[i]>1?k+supd(parts[i]):k).join(' × '):'لا عوامل مشتركة',s:ks.length?`نأخذ العوامل الأولية المشتركة بأصغر أس لكل منها.`:`لا توجد عوامل أولية مشتركة، فالعامل المشترك الأعلى هو واحد.`,n:'المشترك بأصغر أس',c:'y'},
   {m:`ع.م.أ = ${g}`,s:`إذن العامل المشترك الأعلى للعددين ${a} و${b} هو ${g}.`,c:'g'}]);}};
TPL.vlcm={def:'12,18',fields:['العدد الأول','العدد الثاني'],w:80,title:p=>`م.م.أ للعددين ${p[0]} و${p[1]}`,check:v=>!posInt(v[0])||!posInt(v[1])?'اكتب عددين صحيحين من 2 إلى 100000':'',
 build:p=>{const a=+p[0],b=+p[1],A=pmap(a),B=pmap(b),ks=[...new Set([...Object.keys(A),...Object.keys(B)])];const parts=ks.map(k=>Math.max(A[k]||0,B[k]||0));const l=lcm2(a,b);
  return LN([{m:`${a}  ،  ${b}`,s:`لنوجد المضاعف المشترك الأصغر للعددين ${a} و${b}.`},
   {m:`${a} = ${expStr(pfac(a))}`,s:`نحلل ${a} إلى عوامله الأولية.`,c:'y'},{m:`${b} = ${expStr(pfac(b))}`,s:`ونحلل ${b} إلى عوامله الأولية.`,c:'y'},
   {m:ks.map((k,i)=>parts[i]>1?k+supd(parts[i]):k).join(' × '),s:`نأخذ كل العوامل الأولية من العددين بأكبر أس لكل منها.`,n:'كل العوامل بأكبر أس',c:'y'},
   {m:`م.م.أ = ${l}`,s:`إذن المضاعف المشترك الأصغر للعددين ${a} و${b} هو ${l}.`,c:'g'}]);}};
TPL.vfct={def:'36',fields:['العدد'],w:80,title:p=>`عوامل العدد ${p[0]}`,check:v=>!posInt(v[0])?'اكتب عدداً صحيحاً من 2 إلى 100000':'',
 build:p=>{const n=+p[0],rows=[{m:String(n),s:`العوامل هي الأعداد التي تقسم ${n} بدون باقٍ. نبحث عن أزواج حاصل ضربها ${n}.`}];const all=[];
  for(let i=1;i*i<=n&&rows.length<9;i++)if(n%i===0){rows.push({m:`${i} × ${n/i} = ${n}`,s:`${i} ضرب ${n/i} يساوي ${n}.`,c:'y'});}
  for(let i=1;i<=n;i++)if(n%i===0)all.push(i);rows.push({m:all.join(' ، '),s:`إذن عوامل ${n} هي: ${all.join('، ')}.`,c:'g'});return LN(rows);}};
TPL.vmlt={def:'6',fields:['العدد'],w:80,title:p=>`مضاعفات العدد ${p[0]}`,check:v=>!posInt(v[0])?'اكتب عدداً صحيحاً':'',
 build:p=>{const n=+p[0],ms=[1,2,3,4,5,6,7,8].map(k=>n*k);return LN([{m:String(n),s:`مضاعفات العدد ${n} هي ناتج ضربه في 1 و2 و3 وهكذا.`},
  ...[1,2,3,4].map(k=>({m:`${n} × ${k} = ${n*k}`,s:`${n} ضرب ${k} يساوي ${n*k}.`,c:'y'})),{m:ms.join(' ، ')+' ...',s:`إذن مضاعفات ${n}: ${ms.join('، ')} وهكذا بلا نهاية.`,c:'g'}]);}};
TPL.vdivt={def:'3456',fields:['العدد'],w:90,title:p=>`قابلية القسمة: ${p[0]}`,check:v=>!/^\d{2,9}$/.test(v[0])?'اكتب عدداً من رقمين إلى 9 أرقام':'',
 build:p=>{const s=p[0],ds=[...s].map(Number),sum=ds.reduce((x,y)=>x+y,0),last=ds[ds.length-1],l2=+s.slice(-2);const yn=b=>b?'نعم ✓':'لا ✗';
  return LN([{m:s,s:`هل ${s} يقبل القسمة على 2 أو 3 أو 4 أو 5 أو 9 أو 10؟`},
   {m:`على 2: الآحاد ${last} → ${yn(last%2===0)}`,s:`القسمة على 2: إذا كان رقم الآحاد زوجياً. رقم الآحاد ${last}، ${last%2===0?'فيقبل':'فلا يقبل'}.`,c:last%2===0?'g':'p'},
   {m:`على 3: ${ds.join('+')} = ${sum} → ${yn(sum%3===0)}`,s:`القسمة على 3: إذا كان مجموع الأرقام يقبل القسمة على 3. المجموع ${sum}، ${sum%3===0?'فيقبل':'فلا يقبل'}.`,c:sum%3===0?'g':'p'},
   {m:`على 4: آخر رقمين ${l2} → ${yn(l2%4===0)}`,s:`القسمة على 4: إذا كان العدد المكوّن من آخر رقمين يقبل القسمة على 4. وهو ${l2}، ${l2%4===0?'فيقبل':'فلا يقبل'}.`,c:l2%4===0?'g':'p'},
   {m:`على 5: الآحاد ${last} → ${yn(last%5===0)}`,s:`القسمة على 5: إذا انتهى العدد بـ 0 أو 5. ${last%5===0?'فيقبل':'فلا يقبل'}.`,c:last%5===0?'g':'p'},
   {m:`على 9: المجموع ${sum} → ${yn(sum%9===0)}`,s:`القسمة على 9: إذا كان مجموع الأرقام يقبل القسمة على 9. المجموع ${sum}، ${sum%9===0?'فيقبل':'فلا يقبل'}.`,c:sum%9===0?'g':'p'},
   {m:`على 10: الآحاد ${last} → ${yn(last===0)}`,s:`القسمة على 10: إذا انتهى العدد بصفر. ${last===0?'فيقبل':'فلا يقبل'}.`,c:last===0?'g':'p'}]);}};
/* ---------- ترتيب العمليات ---------- */
function tokz(e){const t=[];const re=/\d+(\.\d+)?|[+\-−×÷*\/()]/g;let m;e=e.replace(/\s+/g,'');while((m=re.exec(e)))t.push(m[0]==='*'?'×':m[0]==='/'?'÷':m[0]==='-'?'−':m[0]);return t;}
function opApply(a,o,b){return o==='+'?a+b:o==='−'?a-b:o==='×'?a*b:a/b;}
TPL.vord={def:'3 + 4 × (8 − 2) ÷ 3',fields:['العملية الحسابية'],w:240,title:p=>`ترتيب العمليات: ${p.join(',')}`,check:v=>!/^[\d\s+\-−×÷*\/().]+$/.test(v[0])||v[0].length>40?'اكتب عملية بأعداد وعلامات + − × ÷ وأقواس':'',
 build:p=>{let t=tokz(p.join(','));const rows=[{m:t.join(' '),s:`لنحسب بالترتيب الصحيح: أولاً ما بين الأقواس، ثم الضرب والقسمة من اليسار، ثم الجمع والطرح.`}];let guard=0;
  while(t.length>1&&guard++<25){let lo=-1,hi=-1;const op=t.indexOf('(');if(op>=0){const cl=t.indexOf(')',op);lo=t.lastIndexOf('(',cl);hi=cl;}
   const a=lo>=0?lo+1:0,b=lo>=0?hi:t.length;const seg=t.slice(a,b);
   if(seg.length===1&&lo>=0){t.splice(lo,3,seg[0]);continue;}
   let k=seg.findIndex(x=>x==='×'||x==='÷');const hasMD=k>=0;if(!hasMD)k=seg.findIndex(x=>x==='+'||x==='−');if(k<=0)break;
   const x=parseFloat(seg[k-1]),y=parseFloat(seg[k+1]),r=rnd(opApply(x,seg[k],y),6);
   const word=seg[k]==='+'?'زائد':seg[k]==='−'?'ناقص':seg[k]==='×'?'ضرب':'مقسوماً على';
   const why=lo>=0?'داخل القوسين':hasMD?'الضرب والقسمة قبل الجمع والطرح':'الجمع والطرح';
   t.splice(a+k-1,3,String(r));
   rows.push({m:t.join(' '),s:`${why}: ${x} ${word} ${y} يساوي ${r}.`,n:why,c:'y'});}
  rows.push({m:`الناتج = ${t[0]}`,s:`إذن الناتج النهائي ${t[0]}.`,c:'g'});return LN(rows);}};
/* ---------- الأعداد الصحيحة ---------- */
TPL.vint={def:'-3,5,+',fields:['العدد الأول','العدد الثاني','+ أو - أو × أو ÷'],w:76,title:p=>`${sg(p[0])} ${p[2]==='-'?MN:p[2]} ${sg(p[1])}`,
 check:v=>(!allNum(v.slice(0,2))||!['+','-','×','÷'].includes(v[2])||(v[2]==='÷'&&+v[1]===0))?'اكتب عددين صحيحين (يمكن بإشارة −) ثم العملية + أو - أو × أو ÷':'',
 build:p=>{const a=+p[0],b0=+p[1],o=p[2];const A=`(${sg(a)})`,B=`(${sg(b0)})`;
  if(o==='×'||o==='÷'){const r=o==='×'?a*b0:a/b0,same=(a<0)===(b0<0);
   return LN([{m:`${A} ${o} ${B}`,s:`لنحسب ${sp(a)} ${o==='×'?'ضرب':'مقسوماً على'} ${sp(b0)}.`},{m:`نفس الإشارة ← موجب ، مختلفتان ← سالب`,s:`القاعدة: إذا كانت إشارتا العددين متشابهتين فالناتج موجب، وإذا كانتا مختلفتين فالناتج سالب.`,c:'y'},
    {m:`${Math.abs(a)} ${o} ${Math.abs(b0)} = ${rnd(Math.abs(r),6)}`,s:`نحسب بدون الإشارات أولاً: ${Math.abs(a)} ${o==='×'?'ضرب':'÷'} ${Math.abs(b0)} يساوي ${rnd(Math.abs(r),6)}.`},
    {m:`${A} ${o} ${B} = ${sg(rnd(r,6))}`,s:`الإشارتان ${same?'متشابهتان':'مختلفتان'}، فالناتج ${same?'موجب':'سالب'}: ${sp(rnd(r,6))}.`,c:'g'}]);}
  const b=o==='-'?-b0:b0,r=a+b;const rows=[{m:`${A} ${o==='-'?MN:'+'} ${B}`,s:`لنحسب ${sp(a)} ${o==='-'?'ناقص':'زائد'} ${sp(b0)}.`}];
  if(o==='-')rows.push({m:`${A} ${MN} ${B} = ${A} + (${sg(b)})`,s:`الطرح يعني الجمع بالعدد المعاكس. نغيّر العملية إلى جمع، ونغيّر إشارة العدد الثاني.`,n:'طرح عدد = جمع معكوسه',c:'y'});
  if((a<0)===(b<0))rows.push({m:`${Math.abs(a)} + ${Math.abs(b)} = ${Math.abs(r)}`,s:`الإشارتان متشابهتان، فنجمع القيمتين المطلقتين ونبقي الإشارة نفسها.`,c:'y'});
  else rows.push({m:`${Math.max(Math.abs(a),Math.abs(b))} ${MN} ${Math.min(Math.abs(a),Math.abs(b))} = ${Math.abs(r)}`,s:`الإشارتان مختلفتان، فنطرح القيمة الصغرى من الكبرى، ونأخذ إشارة العدد الأكبر قيمة مطلقة.`,c:'y'});
  rows.push({m:`= ${sg(r)}`,s:`الناتج ${sp(r)}.`,c:'g'});const sc=LN(rows);
  const lo=Math.min(a,r,0)-1,hi=Math.max(a,r,0)+1;VH+=210;const y=VH-110,k=Math.min(60,700/(hi-lo)),X=v=>400+(v-(lo+hi)/2)*k;
  sc.push(SC([{t:`ونرى ذلك على خط الأعداد: نبدأ من ${sp(a)} ونتحرك ${Math.abs(b)} ${b>=0?'خطوات إلى اليمين':'خطوات إلى اليسار'}.`,
   ops:[[0,j=>{L(40,y,760,y,{w:4},true);for(let v=lo;v<=hi;v++){L(X(v),y-10,X(v),y+10,{w:3,stroke:v===0?YEL:CH},true);T(X(v),y+42,sg(v),{size:22,fill:v===0?YEL:'#9fd3c7'},true);}}],[500,j=>T(X(a),y-18,'●',{size:36,fill:PINK},j)],[1400,j=>{L(X(a),y-34,X(r),y-34,{w:7,stroke:YEL},j);T(X(r),y-18,'●',{size:36,fill:GRN},j);}]]}]));return sc;}};
/* ---------- الكسور (أسطر) ---------- */
const fw=(n,d)=>`${n} على ${d}`;
const pf=v=>{const m=String(v).match(/^(\d+)\s*\/\s*(\d+)$/);return m&&+m[2]?[+m[1],+m[2]]:null;};
const chkF=v=>v.every(pf)?'':'اكتب الكسرين هكذا: 3/4';
function mixedStr(n,d){const w=Math.floor(n/d),r=n%d;return r===0?String(w):w?`${w} ${r}/${d}`:`${r}/${d}`;}
function mixedSay(n,d){const w=Math.floor(n/d),r=n%d;return r===0?String(w):w?`${w} و${fw(r,d)}`:fw(r,d);}
TPL.vfdiv={def:'3/4,2/5',fields:['الكسر الأول','الكسر الثاني'],w:80,title:p=>`قسمة الكسور: ${p[0]} ÷ ${p[1]}`,check:v=>chkF(v)||(pf(v[1])[0]===0?'لا يمكن القسمة على صفر':''),
 build:p=>{const [a,b]=pf(p[0]),[c,d]=pf(p[1]),n=a*d,m=b*c,g=gcd2(n,m);
  const rows=[{m:`${a}/${b} ÷ ${c}/${d}`,s:`لنقسم ${fw(a,b)} على ${fw(c,d)}.`},{m:`${a}/${b} × ${d}/${c}`,s:`قسمة الكسور تعني الضرب في مقلوب الكسر الثاني. نقلب ${fw(c,d)} فيصبح ${fw(d,c)}، ونغيّر القسمة إلى ضرب.`,n:'÷ ← × مع قلب الكسر الثاني',c:'y'},
   {m:`= ${n}/${m}`,s:`نضرب البسط في البسط والمقام في المقام: ${n} على ${m}.`}];
  if(g>1)rows.push({m:`= ${n/g}/${m/g}`,s:`نختصر بالقسمة على ${g}: ${fw(n/g,m/g)}.`,c:'y'});
  const N=n/g,M=m/g;if(N>=M)rows.push({m:`= ${mixedStr(N,M)}`,s:`وهو يساوي العدد الكسري ${mixedSay(N,M)}.`,c:'g'});else rows[rows.length-1].c='g';return LN(rows);}};
TPL.vfmix={def:'1 1/2,2 2/3,+',fields:['العدد الأول مثل 1 1/2','العدد الثاني','+ أو -'],w:100,title:p=>`الأعداد الكسرية: ${p[0]} ${p[2]==='-'?MN:'+'} ${p[1]}`,
 check:v=>{const m=x=>/^\d+\s+\d+\/\d+$/.test(x)||pf(x)||/^\d+$/.test(x);return !m(v[0])||!m(v[1])||!['+','-'].includes(v[2])?'اكتب عددين كسريين مثل 1 1/2 ثم + أو -':'';},
 build:p=>{const ps=s=>{const m=s.match(/^(\d+)\s+(\d+)\/(\d+)$/);if(m)return[+m[1]*+m[3]+ +m[2],+m[3],+m[1]];const f=pf(s);if(f)return[f[0],f[1],0];return[+s,1,+s];};
  const [n1,d1]=ps(p[0]),[n2,d2]=ps(p[1]),o=p[2],L=lcm2(d1,d2),a=n1*(L/d1),b=n2*(L/d2),r=o==='+'?a+b:a-b;const g=gcd2(r,L);
  const rows=[{m:`${p[0]} ${o==='-'?MN:'+'} ${p[1]}`,s:`لنحسب ${p[0]} ${o==='-'?'ناقص':'زائد'} ${p[1]}.`},
   {m:`${n1}/${d1} ${o==='-'?MN:'+'} ${n2}/${d2}`,s:`نحوّل كل عدد كسري إلى كسر غير فعلي: نضرب العدد الصحيح في المقام ونضيف البسط.`,n:'تحويل إلى كسر غير فعلي',c:'y'}];
  if(d1!==d2)rows.push({m:`${a}/${L} ${o==='-'?MN:'+'} ${b}/${L}`,s:`نوحّد المقامين: المقام المشترك ${L}.`,n:'توحيد المقامات',c:'y'});
  rows.push({m:`= ${r}/${L}${g>1?` = ${r/g}/${L/g}`:''}`,s:`${o==='-'?'نطرح':'نجمع'} البسطين ${a} و${b} فنحصل على ${r} على ${L}${g>1?`، ونختصر إلى ${fw(r/g,L/g)}`:''}.`});
  rows.push({m:`= ${mixedStr(r/g,L/g)}`,s:`ونحوّل الناتج إلى عدد كسري: ${mixedSay(r/g,L/g)}.`,c:'g'});return LN(rows);}};
TPL.vfeq={def:'6/8',fields:['الكسر'],w:90,title:p=>`الكسور المتكافئة: ${p[0]}`,check:v=>!pf(v[0])?'اكتب كسراً هكذا: 6/8':'',
 build:p=>{const [n,d]=pf(p[0]),g=gcd2(n,d);const rows=[{m:`${n}/${d}`,s:`لنوجد كسوراً تساوي ${fw(n,d)}. إذا ضربنا البسط والمقام في العدد نفسه أو قسمناهما عليه لا تتغير قيمة الكسر.`},
   {m:`${n}/${d} = ${n*2}/${d*2} = ${n*3}/${d*3}`,s:`بالضرب في 2 وفي 3 نحصل على ${fw(n*2,d*2)} و${fw(n*3,d*3)}.`,n:'الضرب في العدد نفسه',c:'y'}];
  if(g>1)rows.push({m:`${n}/${d} = ${n/g}/${d/g}`,s:`ولاختصار الكسر نقسم البسط والمقام على العامل المشترك الأعلى ${g}، فنحصل على ${fw(n/g,d/g)}، وهو كسر في أبسط صورة.`,n:'الاختصار',c:'g'});
  else rows.push({m:`${n}/${d} في أبسط صورة`,s:`لا يوجد عامل مشترك بين البسط والمقام غير واحد، فالكسر في أبسط صورة.`,c:'g'});return LN(rows);}};
TPL.vfcmp={def:'3/4,5/6',fields:['الكسر الأول','الكسر الثاني'],w:80,title:p=>`مقارنة: ${p[0]} و ${p[1]}`,check:chkF,
 build:p=>{const [a,b]=pf(p[0]),[c,d]=pf(p[1]),L=lcm2(b,d),x=a*(L/b),y=c*(L/d),sym=x>y?'>':x<y?'<':'=';
  return LN([{m:`${a}/${b}  ؟  ${c}/${d}`,s:`لنقارن ${fw(a,b)} و${fw(c,d)}.`},
   {m:`المقام المشترك = ${L}`,s:`نوحّد المقامين: أصغر مقام مشترك هو ${L}.`,c:'y'},
   {m:`${x}/${L}  ؟  ${y}/${L}`,s:`نحوّل الكسرين: ${fw(x,L)} و${fw(y,L)}.`,c:'y'},
   {m:`${a}/${b} ${sym} ${c}/${d}`,s:x>y?`بما أن ${x} أكبر من ${y} فالكسر الأول أكبر.`:x<y?`بما أن ${x} أصغر من ${y} فالكسر الأول أصغر.`:`الكسران متساويان.`,c:'g'}]);}};
TPL.vf2d={def:'3/8',fields:['الكسر'],w:90,title:p=>`كسر إلى عدد عشري: ${p[0]}`,check:v=>!pf(v[0])?'اكتب كسراً هكذا: 3/8':'',
 build:p=>{const [n,d]=pf(p[0]);let r=n%d,out=String(Math.floor(n/d))+'.',seen={},i=0,rep=-1;while(r&&i<12){if(seen[r]!==undefined){rep=seen[r];break;}seen[r]=i;r*=10;out+=Math.floor(r/d);r%=d;i++;}
  const dec=out.replace(/\.$/,'');const rows=[{m:`${n}/${d}`,s:`الكسر يعني قسمة البسط على المقام. نحسب ${n} ÷ ${d}.`},{m:`${n} ÷ ${d}`,s:`نقسم ${n} على ${d} بالقسمة الطويلة بعد إضافة أصفار على يمين الفاصلة.`,c:'y'}];
  if(rep>=0){const ip=out.split('.')[1];rows.push({m:`${n}/${d} = ${out.split('.')[0]}.${ip.slice(0,rep)}(${ip.slice(rep)})…`,s:`القسمة لا تنتهي: الأرقام ${[...ip.slice(rep)].join(' ')} تتكرر بلا نهاية، فهو عدد عشري دائري.`,c:'g'});}
  else rows.push({m:`${n}/${d} = ${dec}`,s:`الناتج ${dec}. القسمة انتهت، فهو عدد عشري منتهٍ.`,c:'g'});return LN(rows);}};
TPL.vd2f={def:'0.75',fields:['العدد العشري'],w:90,title:p=>`عدد عشري إلى كسر: ${p[0]}`,check:v=>!/^\d*\.\d{1,5}$/.test(v[0])?'اكتب عدداً عشرياً مثل 0.75':'',
 build:p=>{const s=p[0],k=s.split('.')[1].length,n=Math.round(parseFloat(s)*Math.pow(10,k)),d=Math.pow(10,k),g=gcd2(n,d);
  return LN([{m:s,s:`لنحوّل العدد العشري ${s} إلى كسر عادي.`},{m:`${s} = ${n}/${d}`,s:`عدد المنازل بعد الفاصلة ${k}، فالمقام ${d}، والبسط الرقم بدون الفاصلة ${n}.`,c:'y'},{m:`${n}/${d} = ${n/g}/${d/g}`,s:`نختصر بالقسمة على ${g}: ${fw(n/g,d/g)}.`,c:'g'}]);}};
/* ---------- النسبة المئوية ---------- */
TPL.vperc={def:'of,20,150',fields:['of|what|frac|profit|disc','أ','ب'],w:70,title:p=>({of:`${p[1]}% من ${p[2]}`,what:`${p[1]} كم بالمئة من ${p[2]}`,frac:`الكسر ${p[1]}/${p[2]} كنسبة مئوية`,profit:`ربح وخسارة: التكلفة ${p[1]} والبيع ${p[2]}`,disc:`خصم ${p[2]}% على ${p[1]}`})[p[0]]||'',
 check:v=>!['of','what','frac','profit','disc'].includes(v[0])||!allNum(v.slice(1))||+v[2]===0&&v[0]!=='of'&&v[0]!=='disc'?'اكتب النوع (of أو what أو frac أو profit أو disc) ثم عددين':'',
 build:p=>{const k=p[0],a=+p[1],b=+p[2];
  if(k==='of'){const r=rnd(a/100*b,4);return LN([{m:`${a}% من ${b}`,s:`لنحسب ${a} بالمئة من ${b}.`},{m:`${a}% = ${a}/100`,s:`${a} بالمئة تعني ${a} من مئة.`,c:'y'},{m:`${a}/100 × ${b} = ${rnd(a*b,4)}/100`,s:`نضرب الكسر في ${b}.`,c:'y'},{m:`= ${r}`,s:`الناتج ${r}.`,c:'g'}]);}
  if(k==='what'){const r=rnd(a/b*100,2);return LN([{m:`${a} من ${b}`,s:`لنعبّر عن ${a} كنسبة مئوية من ${b}.`},{m:`${a}/${b} × 100`,s:`نكوّن كسراً بسطه ${a} ومقامه ${b}، ثم نضربه في مئة.`,c:'y'},{m:`= ${rnd(a*100,4)}/${b} = ${r}%`,s:`الناتج ${r} بالمئة.`,c:'g'}]);}
  if(k==='frac'){const r=rnd(a/b*100,2);return LN([{m:`${a}/${b}`,s:`لنحوّل الكسر ${fw(a,b)} إلى نسبة مئوية.`},{m:`${a}/${b} × 100% = ${rnd(a*100,4)}/${b}%`,s:`نضرب الكسر في مئة.`,c:'y'},{m:`= ${r}%`,s:`الناتج ${r} بالمئة.`,c:'g'}]);}
  if(k==='profit'){const d=b-a,w=d>=0?'ربح':'خسارة',r=rnd(Math.abs(d)/a*100,2);return LN([{m:`التكلفة ${a} ، البيع ${b}`,s:`اشتُري الشيء بـ ${a} وبيع بـ ${b}.`},{m:`${b} ${MN} ${a} = ${sg(d)}`,s:`نطرح التكلفة من سعر البيع: ${sp(d)}.`,c:'y'},{m:d===0?'لا ربح ولا خسارة':`${w} = ${Math.abs(d)}`,s:d>=0?`سعر البيع أكبر من التكلفة، فهذا ربح قدره ${d}.`:`سعر البيع أصغر من التكلفة، فهذه خسارة قدرها ${Math.abs(d)}.`,c:d>=0?'g':'p'},{m:`${Math.abs(d)}/${a} × 100 = ${r}%`,s:`النسبة المئوية لل${w} تُحسب من التكلفة: ${r} بالمئة.`,n:'تُحسب النسبة من سعر الشراء',c:'g'}]);}
  const off=rnd(a*b/100,4),np=rnd(a-off,4);return LN([{m:`السعر ${a} ، الخصم ${b}%`,s:`سعر السلعة ${a} والخصم ${b} بالمئة.`},{m:`مقدار الخصم = ${b}/100 × ${a} = ${off}`,s:`نحسب مقدار الخصم: ${off}.`,c:'y'},{m:`السعر بعد الخصم = ${a} ${MN} ${off} = ${np}`,s:`نطرح الخصم من السعر الأصلي فيكون السعر الجديد ${np}.`,c:'g'}]);}};
/* ---------- النسبة والتناسب ---------- */
TPL.vratio={def:'simp,12,18,0',fields:['simp|share|prop','أ','ب','ج'],w:64,title:p=>({simp:`اختصار النسبة ${p[1]} : ${p[2]}`,share:`تقسيم ${p[3]} بنسبة ${p[1]} : ${p[2]}`,prop:`تناسب طردي`})[p[0]]||'',
 check:v=>!['simp','share','prop'].includes(v[0])||!allNum(v.slice(1))?'اكتب النوع ثم ثلاثة أعداد':'',
 build:p=>{const k=p[0],a=+p[1],b=+p[2],c=+p[3];
  if(k==='simp'){const g=gcd2(a,b);return LN([{m:`${a} : ${b}`,s:`لنختصر النسبة ${a} إلى ${b}.`},{m:`ع.م.أ(${a} , ${b}) = ${g}`,s:`نوجد العامل المشترك الأعلى للعددين: ${g}.`,c:'y'},{m:`${a}÷${g} : ${b}÷${g} = ${a/g} : ${b/g}`,s:`نقسم الحدين على ${g}، فتصبح النسبة ${a/g} إلى ${b/g}، وهي في أبسط صورة.`,c:'g'}]);}
  if(k==='share'){const t=a+b,x=c/t*a,y=c/t*b;return LN([{m:`${c} بنسبة ${a} : ${b}`,s:`نقسم ${c} بنسبة ${a} إلى ${b}.`},{m:`مجموع الأجزاء = ${a} + ${b} = ${t}`,s:`نجمع الأجزاء: ${t}.`,c:'y'},{m:`قيمة الجزء = ${c} ÷ ${t} = ${rnd(c/t,4)}`,s:`قيمة الجزء الواحد ${c} مقسومة على ${t} تساوي ${rnd(c/t,4)}.`,c:'y'},{m:`${rnd(x,4)}  و  ${rnd(y,4)}`,s:`الحصة الأولى ${a} أجزاء تساوي ${rnd(x,4)}، والثانية ${b} أجزاء تساوي ${rnd(y,4)}.`,c:'g'}]);}
  const u=rnd(b/a,6);return LN([{m:`${a} ← ${b}`,s:`إذا كانت ${a} وحدات تقابل ${b}، فما الذي يقابل ${c} وحدات؟`},{m:`الوحدة الواحدة = ${b} ÷ ${a} = ${u}`,s:`نجد قيمة الوحدة الواحدة بقسمة ${b} على ${a}: ${u}.`,n:'طريقة الوحدة',c:'y'},{m:`${c} × ${u} = ${rnd(c*u,4)}`,s:`ثم نضرب في ${c}: الناتج ${rnd(c*u,4)}.`,c:'g'}]);}};
TPL.vspd={def:'speed,150,3',fields:['speed|dist|time','أ','ب'],w:70,title:p=>({speed:`السرعة: المسافة ${p[1]} والزمن ${p[2]}`,dist:`المسافة: السرعة ${p[1]} والزمن ${p[2]}`,time:`الزمن: المسافة ${p[1]} والسرعة ${p[2]}`})[p[0]]||'',
 check:v=>!['speed','dist','time'].includes(v[0])||!allNum(v.slice(1))||+v[2]===0?'اكتب النوع (speed أو dist أو time) ثم قيمتين':'',
 build:p=>{const k=p[0],a=+p[1],b=+p[2];const F=[{m:'السرعة = المسافة ÷ الزمن',c:'y'}];
  if(k==='speed')return LN([{m:`المسافة ${a} ، الزمن ${b}`,s:`قطع جسم مسافة ${a} في زمن ${b}.`},{m:'السرعة = المسافة ÷ الزمن',s:`السرعة هي المسافة المقطوعة في وحدة الزمن.`,c:'y'},{m:`${a} ÷ ${b} = ${rnd(a/b,4)}`,s:`السرعة ${rnd(a/b,4)}.`,c:'g'}]);
  if(k==='dist')return LN([{m:`السرعة ${a} ، الزمن ${b}`,s:`سرعة جسم ${a} ويتحرك لمدة ${b}.`},{m:'المسافة = السرعة × الزمن',s:`المسافة تساوي السرعة في الزمن.`,c:'y'},{m:`${a} × ${b} = ${rnd(a*b,4)}`,s:`المسافة ${rnd(a*b,4)}.`,c:'g'}]);
  return LN([{m:`المسافة ${a} ، السرعة ${b}`,s:`يريد جسم قطع مسافة ${a} بسرعة ${b}.`},{m:'الزمن = المسافة ÷ السرعة',s:`الزمن يساوي المسافة مقسومة على السرعة.`,c:'y'},{m:`${a} ÷ ${b} = ${rnd(a/b,4)}`,s:`الزمن ${rnd(a/b,4)}.`,c:'g'}]);}};
/* ---------- الإحصاء ---------- */
TPL.vstat={def:'3 5 7 5 10 5 8',fields:['الأعداد بينها مسافة'],w:260,title:p=>`الإحصاء: ${p[0]}`,check:v=>{const a=v[0].split(/\s+/);return a.length<3||a.length>12||!allNum(a)?'اكتب من 3 إلى 12 عدداً بينها مسافات':'';},
 build:p=>{const a=p[0].split(/\s+/).map(Number),s=a.slice().sort((x,y)=>x-y),n=a.length,sum=a.reduce((x,y)=>x+y,0),mean=rnd(sum/n,2);
  const med=n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2,cnt={};a.forEach(x=>cnt[x]=(cnt[x]||0)+1);const mx=Math.max(...Object.values(cnt)),modes=Object.keys(cnt).filter(k=>cnt[k]===mx);
  return LN([{m:a.join('  ،  '),s:`لدينا هذه القيم: ${a.join('، ')}.`},
   {m:`المتوسط = ${sum} ÷ ${n} = ${mean}`,s:`المتوسط: نجمع كل القيم فنحصل على ${sum}، ونقسم على عددها ${n}، فيكون ${mean}.`,n:'المتوسط = المجموع ÷ العدد',c:'y'},
   {m:s.join(' ، '),s:`لإيجاد الوسيط نرتب القيم تصاعدياً.`,c:'y'},
   {m:`الوسيط = ${med}`,s:n%2?`الوسيط هو القيمة التي في المنتصف: ${med}.`:`عدد القيم زوجي، فالوسيط هو متوسط القيمتين الوسطيين: ${med}.`,n:'القيمة الوسطى',c:'y'},
   {m:mx===1?'المنوال: لا يوجد':`المنوال = ${modes.join(' ، ')}`,s:mx===1?`كل القيم تتكرر مرة واحدة، فلا يوجد منوال.`:`المنوال هو القيمة الأكثر تكراراً: ${modes.join(' و')}، وتكررت ${mx} مرات.`,c:'y'},
   {m:`المدى = ${s[n-1]} ${MN} ${s[0]} = ${s[n-1]-s[0]}`,s:`المدى هو الفرق بين أكبر قيمة وأصغر قيمة: ${s[n-1]-s[0]}.`,c:'g'}]);}};
/* ---------- القسمة الطويلة ---------- */
function decN(x){const m=String(x).match(/\.(\d+)$/);return m?m[1].length:0;}
TPL.vdiv={def:'7084,4',fields:['المقسوم','المقسوم عليه'],w:100,title:p=>`القسمة: ${p[0]} ÷ ${p[1]}`,
 check:v=>(!allNum(v)||+v[1]<=0||+v[0]<=0||String(v[0]).replace('.','').length>7||String(v[1]).replace('.','').length>3)?'اكتب مقسوماً (حتى 7 أرقام) ومقسوماً عليه (حتى 3 أرقام)، أكبر من صفر':'',
 build:p=>{const k=Math.max(decN(p[0]),decN(p[1])),scl=Math.pow(10,k),A=Math.round(+p[0]*scl),B=Math.round(+p[1]*scl),dec=k>0;
  const D=[...String(A)].map(Number),n=D.length;let ext=(dec||p[2]==='1')?2:0;S={};Y=Object.assign({},Y0);
  // محاكاة الخطوات
  const plan=[];let idx=0,cur=0;while(idx<n&&cur<B)cur=cur*10+D[idx++];let col=idx-1,first=true;
  for(let guard=0;guard<14;guard++){const qd=Math.floor(cur/B),pr=qd*B,rm=cur-pr;plan.push({col,cur,qd,pr,rm,first});first=false;
    if(idx<n){cur=rm*10+D[idx++];col++;}else if(ext&&rm!==0&&col-(n-1)<ext){cur=rm*10;col++;}else break;}
  const total=Math.max(n,plan[plan.length-1].col+1),W=Math.min(82,560/total),cxx=i=>(735-total*W)+W*(i+0.5);
  const nProd=plan.filter(s=>s.qd>0||s.first).length;VH=Math.max(540,270+nProd*156+40);const Yq=100,Yd=205,Yl=130;
  const sz=Math.round(W*0.98);
  const dig=(c,y,v,fill,j)=>String(v).split('').reverse().forEach((d,i)=>T(cxx(c-i),y,d,{size:sz,fill,bold:1},j));
  const sc=[];
  sc.push(SC([{t:dec?`لنحسب ${p[0]} ÷ ${p[1]}. نزيح الفاصلة في العددين الخانات نفسها حتى يصبح المقسوم عليه عدداً صحيحاً، فنحسب ${A} ÷ ${B}.`:`لنقسم ${A} على ${B} بالقسمة الطويلة.`,
    ops:[[0,j=>{D.forEach((d,i)=>T(cxx(i),Yd,d,{size:sz},j));T(cxx(0)-W*1.4-(String(B).length-1)*W*0.3,Yd,B,{size:sz,fill:YEL,bold:1},j);L(cxx(0)-W*0.62,Yl,cxx(0)-W*0.62,Yd+30,{w:6},j);L(cxx(0)-W*0.62,Yl,cxx(total-1)+W*0.6,Yl,{w:6},j);}]]},
   {t:`نقسم من اليسار، رقماً رقماً. في كل خطوة نسأل كم مرة يدخل ${B} في العدد، ثم نضرب ونطرح وننزل الرقم التالي.`,opt:1,ops:[]}]));
  let y=Yd;
  plan.forEach((s,i)=>{const segs=[],ry=y,len=String(s.cur).length,hasP=s.qd>0||s.first;
    segs.push({t:`${i===0?`نأخذ ${s.cur}، لأن ${B} لا يدخل في ما هو أقل.`:`العدد الآن ${s.cur}.`} كم مرة يدخل ${B} في ${s.cur}؟ ${s.qd===0?'لا يدخل، فنكتب صفراً.':s.qd===1?'يدخل مرة واحدة.':`يدخل ${s.qd} مرات.`}`,
      ops:[[0,j=>box2('b1',cxx(s.col)-(len-1)*W/2,ry-sz*0.35,len*W,sz*1.25,PINK,j)],[900,j=>T(cxx(s.col),Yq,s.qd,{size:sz,fill:GRN,bold:1},j)]]});
    if(hasP){const py=ry+78,rr=ry+156;
      segs.push({t:`نضرب ${s.qd} في ${B} فيكون ${s.pr}، ونكتبه تحت ${s.cur}.`,ops:[[0,j=>dig(s.col,py,s.pr,YEL,j)]]});
      segs.push({t:`نطرح: ${s.cur} ناقص ${s.pr} يساوي ${s.rm}.`,ops:[[0,j=>L(cxx(s.col-Math.max(len,String(s.pr).length)+1)-W*0.5,py+30,cxx(s.col)+W*0.55,py+30,{w:5},j)],[500,j=>dig(s.col,rr,s.rm,GRN,j)]]});y=rr;}
    const nx=plan[i+1],yb=y;
    if(nx){const fromD=nx.col<n,d=fromD?D[nx.col]:0;
      segs.push({t:fromD?`ننزل الرقم ${d} فيصبح العدد ${nx.cur}.`:`الباقي ${s.rm} ليس صفراً، فنضع فاصلة في الخارج وننزل صفراً، فيصبح العدد ${nx.cur}.`,
        ops:[[0,j=>{if(!fromD){if(nx.col===n){T((cxx(n-1)+cxx(n))/2,Yq+14,'.',{size:sz,fill:YEL,bold:1},j);}T(cxx(nx.col),Yd,0,{size:sz,fill:PINK},j);}T(cxx(nx.col),yb,d,{size:sz,fill:PINK,bold:1},j);}]]});}
    sc.push(SC(segs));});
  const lp=plan[plan.length-1],Fq=Math.floor(A/B),Fr=A-Fq*B,exact=lp.rm===0;
  sc.push(SC([{t:exact?(ext?`الباقي صفر. الناتج ${rnd(A/B,4)}.`:`الباقي صفر، فالقسمة تامة. الخارج ${Fq}.`):(ext?`وصلنا إلى المنزلتين العشريتين المطلوبتين. الناتج ${Math.floor(A/B*100)/100} تقريباً.`:`الباقي ${Fr}. الخارج ${Fq} والباقي ${Fr}.`),ops:[[0,j=>R(cxx(0)-W*0.7,Yq-sz*0.8,W*(total)+W*0.6,sz*1.3,{stroke:GRN,w:5},j)]]},
    {t:ext?`ويمكن التحقق بضرب الناتج في المقسوم عليه.`:`وللتحقق: ${Fq} × ${B} + ${Fr} = ${A}.`,opt:1,ops:[]}]));
  return sc;}};
/* ---------- جمع وطرح الأعداد العشرية ---------- */
function decParts(a,b){const k=Math.max(decN(a),decN(b));return{k,A:Math.round(parseFloat(a)*Math.pow(10,k)),B:Math.round(parseFloat(b)*Math.pow(10,k))};}
const decCheck=v=>(!/^\d*\.?\d{0,3}$/.test(v[0])||!/^\d*\.?\d{0,3}$/.test(v[1])||!v[0]||!v[1])?'اكتب عددين عشريين (حتى 3 منازل)':'';
TPL.vdadd={def:'3.75,2.6',fields:['العدد الأول','العدد الثاني'],w:96,title:p=>`جمع عشري: ${p[0]} + ${p[1]}`,check:decCheck,
 build:p=>{const d=decParts(p[0],p[1]);DP=d.k;const sc=buildAdd(d.A,d.B);const f1=(d.A/Math.pow(10,d.k)).toFixed(d.k),f2=(d.B/Math.pow(10,d.k)).toFixed(d.k);sc[0].segs[0].t=`لنجمع ${p[0]} و ${p[1]}. نكتب العددين أحدهما تحت الآخر، الفاصلة تحت الفاصلة.`;sc[0].say=sc[0].segs.map(g=>g.t).join(' ');
  if(d.k>0)sc.splice(1,0,SC([{t:decN(p[0])!==decN(p[1])?`نكتب العددين بحيث تقع الفاصلة تحت الفاصلة، ونضيف أصفاراً ليتساوى عدد المنازل بعد الفاصلة: ${(d.A/Math.pow(10,d.k)).toFixed(d.k)} و${(d.B/Math.pow(10,d.k)).toFixed(d.k)}.`:`نكتب العددين بحيث تقع الفاصلة تحت الفاصلة، ثم نجمع كالأعداد الصحيحة.`,ops:[]}]));
  const last=sc[sc.length-1];last.say=`إذن ${(d.A/Math.pow(10,d.k)).toFixed(d.k)} + ${(d.B/Math.pow(10,d.k)).toFixed(d.k)} = ${(((d.A+d.B))/Math.pow(10,d.k)).toFixed(d.k)}. نضع الفاصلة في الناتج تحت الفاصلتين.`;last.segs[0].t=last.say;return sc;}};
TPL.vdsub={def:'5.2,2.75',fields:['العدد الأول','العدد الثاني'],w:96,title:p=>`طرح عشري: ${p[0]} − ${p[1]}`,check:v=>decCheck(v)||(parseFloat(v[0])<parseFloat(v[1])?'العدد الأول يجب أن يكون الأكبر':''),
 build:p=>{const d=decParts(p[0],p[1]);DP=d.k;const sc=buildSub(d.A,d.B);sc[0].segs[0].t=`لنطرح ${p[1]} من ${p[0]}. نكتب العدد الأكبر في الأعلى، الفاصلة تحت الفاصلة.`;sc[0].say=sc[0].segs.map(g=>g.t).join(' ');
  if(d.k>0)sc.splice(1,0,SC([{t:`نكتب العددين بحيث تقع الفاصلة تحت الفاصلة، ونضيف أصفاراً ليتساوى عدد المنازل بعد الفاصلة: ${(d.A/Math.pow(10,d.k)).toFixed(d.k)} و${(d.B/Math.pow(10,d.k)).toFixed(d.k)}.`,ops:[]}]));return sc;}};
TPL.vdmul={def:'2.4,1.5',fields:['العدد الأول','العدد الثاني'],w:96,title:p=>`ضرب عشري: ${p[0]} × ${p[1]}`,check:v=>decCheck(v)||(parseFloat(v[0])*Math.pow(10,decN(v[0]))*parseFloat(v[1])*Math.pow(10,decN(v[1]))>999999?'الأعداد كبيرة':''),
 build:p=>{const ka=decN(p[0]),kb=decN(p[1]),A=Math.round(parseFloat(p[0])*Math.pow(10,ka)),B=Math.round(parseFloat(p[1])*Math.pow(10,kb)),k=ka+kb;
  const sc=buildMul(A,B);const prod=A*B;sc[0].segs[0].t=`لنضرب ${p[0]} في ${p[1]}. نكتب العددين من دون الفاصلة.`;sc[0].say=sc[0].segs.map(g=>g.t).join(' ');
  sc.splice(1,0,SC([{t:`نتجاهل الفاصلتين مؤقتاً ونضرب ${A} في ${B} كأنهما عددان صحيحان.`,ops:[]}]));
  const ps=String(prod).padStart(k+1,'0');const res=ps.slice(0,ps.length-k)+(k?'.'+ps.slice(ps.length-k):'');
  sc.push(SC([{t:`الآن نعدّ المنازل بعد الفاصلة في العددين: ${ka} و${kb}، فالمجموع ${k}. نضع الفاصلة في الناتج بحيث يكون بعدها ${k} ${k===1?'منزلة':'منازل'}.`,
    ops:[[0,j=>{if(prod<Math.pow(10,k))T(colX(k),Y.res,0,{fill:GRN,bold:1},j);T((colX(k)+colX(k-1))/2,Y.res+4,'.',{size:90,fill:YEL,bold:1},j);}]]},{t:`إذن ${p[0]} × ${p[1]} = ${res}.`,ops:[]}]));return sc;}};
/* ---------- المستوى الإحداثي والرسوم البيانية ---------- */
function PL(xr,yr){const x0=70,x1=740,y0=30,y1=430;const sx=(x1-x0)/(xr[1]-xr[0]),sy=(y1-y0)/(yr[1]-yr[0]);
  return{X:v=>x0+(v-xr[0])*sx,Yy:v=>y1-(v-yr[0])*sy,xr,yr,x0,x1,y0,y1,
   draw(j){const cp=mk('clipPath',{id:'pc'},true);const rc=document.createElementNS(NS,'rect');[['x',x0],['y',y0],['width',x1-x0],['height',y1-y0]].forEach(([k,v])=>rc.setAttribute(k,v));cp.appendChild(rc);
    const stX=Math.max(1,Math.ceil((xr[1]-xr[0])/14)),stY=Math.max(1,Math.ceil((yr[1]-yr[0])/10));
    for(let v=Math.ceil(xr[0]);v<=xr[1];v+=1){L(this.X(v),y0,this.X(v),y1,{w:v===0?4:1,stroke:v===0?CH:'#ffffff30'},true);if(v%stX===0&&v!==0)T(this.X(v),(xr[0]<=0?this.Yy(0):y1)+24,sg(v),{size:18,fill:'#9fd3c7'},true);}
    for(let v=Math.ceil(yr[0]);v<=yr[1];v+=1){L(x0,this.Yy(v),x1,this.Yy(v),{w:v===0?4:1,stroke:v===0?CH:'#ffffff30'},true);if(v%stY===0&&v!==0)T((yr[0]<=0&&xr[0]<=0?this.X(0):x0)-18,this.Yy(v)+6,sg(v),{size:18,fill:'#9fd3c7'},true);}
    T(x1-6,this.Yy(0)-8,'س',{size:24,fill:YEL},true);T(this.X(0)+16,y0+16,'ص',{size:24,fill:YEL},true);},
   pt(x,y,c,j,lab){const g=mk('circle',{cx:this.X(x),cy:this.Yy(y),r:9,fill:c||PINK},j);if(lab)T(this.X(x)+(lab.dx||18),this.Yy(y)-(lab.dy||14),lab.t,{size:22,fill:c||PINK,bold:1},j);return g;},
   line(f,c,j){const xa=xr[0],xb=xr[1];const e=L(this.X(xa),this.Yy(f(xa)),this.X(xb),this.Yy(f(xb)),{stroke:c||YEL,w:5},j);e.setAttribute('clip-path','url(#pc)');return e;},
   curve(f,c,j){let d='';for(let i=0;i<=200;i++){const x=xr[0]+(xr[1]-xr[0])*i/200;d+=(i?'L':'M')+this.X(x).toFixed(1)+' '+this.Yy(f(x)).toFixed(1);}const e=mk('path',{d,stroke:c||YEL,'stroke-width':5,fill:'none'},j);e.setAttribute('clip-path','url(#pc)');return e;}};}
function capT(txt,c,j){if(S.cp){S.cp.remove();S.cp=null;}S.cp=T(400,VHcap(),txt,{size:Math.min(40,Math.floor(760/(String(txt).length*0.6))),fill:c||YEL,bold:1},j);}
function VHcap(){return 495;}
const rngY=(vals,mn)=>{const m=Math.max(mn||5,Math.ceil(Math.max(...vals.map(Math.abs))+1));return[-m,m];};
TPL.vlin={def:'2,1',fields:['الميل م','المقطع الصادي ج'],w:84,title:p=>`الرسم البياني: ص = ${poly([[+p[0],'س'],[+p[1],'']])}`,check:v=>!allNum(v)?'اكتب عددين: ص = م س + ج':'',
 build:p=>{const m=+p[0],c=+p[1],f=x=>m*x+c;S={};Y=Object.assign({},Y0);VH=545;const xs=[-2,-1,0,1,2];const yr=rngY(xs.map(f).concat([0]),5),pl=PL([-6,6],yr);const E=`ص = ${poly([[m,'س'],[c,'']])}`;const sc=[];
  sc.push(SC([{t:`لنرسم المعادلة ${polySay([[m,'س'],[c,'']])} يساوي ص، وهي معادلة خطية، وبيانها خط مستقيم. نكوّن جدول قيم أولاً.`,ops:[[0,j=>{pl.draw(j);capT(E,YEL,j);}]]}]));
  xs.forEach((x,i)=>sc.push(SC([{t:`عندما س تساوي ${sp(x)}، ص تساوي ${sp(m)} في ${sp(x)} ${c<0?'ناقص':'زائد'} ${Math.abs(c)}، أي ${sp(f(x))}.`,ops:[[0,j=>{capT(`س = ${sg(x)}  ⟹  ص = ${sg(f(x))}`,GRN,j);pl.pt(x,f(x),PINK,j,{t:`(${sg(x)},${sg(f(x))})`,dx:14,dy:14});}]]}],'')));
  sc.push(SC([{t:`نصل بين النقاط بخط مستقيم يمتد في الاتجاهين.`,ops:[[0,j=>{pl.line(f,YEL,j);capT(E,YEL,j);}]]},
   {t:`الميل هو ${sp(m)}: كل خطوة واحدة إلى اليمين، يتغير ص بمقدار ${sp(m)}. والمقطع الصادي هو ${sp(c)}، وهي النقطة التي يقطع فيها الخط محور الصادات.`,ops:[[0,j=>{L(pl.X(0),pl.Yy(c),pl.X(1),pl.Yy(c),{stroke:GRN,w:5},j);L(pl.X(1),pl.Yy(c),pl.X(1),pl.Yy(c+m),{stroke:GRN,w:5},j);capT(`الميل = ${sg(m)}   المقطع الصادي = ${sg(c)}`,GRN,j);}]]}]));
  return sc;}};
TPL.vsimg={def:'2,1,7,1,-1,2',fields:['أ١','ب١','ج١','أ٢','ب٢','ج٢'],w:52,title:p=>`حل بياني: ${poly([[+p[0],'س'],[+p[1],'ص']])} = ${sg(p[2])}  ،  ${poly([[+p[3],'س'],[+p[4],'ص']])} = ${sg(p[5])}`,
 check:v=>(!allNum(v)||+v[1]===0||+v[4]===0||(+v[0]*+v[4]-+v[3]*+v[1])===0)?'اكتب 6 أعداد (معامل ص لا يساوي صفراً ولا يتوازى المستقيمان)':'',
 build:p=>{const [a1,b1,c1,a2,b2,c2]=p.map(Number),f1=x=>(c1-a1*x)/b1,f2=x=>(c2-a2*x)/b2,det=a1*b2-a2*b1,xs=(c1*b2-c2*b1)/det,ys=(a1*c2-a2*c1)/det;S={};Y=Object.assign({},Y0);VH=545;
  const yr=rngY([f1(-6),f1(6),f2(-6),f2(6),xs,ys].map(v=>Math.min(Math.max(v,-12),12)),6),pl=PL([-6,6],yr);const sc=[];
  sc.push(SC([{t:`الحل البياني: نرسم كل معادلة، فتكون نقطة تقاطع المستقيمين هي الحل.`,ops:[[0,j=>pl.draw(j)]]}]));
  sc.push(SC([{t:`نرسم المعادلة الأولى ${polySay([[a1,'س'],[b1,'ص']])} يساوي ${sp(c1)}، بإيجاد نقطتين عليها ثم وصلهما.`,ops:[[0,j=>{pl.line(f1,YEL,j);capT(`${poly([[a1,'س'],[b1,'ص']])} = ${sg(c1)}`,YEL,j);}]]}]));
  sc.push(SC([{t:`ونرسم المعادلة الثانية ${polySay([[a2,'س'],[b2,'ص']])} يساوي ${sp(c2)}.`,ops:[[0,j=>{pl.line(f2,PINK,j);capT(`${poly([[a2,'س'],[b2,'ص']])} = ${sg(c2)}`,PINK,j);}]]}]));
  sc.push(SC([{t:`نقطة التقاطع هي (${sp(rnd(xs,3))} ، ${sp(rnd(ys,3))}). إذن س تساوي ${sp(rnd(xs,3))} وص تساوي ${sp(rnd(ys,3))}.`,ops:[[0,j=>{pl.pt(xs,ys,GRN,j,{t:`(${sg(rnd(xs,2))},${sg(rnd(ys,2))})`,dx:16,dy:16});capT(`الحل: س = ${sg(rnd(xs,3))} ، ص = ${sg(rnd(ys,3))}`,GRN,j);}]]}]));
  return sc;}};
TPL.vquadg={def:'1,-2,-3',fields:['أ','ب','ج'],w:64,title:p=>`الرسم البياني: ص = ${poly([[+p[0],'س²'],[+p[1],'س'],[+p[2],'']])}`,check:v=>(!allNum(v)||+v[0]===0)?'اكتب أ (لا تساوي صفراً) وب وج':'',
 build:p=>{const a=+p[0],b=+p[1],c=+p[2],f=x=>a*x*x+b*x+c,vx=-b/(2*a),vy=f(vx),xs=[-3,-2,-1,0,1,2,3];S={};Y=Object.assign({},Y0);VH=545;
  const ys=xs.map(f).concat([vy]).map(v=>Math.max(-14,Math.min(14,v)));const yr=[Math.min(-2,Math.floor(Math.min(...ys))-1),Math.max(2,Math.ceil(Math.max(...ys))+1)],pl=PL([-6,6],yr);const E=`ص = ${poly([[a,'س²'],[b,'س'],[c,'']])}`;const sc=[];
  sc.push(SC([{t:`لنرسم ${polySay([[a,'س²'],[b,'س'],[c,'']])} يساوي ص. هذه معادلة تربيعية، وبيانها منحنى يسمى القطع المكافئ. نكوّن جدول قيم.`,ops:[[0,j=>{pl.draw(j);capT(E,YEL,j);}]]}]));
  sc.push(SC([{t:`نحسب ص لقيم س من سالب 3 إلى 3.`,ops:xs.map((x,i)=>[i*350,j=>{if(Math.abs(f(x))<=Math.max(Math.abs(yr[0]),yr[1]))pl.pt(x,f(x),PINK,j);}]).concat([[xs.length*350,j=>capT(xs.map(x=>`(${sg(x)},${sg(f(x))})`).slice(2,5).join('  '),GRN,j)]]),minMs:2800}]));
  sc.push(SC([{t:`نصل بين النقاط بمنحنى أملس.`,ops:[[0,j=>{pl.curve(f,YEL,j);}]]},
   {t:`رأس المنحنى عند س تساوي ${sp(rnd(vx,3))}، وهو نقطة ${a>0?'نهاية صغرى':'نهاية عظمى'} قيمتها ${sp(rnd(vy,3))}. ومحور التماثل هو الخط س يساوي ${sp(rnd(vx,3))}. والمقطع الصادي ${sp(c)}.`,ops:[[0,j=>{pl.pt(vx,vy,GRN,j);capT(`الرأس (${sg(rnd(vx,2))} , ${sg(rnd(vy,2))})`,GRN,j);}]]}]));
  return sc;}};
TPL.vslope={def:'1,2,3,8',fields:['س١','ص١','س٢','ص٢'],w:60,title:p=>`الميل والمسافة بين (${p[0]},${p[1]}) و(${p[2]},${p[3]})`,check:v=>(!allNum(v)||(+v[0]===+v[2]&&+v[1]===+v[3]))?'اكتب إحداثيات نقطتين مختلفتين':'',
 build:p=>{const [x1,y1,x2,y2]=p.map(Number);S={};Y=Object.assign({},Y0);VH=545;const m=x2===x1?null:(y2-y1)/(x2-x1),d=Math.sqrt((x2-x1)**2+(y2-y1)**2);
  const lim=Math.max(5,Math.ceil(Math.max(...[x1,y1,x2,y2].map(Math.abs))+1)),pl=PL([-lim,lim],[-lim,lim]);const sc=[];
  sc.push(SC([{t:`لدينا النقطتان (${sp(x1)} ، ${sp(y1)}) و(${sp(x2)} ، ${sp(y2)}). نعيّنهما على المستوى.`,ops:[[0,j=>pl.draw(j)],[500,j=>pl.pt(x1,y1,PINK,j,{t:`(${sg(x1)},${sg(y1)})`})],[1100,j=>pl.pt(x2,y2,PINK,j,{t:`(${sg(x2)},${sg(y2)})`})]]}]));
  sc.push(SC([{t:`نصل بينهما بمستقيم، ونرسم المثلث القائم: الفرق الأفقي ${sp(x2-x1)} والفرق الرأسي ${sp(y2-y1)}.`,ops:[[0,j=>{L(pl.X(x1),pl.Yy(y1),pl.X(x2),pl.Yy(y2),{stroke:YEL,w:5},j);}],[700,j=>{L(pl.X(x1),pl.Yy(y1),pl.X(x2),pl.Yy(y1),{stroke:GRN,w:5},j);L(pl.X(x2),pl.Yy(y1),pl.X(x2),pl.Yy(y2),{stroke:GRN,w:5},j);capT(`Δس = ${sg(x2-x1)}   Δص = ${sg(y2-y1)}`,GRN,j);}]]}]));
  sc.push(SC([{t:m===null?`الفرق الأفقي صفر، فالمستقيم رأسي وميله غير معرّف.`:`الميل يساوي التغير الرأسي مقسوماً على التغير الأفقي: ${sp(y2-y1)} على ${sp(x2-x1)} يساوي ${sp(fr(y2-y1,x2-x1))}.`,ops:[[0,j=>capT(m===null?'الميل غير معرّف':`الميل = ${sg(y2-y1)} ÷ ${sg(x2-x1)} = ${sg(fr(y2-y1,x2-x1))}`,YEL,j)]]}]));
  sc.push(SC([{t:`المسافة بين النقطتين من نظرية فيثاغورس: جذر مجموع مربعي الفرقين: ${(x2-x1)**2} زائد ${(y2-y1)**2} يساوي ${(x2-x1)**2+(y2-y1)**2}، والجذر ${rnd(d,3)}.`,ops:[[0,j=>capT(`المسافة = √(${(x2-x1)**2} + ${(y2-y1)**2}) = ${rnd(d,3)}`,GRN,j)]]},
   {t:`ونقطة المنتصف هي متوسط الإحداثيات: (${sp(rnd((x1+x2)/2,3))} ، ${sp(rnd((y1+y2)/2,3))}).`,ops:[[0,j=>{pl.pt((x1+x2)/2,(y1+y2)/2,GRN,j,{t:'م'});capT(`نقطة المنتصف = (${sg(rnd((x1+x2)/2,2))} , ${sg(rnd((y1+y2)/2,2))})`,GRN,j);}]]}]));
  return sc;}};
/* ---------- الأشكال: مساحة ومحيط ---------- */
function polyS(pts,c,j,fill){return mk('polygon',{points:pts.map(q=>q.join(',')).join(' '),fill:fill||'#ffd16622',stroke:c||YEL,'stroke-width':5,'stroke-linejoin':'round'},j);}
function lblT(x,y,t,c,j){return T(x,y,t,{size:26,fill:c||PINK,bold:1},j);}
TPL.vshape={def:'rect,8,5',fields:['rect|sq|tri|para|trap|circ','أ','ب','ج'],w:70,title:p=>({rect:`مساحة ومحيط المستطيل ${p[1]}×${p[2]}`,sq:`المربع: الضلع ${p[1]}`,tri:`مساحة المثلث: القاعدة ${p[1]} والارتفاع ${p[2]}`,para:`متوازي الأضلاع: القاعدة ${p[1]} والارتفاع ${p[2]}`,trap:`شبه المنحرف: ${p[1]} و${p[2]} والارتفاع ${p[3]}`,circ:`الدائرة: نصف القطر ${p[1]}`})[p[0]]||'',
 check:v=>(!['rect','sq','tri','para','trap','circ'].includes(v[0])||!allNum(v.slice(1,v[0]==='trap'?4:(['sq','circ'].includes(v[0])?2:3))))?'اكتب النوع (rect أو sq أو tri أو para أو trap أو circ) ثم الأبعاد':'',
 build:p=>{const k=p[0],a=+p[1],b=+p[2],c=+p[3];S={};Y=Object.assign({},Y0);VH=620;const sc=[];const cx0=400,cy0=170;let draw,rows;const pi=(k==='circ'&&a%7===0)?22/7:3.14,piS=(k==='circ'&&a%7===0)?'22/7':'3.14';
  if(k==='rect'||k==='sq'){const w=k==='sq'?a:a,h=k==='sq'?a:b,sw=Math.min(300,260*w/Math.max(w,h)),sh=Math.min(180,sw*h/w);
    draw=j=>{polyS([[cx0-sw/2,cy0-sh/2],[cx0+sw/2,cy0-sh/2],[cx0+sw/2,cy0+sh/2],[cx0-sw/2,cy0+sh/2]],YEL,j);lblT(cx0,cy0-sh/2-12,String(w),PINK,j);lblT(cx0+sw/2+34,cy0+8,String(h),PINK,j);};
    rows=[{m:`المساحة = الطول × العرض = ${w} × ${h} = ${w*h}`,s:`مساحة ${k==='sq'?'المربع':'المستطيل'} تساوي الطول في العرض: ${w} في ${h} يساوي ${w*h} وحدة مربعة.`,c:'g'},{m:`المحيط = 2 × (${w} + ${h}) = ${2*(w+h)}`,s:`والمحيط ضعف مجموع الطول والعرض: ${2*(w+h)} وحدة.`,c:'g'}];}
  else if(k==='tri'){draw=j=>{polyS([[cx0-130,cy0+90],[cx0+150,cy0+90],[cx0+40,cy0-90]],YEL,j);L(cx0+40,cy0-90,cx0+40,cy0+90,{stroke:PINK,w:3},j);lblT(cx0+10,cy0+125,`القاعدة ${a}`,PINK,j);lblT(cx0+100,cy0,`الارتفاع ${b}`,PINK,j);};
    rows=[{m:`المساحة = ½ × القاعدة × الارتفاع = ½ × ${a} × ${b} = ${rnd(a*b/2,4)}`,s:`مساحة المثلث تساوي نصف القاعدة في الارتفاع: نصف ${a} في ${b} يساوي ${rnd(a*b/2,4)} وحدة مربعة.`,c:'g'}];}
  else if(k==='para'){draw=j=>{polyS([[cx0-160,cy0+90],[cx0+90,cy0+90],[cx0+160,cy0-90],[cx0-90,cy0-90]],YEL,j);L(cx0+90,cy0-90,cx0+90,cy0+90,{stroke:PINK,w:3},j);lblT(cx0-30,cy0+125,`القاعدة ${a}`,PINK,j);lblT(cx0+150,cy0+5,`الارتفاع ${b}`,PINK,j);};
    rows=[{m:`المساحة = القاعدة × الارتفاع = ${a} × ${b} = ${a*b}`,s:`مساحة متوازي الأضلاع تساوي القاعدة في الارتفاع: ${a} في ${b} يساوي ${a*b} وحدة مربعة.`,c:'g'}];}
  else if(k==='trap'){draw=j=>{polyS([[cx0-170,cy0+90],[cx0+170,cy0+90],[cx0+90,cy0-90],[cx0-90,cy0-90]],YEL,j);L(cx0+90,cy0-90,cx0+90,cy0+90,{stroke:PINK,w:3},j);lblT(cx0,cy0-105,String(a),PINK,j);lblT(cx0,cy0+128,String(b),PINK,j);lblT(cx0+150,cy0+5,`ع ${c}`,PINK,j);};
    rows=[{m:`المساحة = ½ × (${a} + ${b}) × ${c} = ${rnd((a+b)*c/2,4)}`,s:`مساحة شبه المنحرف نصف مجموع القاعدتين المتوازيتين في الارتفاع: نصف ${a+b} في ${c} يساوي ${rnd((a+b)*c/2,4)} وحدة مربعة.`,c:'g'}];}
  else{draw=j=>{mk('circle',{cx:cx0,cy:cy0,r:95,fill:'#ffd16622',stroke:YEL,'stroke-width':5},j);L(cx0,cy0,cx0+95,cy0,{stroke:PINK,w:4},j);lblT(cx0+48,cy0-12,`نق = ${a}`,PINK,j);};
    rows=[{m:`المساحة = π × نق² = ${piS} × ${a}² = ${rnd(pi*a*a,3)}`,s:`مساحة الدائرة تساوي ط في مربع نصف القطر. نأخذ ط تساوي ${piS}. فالمساحة ${rnd(pi*a*a,3)} وحدة مربعة.`,c:'g'},{m:`المحيط = 2 × π × نق = 2 × ${piS} × ${a} = ${rnd(2*pi*a,3)}`,s:`ومحيط الدائرة يساوي اثنين ط نق: ${rnd(2*pi*a,3)} وحدة.`,c:'g'}];}
  sc.push(SC([{t:`لنوجد ${k==='circ'?'مساحة ومحيط الدائرة':k==='rect'||k==='sq'?'مساحة ومحيط '+(k==='sq'?'المربع':'المستطيل'):'مساحة الشكل'}. نرسم الشكل ونكتب أبعاده.`,ops:[[0,j=>draw(j)]]}]));
  rows.forEach((r,i)=>sc.push(SC([{t:r.s,ops:[[0,j=>{if(S.cp){S.cp.remove();S.cp=null;}T(400,340+i*(rows.length>1?90:0)+60,r.m,{size:Math.min(38,Math.floor(760/(r.m.length*0.58))),fill:GRN,bold:1},j);}]]}])));
  return sc;}};
/* ---------- الحجم ---------- */
TPL.vvol={def:'cub,5,4,3',fields:['cub|cube|cyl|cone|sph|prism|pyr','أ','ب','ج'],w:70,title:p=>({cub:`حجم متوازي المستطيلات ${p[1]}×${p[2]}×${p[3]}`,cube:`حجم المكعب: الحرف ${p[1]}`,cyl:`حجم الأسطوانة: نق ${p[1]} وع ${p[2]}`,cone:`حجم المخروط: نق ${p[1]} وع ${p[2]}`,sph:`حجم الكرة: نق ${p[1]}`,prism:`حجم المنشور: مساحة القاعدة ${p[1]} والارتفاع ${p[2]}`,pyr:`حجم الهرم: مساحة القاعدة ${p[1]} والارتفاع ${p[2]}`})[p[0]]||'',
 check:v=>!['cub','cube','cyl','cone','sph','prism','pyr'].includes(v[0])||!allNum(v.slice(1,2))?'اكتب النوع (cub أو cube أو cyl أو cone أو sph أو prism أو pyr) ثم الأبعاد':'',
 build:p=>{const k=p[0],a=+p[1],b=+p[2],c=+p[3],pi=(['cyl','cone','sph'].includes(k)&&a%7===0)?22/7:3.14,pS=(['cyl','cone','sph'].includes(k)&&a%7===0)?'22/7':'3.14';
  const R={cub:[`الحجم = الطول × العرض × الارتفاع`,`${a} × ${b} × ${c} = ${a*b*c}`,`حجم متوازي المستطيلات يساوي الطول في العرض في الارتفاع: ${a*b*c} وحدة مكعبة.`],
   cube:[`الحجم = الحرف × الحرف × الحرف`,`${a}³ = ${a*a*a}`,`حجم المكعب يساوي حرفه مضروباً في نفسه ثلاث مرات: ${a*a*a} وحدة مكعبة.`],
   cyl:[`الحجم = π × نق² × ع`,`${pS} × ${a}² × ${b} = ${rnd(pi*a*a*b,3)}`,`حجم الأسطوانة يساوي ط في مربع نصف القطر في الارتفاع: ${rnd(pi*a*a*b,3)} وحدة مكعبة.`],
   cone:[`الحجم = ⅓ × π × نق² × ع`,`⅓ × ${pS} × ${a}² × ${b} = ${rnd(pi*a*a*b/3,3)}`,`حجم المخروط ثلث حجم الأسطوانة التي لها القاعدة والارتفاع نفسهما: ${rnd(pi*a*a*b/3,3)} وحدة مكعبة.`],
   sph:[`الحجم = ⁴⁄₃ × π × نق³`,`⁴⁄₃ × ${pS} × ${a}³ = ${rnd(4/3*pi*a*a*a,3)}`,`حجم الكرة يساوي أربعة أثلاث ط في مكعب نصف القطر: ${rnd(4/3*pi*a*a*a,3)} وحدة مكعبة.`],
   prism:[`الحجم = مساحة القاعدة × الارتفاع`,`${a} × ${b} = ${a*b}`,`حجم المنشور يساوي مساحة قاعدته في ارتفاعه: ${a*b} وحدة مكعبة.`],
   pyr:[`الحجم = ⅓ × مساحة القاعدة × الارتفاع`,`⅓ × ${a} × ${b} = ${rnd(a*b/3,3)}`,`حجم الهرم ثلث مساحة القاعدة في الارتفاع: ${rnd(a*b/3,3)} وحدة مكعبة.`]}[k];
  return LN([{m:R[0],s:`لنحسب الحجم بالقانون المناسب: ${R[0].replace('π','ط').replace('نق','نصف القطر')}.`,c:'y'},{m:R[1],s:R[2],c:'g'}]);}};
/* ---------- الزوايا ---------- */
TPL.vang={def:'tri,50,60',fields:['tri|line|comp|vert|pt|poly|ext','أ','ب','ج'],w:64,title:p=>({tri:`زوايا المثلث: ${p[1]}° و${p[2]}°`,line:`زاويتان على مستقيم: ${p[1]}°`,comp:`زاويتان متتامتان: ${p[1]}°`,vert:`زاويتان متقابلتان بالرأس: ${p[1]}°`,pt:`زوايا حول نقطة: ${p[1]}° و${p[2]}°`,poly:`مجموع زوايا مضلع عدد أضلاعه ${p[1]}`,ext:`الزاوية الخارجة: ${p[1]}° و${p[2]}°`})[p[0]]||'',
 check:v=>!['tri','line','comp','vert','pt','poly','ext'].includes(v[0])||!allNum(v.slice(1,2))?'اكتب النوع (tri أو line أو comp أو vert أو pt أو poly أو ext) ثم الزوايا':'',
 build:p=>{const k=p[0],a=+p[1],b=+p[2];let rows,fig;const D='°';
  if(k==='tri'){const c=180-a-b;rows=[{m:`${a}° + ${b}° + س = 180°`,s:`مجموع زوايا المثلث 180 درجة. لدينا زاويتان ${a} و${b}، ونريد الثالثة.`,n:'مجموع زوايا المثلث = 180°',c:'y'},{m:`س = 180° ${MN} ${a}° ${MN} ${b}° = ${c}°`,s:`الزاوية الثالثة تساوي 180 ناقص ${a} ناقص ${b}، أي ${c} درجة.`,c:'g'}];
    fig=j=>{polyS([[200,230],[600,230],[420,40]],YEL,j);T(240,215,a+D,{size:26,fill:PINK},j);T(560,215,b+D,{size:26,fill:PINK},j);T(420,100,'س',{size:30,fill:GRN,bold:1},j);};}
  else if(k==='line'){rows=[{m:`${a}° + س = 180°`,s:`الزاويتان على مستقيم واحد مجموعهما 180 درجة، وتسميان متكاملتين.`,n:'متكاملتان',c:'y'},{m:`س = 180° ${MN} ${a}° = ${180-a}°`,s:`فالزاوية الأخرى ${180-a} درجة.`,c:'g'}];
    fig=j=>{L(120,230,680,230,{w:6},true);L(400,230,520,60,{stroke:YEL,w:6},j);T(450,210,'س',{size:32,fill:GRN,bold:1},j);T(330,200,a+D,{size:28,fill:PINK},j);};}
  else if(k==='comp'){rows=[{m:`${a}° + س = 90°`,s:`الزاويتان المتتامتان مجموعهما 90 درجة.`,n:'متتامتان',c:'y'},{m:`س = 90° ${MN} ${a}° = ${90-a}°`,s:`فالزاوية الأخرى ${90-a} درجة.`,c:'g'}];
    fig=j=>{L(250,230,550,230,{w:6},true);L(250,230,250,40,{w:6},true);L(250,230,480,100,{stroke:YEL,w:6},j);T(330,200,a+D,{size:26,fill:PINK},j);T(285,150,'س',{size:30,fill:GRN,bold:1},j);};}
  else if(k==='vert'){rows=[{m:`س = ${a}°`,s:`عند تقاطع مستقيمين، كل زاويتين متقابلتين بالرأس متساويتان. فالزاوية المقابلة ${a} درجة.`,n:'المتقابلتان بالرأس متساويتان',c:'g'},{m:`والزاوية المجاورة = 180° ${MN} ${a}° = ${180-a}°`,s:`والزاوية المجاورة لها ${180-a} درجة لأن المجموع 180.`,c:'y'}];
    fig=j=>{L(150,100,650,200,{w:6},j);L(150,200,650,100,{w:6},j);T(400,170,a+D,{size:26,fill:PINK},j);T(400,140,'',{},j);T(400,232,'س',{size:28,fill:GRN,bold:1},j);};}
  else if(k==='pt'){const c=360-a-b;rows=[{m:`${a}° + ${b}° + س = 360°`,s:`مجموع الزوايا حول نقطة 360 درجة.`,n:'حول نقطة = 360°',c:'y'},{m:`س = 360° ${MN} ${a}° ${MN} ${b}° = ${c}°`,s:`فالزاوية الباقية ${c} درجة.`,c:'g'}];fig=null;}
  else if(k==='poly'){const n=a;rows=[{m:`عدد المثلثات = ${n} ${MN} 2 = ${n-2}`,s:`نقسم المضلع ذي ${n} أضلاع إلى ${n-2} مثلثات من رأس واحد.`,c:'y'},{m:`المجموع = (${n} ${MN} 2) × 180° = ${(n-2)*180}°`,s:`مجموع زواياه ${n-2} مرات 180، أي ${(n-2)*180} درجة.`,c:'g'},{m:`الزاوية الواحدة في المنتظم = ${(n-2)*180}° ÷ ${n} = ${rnd((n-2)*180/n,3)}°`,s:`وفي المضلع المنتظم تساوي كل زاوية ${rnd((n-2)*180/n,3)} درجة.`,c:'y',opt:1}];fig=null;}
  else{const c=a+b;rows=[{m:`الخارجة = مجموع الداخليتين البعيدتين`,s:`الزاوية الخارجة عن المثلث تساوي مجموع الزاويتين الداخليتين البعيدتين عنها.`,n:'نظرية الزاوية الخارجة',c:'y'},{m:`س = ${a}° + ${b}° = ${c}°`,s:`فالزاوية الخارجة ${c} درجة.`,c:'g'}];
    fig=j=>{polyS([[180,230],[480,230],[340,50]],YEL,j);L(480,230,640,230,{w:6},true);T(220,215,a+D,{size:26,fill:PINK},j);T(340,110,b+D,{size:26,fill:PINK},j);T(560,215,'س',{size:30,fill:GRN,bold:1},j);};}
  const sc=LN(rows);if(fig){VH+=260;const base=VH-260;sc.push(SC([{t:`ونرسم ذلك للتوضيح.`,ops:[[0,j=>{const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(0,${base-20})`);svg.appendChild(g);const sv=svg;fig(j);const els=[...svg.children].slice(-12);}]]}]));
   // نقل الرسم: نرسم بإزاحة y عبر تحويل مجموعة
   const last=sc[sc.length-1];last.segs[0].ops=[[0,j=>{const before=svg.children.length;fig(j);[...svg.children].slice(before).forEach(e=>{const t=e.getAttribute('transform')||'';e.setAttribute('transform',`translate(0,${base-10}) ${t}`);});}]];}
  return sc;}};
/* ---------- نظرية فيثاغورس ---------- */
TPL.vpyth={def:'3,4,hyp',fields:['أ','ب','hyp|leg'],w:70,title:p=>p[2]==='leg'?`فيثاغورس: وتر ${p[0]} وضلع ${p[1]}`:`فيثاغورس: ضلعان ${p[0]} و${p[1]}`,check:v=>(!allNum(v.slice(0,2))||!['hyp','leg'].includes(v[2])||(v[2]==='leg'&&+v[1]>=+v[0]))?'اكتب ضلعين وn hyp لإيجاد الوتر أو leg (الأول هو الوتر والأكبر)':'',
 build:p=>{const a=+p[0],b=+p[1],leg=p[2]==='leg';let rows;
  if(!leg){const c2=a*a+b*b,c=Math.sqrt(c2);rows=[{m:`ج² = أ² + ب²`,s:`في المثلث القائم الزاوية، مربع الوتر يساوي مجموع مربعي الضلعين الآخرين.`,n:'نظرية فيثاغورس',c:'y'},{m:`ج² = ${a}² + ${b}² = ${a*a} + ${b*b} = ${c2}`,s:`ج تربيع يساوي ${a} تربيع زائد ${b} تربيع، أي ${a*a} زائد ${b*b} يساوي ${c2}.`,c:'y'},{m:Number.isInteger(c)?`ج = √${c2} = ${c}`:`ج = √${c2} ≈ ${rnd(c,3)}`,s:`الوتر جذر ${c2}، ويساوي ${rnd(c,3)}.`,c:'g'}];}
  else{const r2=a*a-b*b,r=Math.sqrt(r2);rows=[{m:`أ² = ج² ${MN} ب²`,s:`لإيجاد ضلع قائم نطرح مربع الضلع المعلوم من مربع الوتر.`,n:'نظرية فيثاغورس',c:'y'},{m:`س² = ${a}² ${MN} ${b}² = ${a*a} ${MN} ${b*b} = ${r2}`,s:`مربع الضلع المجهول يساوي ${a*a} ناقص ${b*b} يساوي ${r2}.`,c:'y'},{m:Number.isInteger(r)?`س = √${r2} = ${r}`:`س = √${r2} ≈ ${rnd(r,3)}`,s:`الضلع المجهول ${rnd(r,3)}.`,c:'g'}];}
  const sc=LN(rows);VH+=260;const base=VH-250;
  sc.push(SC([{t:`في الرسم: المثلث القائم الزاوية، وتر ${leg?a:'ج'} وضلعاه ${leg?b:a} و${leg?'س':b}.`,ops:[[0,j=>{const g0=svg.children.length;polyS([[250,230],[550,230],[250,60]],YEL,j);L(250,200,280,200,{w:3},true);L(280,200,280,230,{w:3},true);
    T(400,255,String(leg?b:a),{size:26,fill:PINK},j);T(220,150,String(leg?'س':b),{size:26,fill:PINK},j);T(430,130,String(leg?a:'ج'),{size:26,fill:GRN,bold:1},j);[...svg.children].slice(g0).forEach(e=>e.setAttribute('transform',`translate(0,${base-40})`));}]]}]));return sc;}};
TPL.vtrig={def:'30,hyp,10,opp',fields:['الزاوية','المعلوم opp|adj|hyp','قيمته','المطلوب opp|adj|hyp'],w:80,title:p=>`حساب المثلثات: الزاوية ${p[0]}°`,
 check:v=>(!allNum([v[0],v[2]])||!['opp','adj','hyp'].includes(v[1])||!['opp','adj','hyp'].includes(v[3])||v[1]===v[3]||+v[0]<=0||+v[0]>=90)?'اكتب الزاوية (0-90) والضلع المعلوم وقيمته والمطلوب':'',
 build:p=>{const th=+p[0],kn=p[1],v=+p[2],fd=p[3],rad=th*Math.PI/180,N={opp:'المقابل',adj:'المجاور',hyp:'الوتر'};
  const set=[kn,fd].sort().join(),which=set==='hyp,opp'?'sin':set==='adj,hyp'?'cos':'tan',W={sin:'جا',cos:'جتا',tan:'ظا'}[which];
  const fm={sin:'جا θ = المقابل ÷ الوتر',cos:'جتا θ = المجاور ÷ الوتر',tan:'ظا θ = المقابل ÷ المجاور'}[which];
  const val=which==='sin'?Math.sin(rad):which==='cos'?Math.cos(rad):Math.tan(rad);
  const num=which==='tan'?'opp':'hyp';let ans;
  const top=which==='sin'?'opp':which==='cos'?'adj':'opp',bot=which==='tan'?'adj':'hyp';
  ans=(fd===top)?v*0+val*(kn===bot?v:v):0; // سيحسب أدناه
  const res=(fd===top)?val*v:v/val;
  const rows=[{m:`θ = ${th}° ، ${N[kn]} = ${v} ، المطلوب: ${N[fd]}`,s:`لدينا زاوية ${th} درجة، و${N[kn]} يساوي ${v}، ونريد إيجاد ${N[fd]}.`},
   {m:fm,s:`نختار النسبة المثلثية التي تربط الضلع المعلوم بالضلع المطلوب: ${W}.`,n:'نختار النسبة المناسبة',c:'y'},
   {m:`${W} ${th}° = ${rnd(val,4)}`,s:`${W} ${th} درجة تساوي ${rnd(val,4)} بالآلة الحاسبة.`,c:'y'},
   {m:fd===top?`${N[fd]} = ${rnd(val,4)} × ${v} = ${rnd(res,3)}`:`${N[fd]} = ${v} ÷ ${rnd(val,4)} = ${rnd(res,3)}`,s:fd===top?`نضرب ${rnd(val,4)} في ${v}: ${N[fd]} يساوي ${rnd(res,3)}.`:`نقسم ${v} على ${rnd(val,4)}: ${N[fd]} يساوي ${rnd(res,3)}.`,c:'g'}];
  const sc=LN(rows);VH+=250;const base=VH-240;
  sc.push(SC([{t:`في الرسم مثلث قائم الزاوية، الزاوية θ عند الرأس الأيسر.`,ops:[[0,j=>{const g0=svg.children.length;polyS([[200,200],[580,200],[580,40]],YEL,j);T(270,190,th+'°',{size:24,fill:PINK},j);T(390,235,'المجاور',{size:22,fill:CH},j);T(650,125,'المقابل',{size:22,fill:CH},j);T(370,100,'الوتر',{size:22,fill:CH},j);[...svg.children].slice(g0).forEach(e=>e.setAttribute('transform',`translate(0,${base-10})`));}]]}]));return sc;}};
/* ---------- المجموعات (أشكال فن) ---------- */
TPL.vvenn={def:'1 2 3 4|3 4 5 6',fields:['عناصر أ | عناصر ب (مثل 1 2 3|3 4 5)'],w:280,title:p=>`المجموعات: ${p[0]}`,check:v=>{const t=v[0].split('|');return t.length!==2||t.some(x=>!x.trim())?'اكتب العناصر هكذا: 1 2 3 4|3 4 5 6':'';},
 build:p=>{const [as,bs]=p.join(',').split('|').map(x=>x.trim().split(/[\s,]+/).filter(Boolean));const A=[...new Set(as)],B=[...new Set(bs)],I=A.filter(x=>B.includes(x)),Ao=A.filter(x=>!B.includes(x)),Bo=B.filter(x=>!A.includes(x)),U=[...new Set([...A,...B])];
  S={};Y=Object.assign({},Y0);VH=620;const cy=230,ca=290,cb=510,r=170;const fmt=a=>a.length?`{ ${a.join(' ، ')} }`:'∅';const sc=[];
  const els=(arr,x0,x1,j)=>arr.forEach((e,i)=>{const rows=Math.ceil(arr.length/2),col=i%2,row=Math.floor(i/2);T(x0+(x1-x0)*(arr.length>1?(col+0.5)/2:0.5),cy-((rows-1)*30)+row*60+10,e,{size:38,fill:CH,bold:1},j);});
  const circles=j=>{mk('circle',{cx:ca,cy,r,fill:'none',stroke:YEL,'stroke-width':5},j);mk('circle',{cx:cb,cy,r,fill:'none',stroke:PINK,'stroke-width':5},j);T(ca-90,cy-r-10,'أ',{size:36,fill:YEL,bold:1},j);T(cb+90,cy-r-10,'ب',{size:36,fill:PINK,bold:1},j);};
  const fillA=(c,j)=>{const e=mk('circle',{cx:ca,cy,r,fill:c,opacity:.35},j);svg.insertBefore(e,svg.firstChild);S.f.push(e);};
  const fillB=(c,j)=>{const e=mk('circle',{cx:cb,cy,r,fill:c,opacity:.35},j);svg.insertBefore(e,svg.firstChild);S.f.push(e);};
  const clr=()=>{(S.f||[]).forEach(e=>e.remove());S.f=[];};const cp=(t,c,j)=>capT(t,c,j);
  S.f=[];
  sc.push(SC([{t:`المجموعة أ تساوي ${fmt(A)}، والمجموعة ب تساوي ${fmt(B)}. نرسم كل مجموعة داخل دائرة، وتتقاطع الدائرتان عند العناصر المشتركة.`,ops:[[0,j=>{circles(j);els(Ao,ca-r+10,ca+20,j);els(I,ca+30,cb-30,j);els(Bo,cb-20,cb+r-10,j);}]]}]));
  sc.push(SC([{t:`الاتحاد أ ∪ ب هو كل العناصر الموجودة في أ أو في ب أو فيهما: ${fmt(U)}.`,ops:[[0,j=>{clr();fillA(GRN,j);fillB(GRN,j);capT(`أ ∪ ب = ${fmt(U)}`,GRN,j);}]]}]));
  sc.push(SC([{t:`التقاطع أ ∩ ب هو العناصر المشتركة بين المجموعتين: ${I.length?fmt(I):'لا توجد عناصر مشتركة فالتقاطع مجموعة خالية'}.`,ops:[[0,j=>{clr();const e=mk('circle',{cx:cb,cy,r,fill:YEL,opacity:.0},j);const cpath=mk('clipPath',{id:'vc'},true);const cc=document.createElementNS(NS,'circle');cc.setAttribute('cx',ca);cc.setAttribute('cy',cy);cc.setAttribute('r',r);cpath.appendChild(cc);e.setAttribute('clip-path','url(#vc)');e.setAttribute('opacity',.45);svg.insertBefore(e,svg.firstChild);S.f.push(e);capT(`أ ∩ ب = ${fmt(I)}`,YEL,j);}]]}]));
  sc.push(SC([{t:`الفرق أ − ب هو عناصر أ التي ليست في ب: ${fmt(Ao)}. وب − أ هو ${fmt(Bo)}.`,ops:[[0,j=>{clr();fillA(PINK,j);const w=mk('circle',{cx:cb,cy,r,fill:'#14403a'},j);svg.insertBefore(w,svg.children[1]);S.f.push(w);capT(`أ − ب = ${fmt(Ao)}`,PINK,j);}]]}]));
  return sc;}};
