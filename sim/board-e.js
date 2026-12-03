/* قوالب الصفوف الأولى: نقاط وأصابع ومجموعات وقفزات وقيمة مكانية */
const BLU='#74b9ff',ORG='#ffa94d',GRY='#8892a0';
function dotG(x,y,c,j,txt,r){const g=mk('g',{},j);const ci=document.createElementNS(NS,'circle');ci.setAttribute('cx',x);ci.setAttribute('cy',y);ci.setAttribute('r',r||26);ci.setAttribute('fill',c);ci.setAttribute('stroke','#0006');ci.setAttribute('stroke-width',3);g.appendChild(ci);
  if(txt!==undefined&&txt!==''){const t=document.createElementNS(NS,'text');t.setAttribute('x',x);t.setAttribute('y',y+(r?r*0.32:8));t.setAttribute('font-size',r?Math.round(r*0.85):24);t.setAttribute('fill','#10242b');t.setAttribute('font-weight',800);t.textContent=String(txt);g.appendChild(t);}return g;}
function gp(i,per,gap,x0,y0){return[x0-(i%per)*gap,y0+Math.floor(i/per)*gap];}
function ringG(x,y,r,c,j,w){return mk('circle',{cx:x,cy:y,r,fill:'none',stroke:c,'stroke-width':w||5},j);}
function xMark(x,y,s,j){const g=mk('g',{},j);[[-1,-1,1,1],[-1,1,1,-1]].forEach(a=>{const l=document.createElementNS(NS,'line');l.setAttribute('x1',x+a[0]*s);l.setAttribute('y1',y+a[1]*s);l.setAttribute('x2',x+a[2]*s);l.setAttribute('y2',y+a[3]*s);l.setAttribute('stroke',PINK);l.setAttribute('stroke-width',7);l.setAttribute('stroke-linecap','round');g.appendChild(l);});return g;}
function boxE(x,y,w,h,fill,stroke,j,sw){return mk('rect',{x:x-w/2,y:y-h/2,width:w,height:h,rx:10,fill:fill||'none',stroke:stroke||CH,'stroke-width':sw||3},j);}
function CLR(){svg.innerHTML='';}
function handE(x,y,n,c,j){const g=mk('g',{},j),fh=[44,60,66,58,46];
  const palm=document.createElementNS(NS,'rect');palm.setAttribute('x',x-48);palm.setAttribute('y',y);palm.setAttribute('width',96);palm.setAttribute('height',74);palm.setAttribute('rx',22);palm.setAttribute('fill','#e8c39e');g.appendChild(palm);
  for(let i=0;i<5;i++){const up=i<n,h=up?fh[i]:14,f=document.createElementNS(NS,'rect');f.setAttribute('x',x-48+i*19.5+1);f.setAttribute('y',y-h+8);f.setAttribute('width',17);f.setAttribute('height',h+6);f.setAttribute('rx',8);f.setAttribute('fill',up?c:'#b8977a');f.setAttribute('stroke','#0005');f.setAttribute('stroke-width',2);g.appendChild(f);}return g;}
const W1=n=>String(n);
/* ---- العدّ ---- */
TPL.vcnt={def:'7',fields:['العدد (1-20)'],w:90,title:p=>`العدّ حتى ${p[0]}`,check:v=>!(+v[0]>=1&&+v[0]<=20)?'اكتب عدداً من 1 إلى 20':'',
 build:p=>{const n=+p[0];VH=540;const sc=[],gap=76,x0=640,y0=150;
  sc.push(SC([{t:`لنتعلّم العدّ حتى ${n}. نعدّ كل نقطة مرة واحدة فقط، ونقول اسم العدد.`,ops:[[0,j=>T(400,70,'لنعدّ معاً',{size:48,fill:YEL,bold:1},j)]]}]));
  const segs=[];for(let i=0;i<n;i++){const [x,y]=gp(i,5,gap,x0,y0);segs.push({t:String(i+1),ops:[[0,j=>dotG(x,y,BLU,j,i+1)]]});}
  sc.push(SC(segs));
  sc.push(SC([{t:`عددنا ${n} نقاط. آخر عدد قلناه هو ${n}، وهو عدد كل النقاط.`,ops:[[0,j=>{T(110,330,String(n),{size:130,fill:GRN,bold:1},j);T(110,225,'العدد',{size:30,fill:YEL},j);}]]}]));
  return sc;}};
/* ---- قراءة الأعداد وترتيبها ---- */
TPL.vseq={def:'6',fields:['العدد (1-10)'],w:90,title:p=>`قراءة العدد ${p[0]} وترتيبه`,check:v=>!(+v[0]>=1&&+v[0]<=10)?'اكتب عدداً من 1 إلى 10':'',
 build:p=>{const n=+p[0],sc=[];VH=540;const bx=i=>740-i*68;
  const strip=j=>{for(let i=1;i<=10;i++){boxE(bx(i-1),200,60,70,i===n?'#7bed9f33':'none',i===n?GRN:CH,j,i===n?6:3);T(bx(i-1),222,String(i),{size:44,fill:i===n?GRN:CH,bold:i===n},j);}};
  sc.push(SC([{t:`هذه الأعداد من 1 إلى 10 مرتبة من الأصغر إلى الأكبر. نبدأ من الواحد ونمشي حتى العشرة.`,ops:[[0,j=>{strip(j);}]]}]));
  const dg=[];for(let i=0;i<n;i++){const [x,y]=gp(i,5,56,640,330);dg.push([x,y]);}
  sc.push(SC([{t:`هذا هو العدد ${n}. نعدّ نقاطه: ${n} نقاط.`,ops:[[0,j=>{dg.forEach(([x,y],i)=>dotG(x,y,BLU,j,'',20));T(120,380,String(n),{size:130,fill:GRN,bold:1},j);}]]}]));
  const rows=[];if(n>1)rows.push(`قبل ${n} يأتي ${n-1}`);if(n<10)rows.push(`وبعد ${n} يأتي ${n+1}`);
  sc.push(SC([{t:rows.join('، ')+'.',ops:[[0,j=>{if(n>1)boxE(bx(n-2),200,64,74,'none',YEL,j,6);if(n<10)boxE(bx(n),200,64,74,'none',PINK,j,6);T(400,470,rows.join('   '),{size:30,fill:YEL,bold:1},j);}]]}]));
  return sc;}};
/* ---- المقارنة ---- */
TPL.vcmp1={def:'5,3',fields:['أ (1-10)','ب (1-10)'],w:90,title:p=>`المقارنة: ${p[0]} و${p[1]}`,check:v=>!(+v[0]>=1&&+v[0]<=10&&+v[1]>=1&&+v[1]<=10)?'اكتب عددين من 1 إلى 10':'',
 build:p=>{const a=+p[0],b=+p[1],m=Math.min(a,b),gap=62,x0=700,sc=[];VH=540;
  sc.push(SC([{t:`لنقارن بين ${a} نقاط زرقاء و${b} نقاط برتقالية.`,ops:[[0,j=>{for(let i=0;i<a;i++)dotG(x0-i*gap,150,BLU,j,'',22);T(60,160,'أ',{size:34,fill:BLU,bold:1},j);}],[300,j=>{for(let i=0;i<b;i++)dotG(x0-i*gap,330,ORG,j,'',22);T(60,340,'ب',{size:34,fill:ORG,bold:1},j);}]],minMs:1500}]));
  const ops=[];for(let i=0;i<m;i++)ops.push([i*300,j=>L(x0-i*gap,175,x0-i*gap,305,{stroke:GRN,w:4},j)]);
  sc.push(SC([{t:`نقابل كل نقطة بنقطة، فنربط كل زرقاء مع برتقالية.`,ops}]));
  const diff=Math.abs(a-b),over=a>b?150:330,col=a>b?BLU:ORG;
  if(diff>0)sc.push(SC([{t:`بقيت ${diff} من النقاط بلا مقابل، في المجموعة ${a>b?'الزرقاء':'البرتقالية'}. إذن ${a>b?a:b} أكثر من ${a>b?b:a}، و${a>b?b:a} أقل من ${a>b?a:b}.`,ops:[[0,j=>{for(let i=m;i<Math.max(a,b);i++)ringG(x0-i*gap,over,32,PINK,j,6);T(400,470,`${Math.max(a,b)} أكثر من ${Math.min(a,b)}`,{size:44,fill:GRN,bold:1},j);}]]}]));
  else sc.push(SC([{t:`كل نقطة وجدت مقابلها، فالمجموعتان متساويتان: ${a} يساوي ${b}.`,ops:[[0,j=>T(400,470,`${a} يساوي ${b}`,{size:48,fill:GRN,bold:1},j)]]}]));
  return sc;}};
/* ---- الجمع بالنقاط والأصابع ---- */
TPL.vadd1={def:'3,4',fields:['أ','ب (المجموع حتى 20)'],w:90,title:p=>`الجمع: ${p[0]} + ${p[1]}`,check:v=>!(allNum(v)&&+v[0]>=0&&+v[1]>=0&&+v[0]+ +v[1]<=20)?'اكتب عددين مجموعهما حتى 20':'',
 build:p=>{const a=+p[0],b=+p[1],s=a+b,sc=[],gap=70,x0=640,y0=190;VH=540;
  const pos=i=>gp(i,5,gap,x0,y0);
  sc.push(SC([{t:`لنجمع ${a} و${b}. معنى الجمع أن نضمّ المجموعتين معاً.`,ops:[[0,j=>T(400,80,`${a} + ${b}`,{size:70,fill:YEL,bold:1},j)]]}]));
  sc.push(SC([{t:`عندنا ${a} نقاط زرقاء.`,ops:Array.from({length:a},(_,i)=>[i*220,j=>{const [x,y]=pos(i);dotG(x,y,BLU,j,'',24);}])},
   {t:`ومعها ${b} نقاط برتقالية.`,ops:Array.from({length:b},(_,i)=>[i*220,j=>{const [x,y]=pos(a+i);dotG(x,y,ORG,j,'',24);}])}]));
  const cs=[{t:`نبدأ العدّ من ${a}، لأننا نعرف أن الزرقاء ${a}.`,ops:[[0,j=>{for(let i=0;i<a;i++){const [x,y]=pos(i);ringG(x,y,31,CH,j,3);}}]]}];
  for(let i=0;i<b;i++)cs.push({t:String(a+i+1),ops:[[0,j=>{const [x,y]=pos(a+i);dotG(x,y,ORG,j,a+i+1,26);}]]});
  sc.push(SC(cs));
  if(a<=5&&b<=5)sc.push(SC([{t:`ونفعل ذلك بالأصابع: ${a} أصابع في يد، و${b} أصابع في اليد الأخرى. نعدّ الأصابع المرفوعة كلها: ${s}.`,ops:[[0,j=>{handE(580,330,a,BLU,j);handE(220,330,b,ORG,j);T(400,455,`${a} + ${b} = ${s}`,{size:56,fill:GRN,bold:1},j);}]]}]));
  else sc.push(SC([{t:`إذن ${a} زائد ${b} يساوي ${s}.`,ops:[[0,j=>T(400,470,`${a} + ${b} = ${s}`,{size:64,fill:GRN,bold:1},j)]]}]));
  return sc;}};
/* ---- الطرح بالشطب ---- */
TPL.vsub1={def:'7,3',fields:['أ','ب (أصغر من أ)'],w:90,title:p=>`الطرح: ${p[0]} − ${p[1]}`,check:v=>!(allNum(v)&&+v[0]<=20&&+v[1]>=0&&+v[1]<=+v[0])?'اكتب عددين: الأول حتى 20 والثاني لا يزيد عليه':'',
 build:p=>{const a=+p[0],b=+p[1],r=a-b,sc=[],gap=70,x0=640,y0=190;VH=540;const pos=i=>gp(i,5,gap,x0,y0);
  sc.push(SC([{t:`لنطرح ${b} من ${a}. معنى الطرح أن نأخذ بعض الأشياء بعيداً ونرى ماذا بقي.`,ops:[[0,j=>T(400,80,`${a} ${MN} ${b}`,{size:70,fill:YEL,bold:1},j)]]}]));
  sc.push(SC([{t:`عندنا ${a} نقاط.`,ops:Array.from({length:a},(_,i)=>[i*200,j=>{const [x,y]=pos(i);dotG(x,y,BLU,j,'',24);}])}]));
  if(b>0)sc.push(SC([{t:`نشطب ${b} نقاط، أي نأخذها بعيداً.`,ops:Array.from({length:b},(_,i)=>[i*350,j=>{const [x,y]=pos(a-1-i);xMark(x,y,20,j);}])}]));
  if(r>0){const cs=[{t:`نعدّ النقاط التي لم تُشطب.`,ops:[]}];for(let i=0;i<r;i++)cs.push({t:String(i+1),ops:[[0,j=>{const [x,y]=pos(i);ringG(x,y,32,GRN,j,6);}]]});sc.push(SC(cs));}
  sc.push(SC([{t:r>0?`بقي ${r}. إذن ${a} ناقص ${b} يساوي ${r}.`:`لم يبقَ شيء. إذن ${a} ناقص ${b} يساوي صفراً.`,ops:[[0,j=>T(400,470,`${a} ${MN} ${b} = ${r}`,{size:64,fill:GRN,bold:1},j)]]}]));
  return sc;}};
/* ---- مكونات العدد ---- */
TPL.vbond=def_bond();function def_bond(){return{def:'5',fields:['العدد (2-10)'],w:90,title:p=>`مكونات العدد ${p[0]}`,check:v=>!(+v[0]>=2&&+v[0]<=10)?'اكتب عدداً من 2 إلى 10':'',
 build:p=>{const n=+p[0],sc=[];VH=540;
  sc.push(SC([{t:`يمكن تفكيك العدد ${n} إلى عددين. لنرَ كل الطرق.`,ops:[[0,j=>T(400,80,`${n}`,{size:84,fill:YEL,bold:1},j)]]}]));
  const rh=Math.min(70,380/(n-1));
  for(let k=1;k<n;k++){const y=140+(k-1)*rh;
   sc.push(SC([{t:`${n} يساوي ${k} زائد ${n-k}.`,ops:[[0,j=>{for(let i=0;i<n;i++)dotG(700-i*38,y,i<k?BLU:ORG,j,'',15);T(210,y+10,`${n} = ${k} + ${n-k}`,{size:34,fill:GRN,bold:1},j);}]]}]));}
  return sc;}};}
/* ---- الضرب: قفزات / شبكة / مجموعات ---- */
TPL.vmul2={def:'3,4,jump',fields:['الضرب في (ك)','عدد المرات (ن)','jump|grid|groups'],w:80,title:p=>`${p[1]} × ${p[0]}`,check:v=>!(allNum(v.slice(0,2))&&+v[0]>=1&&+v[0]<=10&&+v[1]>=1&&+v[1]<=10&&['jump','grid','groups'].includes(v[2]))?'اكتب ك و ن من 1 إلى 10 ثم jump أو grid أو groups':'',
 build:p=>{const k=+p[0],n=+p[1],md=p[2]||'jump',t=k*n,sc=[];VH=540;
  const sumS=Array.from({length:n},()=>k).join(' + ');
  sc.push(SC([{t:`الضرب هو جمع العدد نفسه عدة مرات. ${n} مرات ${k}.`,ops:[[0,j=>T(400,80,`${n} × ${k}`,{size:70,fill:YEL,bold:1},j)]]}]));
  if(md==='jump'){const X=v=>60+v*(680/t),by=340;
   sc.push(SC([{t:`نرسم خط الأعداد من صفر إلى ${t}. ثم نقفز ${k} في كل قفزة.`,ops:[[0,j=>{L(50,by,750,by,{w:5},j);for(let v=0;v<=t;v++){if(t<=30||v%k===0){L(X(v),by-8,X(v),by+8,{w:3},j);}if(v%k===0)T(X(v),by+46,String(v),{size:t>60?20:26,fill:CH},j);}}]]}]));
   const segs=[];for(let i=0;i<n;i++){const x1=X(i*k),x2=X((i+1)*k);segs.push({t:`قفزة ${i+1}: نصل إلى ${(i+1)*k}`,ops:[[0,j=>{mk('path',{d:`M${x1} ${by} Q${(x1+x2)/2} ${by-130} ${x2} ${by}`,fill:'none',stroke:YEL,'stroke-width':5},j);T((x1+x2)/2,by-82,String(k),{size:28,fill:PINK,bold:1},j);dotG(x2,by,GRN,j,'',9);}]]});}
   sc.push(SC(segs));}
  else if(md==='grid'){const gap=Math.min(66,640/k,300/n),x0=400+(k-1)*gap/2,y0=170;
   sc.push(SC(Array.from({length:n},(_,r)=>({t:`الصف ${r+1}: ${k} نقاط، والمجموع ${(r+1)*k}`,ops:[[0,j=>{for(let c=0;c<k;c++)dotG(x0-c*gap,y0+r*gap,r%2?ORG:BLU,j,'',gap*0.36);T(x0-k*gap+10,y0+r*gap+8,String((r+1)*k),{size:26,fill:GRN,bold:1},j);}]]}))));}
  else{const per=Math.min(n,5),gx=700/per,r0=Math.min(60,gx/2-8);
   sc.push(SC(Array.from({length:n},(_,g)=>{const cx=730-gx/2-(g%per)*gx+ (per*gx-700)/2,cy=190+Math.floor(g/per)*(r0*2+30);return{t:`المجموعة ${g+1} فيها ${k}`,ops:[[0,j=>{ringG(cx,cy,r0,YEL,j,5);for(let i=0;i<k;i++){const a=Math.floor(i/3),b=i%3;dotG(cx+(1-b)*r0*0.5,cy+(a-1)*r0*0.5+ (k<=3?r0*0.5:0),BLU,j,'',r0*0.2);}}]]};})));}
  sc.push(SC([{t:`نجمع: ${sumS}. الناتج ${t}. إذن ${n} ضرب ${k} يساوي ${t}.`,ops:[[0,j=>{if(n<=6)T(400,430,`${sumS} = ${t}`,{size:Math.min(48,740/(sumS.length*0.6)),fill:YEL,bold:1},j);T(400,525,`${n} × ${k} = ${t}`,{size:64,fill:GRN,bold:1},j);}]]}]));
  return sc;}};
/* ---- القسمة: توزيع / تكوين مجموعات ---- */
TPL.vdiv2={def:'12,3,share',fields:['المقسوم','المقسوم عليه','share|group'],w:80,title:p=>`${p[0]} ÷ ${p[1]}`,check:v=>!(allNum(v.slice(0,2))&&+v[1]>0&&+v[0]%+v[1]===0&&+v[0]<=30&&['share','group'].includes(v[2]))?'اكتب مقسوماً (حتى 30) يقبل القسمة على المقسوم عليه ثم share أو group':'',
 build:p=>{const T0=+p[0],d=+p[1],md=p[2]||'share',q=T0/d,sc=[];VH=540;
  sc.push(SC([{t:`القسمة هي توزيع أشياء بالتساوي أو تكوين مجموعات متساوية. لنحسب ${T0} مقسوماً على ${d}.`,ops:[[0,j=>T(400,70,`${T0} ÷ ${d}`,{size:70,fill:YEL,bold:1},j)]]}]));
  const tray=j=>{for(let i=0;i<T0;i++){const [x,y]=gp(i,15,44,740,130+0);dotG(x,y+(Math.floor(i/15)*0),BLU,j,'',15);}};
  if(md==='share'){
   sc.push(SC([{t:`عندنا ${T0} نقطة، نريد أن نوزعها على ${d} مجموعات بالتساوي.`,ops:[[0,j=>{for(let i=0;i<T0;i++){const [x,y]=gp(i,15,44,740,130);dotG(x,y,BLU,j,'',15);}}]]}]));
   const bw=700/d,bx=g=>730-bw/2-g*bw;
   sc.push(SC([{t:`نوزّع واحدة واحدة على كل مجموعة، دوراً بعد دور، حتى تنتهي النقاط.`,ops:[[0,j=>{for(let g=0;g<d;g++)mk('rect',{x:bx(g)-bw/2+8,y:260,width:bw-16,height:230,rx:18,fill:'none',stroke:YEL,'stroke-width':4},j);}],...Array.from({length:T0},(_,i)=>{const g=i%d,s=Math.floor(i/d);return[400+i*320,j=>{const cols=Math.max(1,Math.floor((bw-30)/40));dotG(bx(g)+((cols-1)/2-(s%cols))*38,300+Math.floor(s/cols)*42,ORG,j,'',15);}]})]}]));
   sc.push(SC([{t:`في كل مجموعة ${q} نقاط. إذن ${T0} ÷ ${d} = ${q}.`,ops:[[0,j=>{T(400,530,`${T0} ÷ ${d} = ${q}`,{size:60,fill:GRN,bold:1},j);}]]}]));}
  else{
   sc.push(SC([{t:`عندنا ${T0} نقطة، نريد أن نكوّن مجموعات في كل مجموعة ${d} نقاط.`,ops:[[0,j=>{for(let i=0;i<T0;i++){const [x,y]=gp(i,15,44,740,130);dotG(x,y,BLU,j,'',15);}}]]}]));
   const per=Math.min(q,4),gx=700/per,r0=Math.min(62,gx/2-8);
   sc.push(SC(Array.from({length:q},(_,g)=>({t:`المجموعة ${g+1}`,ops:[[0,j=>{const cx=730-gx/2-(g%per)*gx,cy=280+Math.floor(g/per)*(r0*2+14);ringG(cx,cy,r0,YEL,j,5);for(let i=0;i<d;i++){const a=Math.floor(i/3),b=i%3;dotG(cx+(1-b)*r0*0.5,cy+(a-1)*r0*0.5+(d<=3?r0*0.5:0),ORG,j,'',r0*0.2);}}]]}))));
   sc.push(SC([{t:`كوّنا ${q} مجموعات. إذن ${T0} ÷ ${d} = ${q}.`,ops:[[0,j=>T(400,520,`${T0} ÷ ${d} = ${q}`,{size:56,fill:GRN,bold:1},j)]]}]));}
  return sc;}};
/* ---- القيمة المكانية بالمكعبات ---- */
function placeBlocks(d,v,cx,y,j){ // رسم العدد d من النوع v في عمود
  const g=mk('g',{},j);const add=(t,at)=>{const e=document.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);g.appendChild(e);};
  for(let i=0;i<d;i++){const c=i%3,r=Math.floor(i/3);
   if(v===0)add('circle',{cx:cx+(1-c)*26,cy:y+r*30,r:11,fill:BLU,stroke:'#0006','stroke-width':2});
   else if(v===1)add('rect',{x:cx+(1-c)*26-8,y:y+r*68-18,width:16,height:60,rx:4,fill:ORG,stroke:'#0006','stroke-width':2});
   else if(v===2)add('rect',{x:cx+(1-c)*44-18,y:y+r*44-14,width:36,height:36,rx:5,fill:GRN+'aa',stroke:GRN,'stroke-width':3});
   else add('rect',{x:cx+(1-c)*52-22,y:y+r*52-14,width:44,height:44,rx:6,fill:PINK+'aa',stroke:PINK,'stroke-width':4});}
  return g;}
TPL.vplace=def_place();function def_place(){const NMS=['الآحاد','العشرات','المئات','الآلاف'];return{def:'356',fields:['العدد (حتى 9999)'],w:110,title:p=>`القيمة المكانية للعدد ${p[0]}`,check:v=>!(/^\d{1,4}$/.test(v[0]))?'اكتب عدداً من 1 إلى 4 أرقام':'',
 build:p=>{const s=String(+p[0]),n=s.length,sc=[];VH=620;const cxc=i=>690-i*170;
  const dig=s.split('').reverse().map(Number);
  sc.push(SC([{t:`هذا هو العدد ${s}. نفكّكه حسب منزلة كل رقم.`,ops:[[0,j=>{T(400,80,s,{size:84,fill:YEL,bold:1},j);for(let i=0;i<n;i++){T(cxc(i),150,NMS[i],{size:30,fill:CH,bold:1},j);L(cxc(i)-82,165,cxc(i)-82,590,{stroke:'#fff3',w:2},j);}}]]}]));
  for(let i=0;i<n;i++){const d=dig[i],y0=[225,215,215,215][i];
   sc.push(SC([{t:d===0?`في منزلة ${NMS[i]} الرقم صفر، فلا شيء هنا.`:`في منزلة ${NMS[i]} الرقم ${d}، أي ${d*Math.pow(10,i)}.`,ops:[[0,j=>{T(cxc(i),560,String(d*Math.pow(10,i)),{size:38,fill:GRN,bold:1},j);if(d>0)placeBlocks(d,i,cxc(i),y0+(i>=1?20:0),j);else T(cxc(i),290,'0',{size:70,fill:GRY},j);}]]}]));}
  const parts=dig.map((d,i)=>d*Math.pow(10,i)).filter(x=>x>0).reverse();
  sc.push(SC([{t:`نجمع القيم: ${parts.join(' زائد ')}، فنحصل على ${s}.`,ops:[[0,j=>{T(400,605,parts.join(' + ')+' = '+s,{size:Math.min(40,740/((parts.join(' + ')+' = '+s).length*0.58)),fill:YEL,bold:1},j);}]]}]));
  return sc;}};}
/* ---- مقارنة الأعداد حسب المنزلة ---- */
TPL.vcmpn=def_cmpn();function def_cmpn(){const NMS=['الآحاد','العشرات','المئات','الآلاف'];return{def:'356,382',fields:['العدد الأول','العدد الثاني'],w:110,title:p=>`المقارنة: ${p[0]} و${p[1]}`,check:v=>!(/^\d{1,4}$/.test(v[0])&&/^\d{1,4}$/.test(v[1]))?'اكتب عددين من 1 إلى 4 أرقام':'',
 build:p=>{const A=String(+p[0]),B=String(+p[1]),m=Math.max(A.length,B.length),a=A.padStart(m,'0'),b=B.padStart(m,'0'),sc=[];VH=540;
  const cx=i=>400+(m-1-i)*0-(m-1)*45+i*90+ (0); // الأعلى منزلة يسار
  const px=i=>400-(m-1)*55+i*110; // i=0 أعلى منزلة (يسار)
  sc.push(SC([{t:`نقارن بين ${A} و${B}. نكتب الرقمين تحت بعضهما، كل رقم تحت منزلته.`,ops:[[0,j=>{for(let i=0;i<m;i++){T(px(i),120,NMS[m-1-i],{size:24,fill:CH},j);T(px(i),210,a[i]==='0'&&i<m-A.length?'':a[i],{size:80,fill:BLU,bold:1},j);T(px(i),330,b[i]==='0'&&i<m-B.length?'':b[i],{size:80,fill:ORG,bold:1},j);}T(60,210,'أ',{size:34,fill:BLU,bold:1},j);T(60,330,'ب',{size:34,fill:ORG,bold:1},j);}]]}]));
  let dI=-1;for(let i=0;i<m;i++)if(a[i]!==b[i]){dI=i;break;}
  const sg=[];
  if(A.length!==B.length){const big=A.length>B.length?A:B,sm=A.length>B.length?B:A;sg.push({t:`${big} له ${big.length} أرقام و${sm} له ${sm.length} أرقام، والعدد الأكثر أرقاماً هو الأكبر.`,ops:[[0,j=>{boxE(px(0),270,100,300,'none',PINK,j,5);}]]});}
  else{for(let i=0;i<m;i++){if(a[i]===b[i]){sg.push({t:`في منزلة ${NMS[m-1-i]} الرقمان متساويان: ${a[i]} و${b[i]}. ننتقل إلى المنزلة التي بعدها.`,ops:[[0,j=>{boxE(px(i),270,100,300,'none',GRN,j,4);}]]});}else{sg.push({t:`في منزلة ${NMS[m-1-i]} الرقمان مختلفان: ${a[i]} و${b[i]}. والرقم ${Math.max(+a[i],+b[i])} أكبر.`,ops:[[0,j=>{boxE(px(i),270,100,300,'none',PINK,j,6);}]]});break;}}}
  sc.push(SC(sg));
  const A_=+A,B_=+B;
  sc.push(SC([{t:A_===B_?`العددان متساويان.`:`إذن ${Math.max(A_,B_)} أكبر من ${Math.min(A_,B_)}، و${Math.min(A_,B_)} أصغر من ${Math.max(A_,B_)}.`,ops:[[0,j=>T(400,525,A_===B_?`${A} يساوي ${B}`:`${Math.max(A_,B_)} أكبر من ${Math.min(A_,B_)}`,{size:52,fill:GRN,bold:1},j)]]}]));
  return sc;}};}
/* ---- العدّ بالقفزات (عشرات/مئات) ---- */
TPL.vskip=def_skip();function def_skip(){return{def:'10,10,6',fields:['الخطوة','البداية','عدد القفزات'],w:80,title:p=>`العدّ بـ ${p[0]} ابتداءً من ${p[1]}`,check:v=>!(allNum(v)&&+v[0]>0&&+v[2]>=1&&+v[2]<=10)?'اكتب الخطوة والبداية وعدد القفزات (حتى 10)':'',
 build:p=>{const st=+p[0],s0=+p[1],n=+p[2],sc=[];VH=540;const X=i=>70+i*(660/n),by=300;
  sc.push(SC([{t:`نعدّ بـ ${st}: نبدأ من ${s0} ونزيد ${st} في كل مرة.`,ops:[[0,j=>{L(50,by,750,by,{w:5},j);for(let i=0;i<=n;i++){L(X(i),by-9,X(i),by+9,{w:3},j);}T(X(0),by+50,String(s0),{size:28,fill:YEL,bold:1},j);}]]}]));
  const segs=[];for(let i=1;i<=n;i++){const v=s0+i*st;segs.push({t:String(v),ops:[[0,j=>{mk('path',{d:`M${X(i-1)} ${by} Q${(X(i-1)+X(i))/2} ${by-110} ${X(i)} ${by}`,fill:'none',stroke:YEL,'stroke-width':5},j);T((X(i-1)+X(i))/2,by-70,'+'+st,{size:24,fill:PINK,bold:1},j);dotG(X(i),by,GRN,j,'',8);T(X(i),by+50,String(v),{size:v>999?22:26,fill:CH,bold:1},j);}]]});}
  sc.push(SC(segs));
  sc.push(SC([{t:`هكذا عددنا: ${Array.from({length:n+1},(_,i)=>s0+i*st).join('، ')}.`,ops:[[0,j=>T(400,470,Array.from({length:n+1},(_,i)=>s0+i*st).join('  '),{size:Math.min(34,760/((n+1)*5)),fill:GRN,bold:1},j)]]}]));
  return sc;}};}
/* ---- الجمع والطرح بقضبان العشرات ---- */
function rodsNum(n,cx,y,col,j,crossed){const t=Math.floor(n/10),o=n%10;const g=mk('g',{},j);const add=(tg,at)=>{const e=document.createElementNS(NS,tg);for(const k in at)e.setAttribute(k,at[k]);g.appendChild(e);};
  for(let i=0;i<t;i++)add('rect',{x:cx+160-i*26-9,y:y,width:18,height:100,rx:4,fill:ORG,stroke:'#0006','stroke-width':2});
  for(let i=0;i<o;i++)add('circle',{cx:cx-120+(i%5)*26,cy:y+14+Math.floor(i/5)*34,r:11,fill:col||BLU,stroke:'#0006','stroke-width':2});
  return g;}
TPL.vrod=def_rod();function def_rod(){return{def:'34,27,+',fields:['العدد الأول (حتى 99)','العدد الثاني','+ أو -'],w:100,title:p=>`${p[0]} ${p[2]==='-'?MN:'+'} ${p[1]} بالقضبان`,check:v=>!(allNum(v.slice(0,2))&&+v[0]<=99&&+v[1]<=99&&['+','-'].includes(v[2])&&(v[2]==='+'||+v[1]<=+v[0]))?'اكتب عددين حتى 99 ثم + أو -':'',
 build:p=>{const a=+p[0],b=+p[1],add=p[2]!=='-',sc=[];VH=620;const ta=Math.floor(a/10),oa=a%10,tb=Math.floor(b/10),ob=b%10;
  const hd=(j,t)=>{T(400,70,`${a} ${add?'+':MN} ${b}`,{size:60,fill:YEL,bold:1},j);if(t)T(400,110,t,{size:24,fill:CH},j);};
  sc.push(SC([{t:`القضيب الواحد يساوي عشرة مكعبات، والنقطة تساوي واحداً.`,ops:[[0,j=>{hd(j);mk('rect',{x:630,y:160,width:18,height:100,rx:4,fill:ORG,stroke:'#0006','stroke-width':2},j);T(560,215,'= 10',{size:34,fill:CH,bold:1},j);dotG(250,190,BLU,j,'',11);T(180,200,'= 1',{size:34,fill:CH,bold:1},j);}]]}]));
  sc.push(SC([{t:`العدد ${a}: ${ta} قضبان و${oa} نقاط.`,ops:[[0,j=>{hd(j);rodsNum(a,400,200,BLU,j);T(400,330,String(a),{size:50,fill:BLU,bold:1},j);}]]}]));
  if(add){
   sc.push(SC([{t:`والعدد ${b}: ${tb} قضبان و${ob} نقاط.`,ops:[[0,j=>{rodsNum(b,400,380,ORG,j);T(400,510,String(b),{size:50,fill:ORG,bold:1},j);}]]}]));
   const os=oa+ob;
   sc.push(SC([{t:`نجمع الآحاد أولاً: ${oa} زائد ${ob} يساوي ${os}.`,ops:[[0,j=>{T(400,580,`${oa} + ${ob} = ${os}`,{size:44,fill:GRN,bold:1},j);}]]}]));
   if(os>=10)sc.push(SC([{t:`${os} أكبر من عشرة، فنجمع عشر نقاط في قضيب واحد، وتبقى ${os-10}.`,ops:[[0,j=>{CLR();hd(j,'نجمّع عشر نقاط في قضيب');rodsNum(a+b,400,200,BLU,j);T(400,330,`${ta+tb+1} قضبان و${os-10} نقاط`,{size:36,fill:YEL,bold:1},j);}]]}]));
   sc.push(SC([{t:`ثم نجمع العشرات: ${ta} زائد ${tb}${os>=10?' زائد واحد':''} يساوي ${ta+tb+(os>=10?1:0)} عشرات. فالناتج ${a+b}.`,ops:[[0,j=>{CLR();hd(j);rodsNum(a+b,400,200,GRN,j);T(400,360,`${a} + ${b} = ${a+b}`,{size:70,fill:GRN,bold:1},j);}]]}]));}
  else{
   const br=oa<ob;
   sc.push(SC([{t:`نريد أن نأخذ ${b} من ${a}. نبدأ بالآحاد: ${oa} ناقص ${ob}.`,ops:[[0,j=>{T(400,420,`${oa} ${MN} ${ob}`,{size:52,fill:YEL,bold:1},j);}]]}]));
   let A2=a;
   if(br)sc.push(SC([{t:`${oa} أقل من ${ob}، فلا تكفي النقاط. نفكّ قضيباً واحداً إلى عشر نقاط، فتصبح الآحاد ${oa+10}.`,ops:[[0,j=>{CLR();hd(j,'نفكّ قضيباً إلى 10 نقاط');const g=mk('g',{},j);const ta1=ta-1;for(let i=0;i<ta1;i++){const e=document.createElementNS(NS,'rect');e.setAttribute('x',560-i*26-9);e.setAttribute('y',200);e.setAttribute('width',18);e.setAttribute('height',100);e.setAttribute('rx',4);e.setAttribute('fill',ORG);g.appendChild(e);}for(let i=0;i<oa+10;i++){const e=document.createElementNS(NS,'circle');e.setAttribute('cx',280+(i%5)*26);e.setAttribute('cy',214+Math.floor(i/5)*34);e.setAttribute('r',11);e.setAttribute('fill',BLU);g.appendChild(e);}T(400,350,`${ta-1} قضبان و${oa+10} نقاط`,{size:36,fill:YEL,bold:1},j);}]]}]));
   const ro=br?oa+10-ob:oa-ob,rt=br?ta-1-tb:ta-tb;
   sc.push(SC([{t:`نأخذ ${ob} نقاط من الآحاد، فيبقى ${ro}. ثم نأخذ ${tb} قضبان من العشرات، فيبقى ${rt}.`,ops:[[0,j=>{CLR();hd(j);rodsNum(rt*10+ro,400,200,GRN,j);}]]}]));
   sc.push(SC([{t:`إذن ${a} ناقص ${b} يساوي ${a-b}.`,ops:[[0,j=>T(400,380,`${a} ${MN} ${b} = ${a-b}`,{size:70,fill:GRN,bold:1},j)]]}]));}
  return sc;}};}
/* ---- القياس: شريط مسطرة ---- */
TPL.vlen=def_len();function def_len(){const U={cm:['سنتيمتر','سم'],m:['متر','م'],kg:['كيلوجرام','كجم'],g:['جرام','جم'],none:['','']};return{def:'8,5,add,cm',fields:['أ','ب','measure|cmp|add|sub','cm|m|kg|g|none'],w:80,title:p=>({measure:`القياس: ${p[0]} ${U[p[3]||'cm'][0]}`,cmp:`مقارنة ${p[0]} و${p[1]} ${U[p[3]||'cm'][0]}`,add:`جمع ${p[0]} + ${p[1]} ${U[p[3]||'cm'][0]}`,sub:`طرح ${p[0]} − ${p[1]} ${U[p[3]||'cm'][0]}`})[p[2]]||'',
 check:v=>!(allNum(v.slice(0,2))&&['measure','cmp','add','sub'].includes(v[2])&&['cm','m','kg','g','none'].includes(v[3]))?'اكتب أ وب ثم measure أو cmp أو add أو sub ثم الوحدة':'',
 build:p=>{const a=+p[0],b=+p[1],md=p[2],un=p[3]||'cm',[uw,us]=U[un],sc=[];VH=540;
  const mx=md==='add'?a+b:Math.max(a,b),X=v=>60+v*(680/mx),ruler=(j,y)=>{L(60,y,740,y,{w:5},j);for(let v=0;v<=mx;v++){L(X(v),y-9,X(v),y+9,{w:3},j);if(mx<=30||v%5===0)T(X(v),y+42,String(v),{size:mx>30?20:24,fill:CH},j);}};
  const lab=v=>`${v}${us?' '+us:''}`;
  if(md==='measure'){
   sc.push(SC([{t:`لنقيس طول الشريط بالمسطرة. نبدأ من الصفر.`,ops:[[0,j=>{ruler(j,380);mk('rect',{x:60,y:250,width:X(a)-60,height:50,rx:8,fill:BLU,stroke:'#0006','stroke-width':3},j);T(60,235,'0',{size:26,fill:YEL,bold:1},j);}]]}]));
   sc.push(SC([{t:`نهاية الشريط عند العلامة ${a}، إذن طوله ${a} ${uw}.`,ops:[[0,j=>{L(X(a),240,X(a),380,{stroke:PINK,w:4},j);T(400,525,'الطول = '+lab(a),{size:56,fill:GRN,bold:1},j);}]]}]));}
  else if(md==='cmp'){
   sc.push(SC([{t:`عندنا شريطان: الأول ${a} ${uw} والثاني ${b} ${uw}.`,ops:[[0,j=>{ruler(j,420);mk('rect',{x:60,y:170,width:X(a)-60,height:50,rx:8,fill:BLU,stroke:'#0006','stroke-width':3},j);T(X(a)-44,205,lab(a),{size:26,fill:'#10242b',bold:1},j);mk('rect',{x:60,y:260,width:X(b)-60,height:50,rx:8,fill:ORG,stroke:'#0006','stroke-width':3},j);T(X(b)-44,295,lab(b),{size:26,fill:'#10242b',bold:1},j);}]]}]));
   sc.push(SC([{t:a===b?`الشريطان متساويان في الطول.`:`الشريط ${a>b?'الأول':'الثاني'} أطول بمقدار ${Math.abs(a-b)} ${uw}. فالأول ${a>b?'أطول':'أقصر'} من الثاني.`,ops:[[0,j=>{if(a!==b){const lo=Math.min(a,b);mk('rect',{x:X(lo),y:a>b?170:260,width:X(Math.max(a,b))-X(lo),height:50,rx:8,fill:'none',stroke:PINK,'stroke-width':5},j);}T(400,525,a===b?'متساويان':`الفرق = ${Math.abs(a-b)} ${us}`,{size:52,fill:GRN,bold:1},j);}]]}]));}
  else if(md==='add'){
   sc.push(SC([{t:`الشريط الأول ${a} ${uw}، والثاني ${b} ${uw}. نضع الثاني بعد الأول مباشرة.`,ops:[[0,j=>{ruler(j,420);mk('rect',{x:60,y:260,width:X(a)-60,height:50,rx:8,fill:BLU,stroke:'#0006','stroke-width':3},j);T((60+X(a))/2,295,lab(a),{size:26,fill:'#10242b',bold:1},j);}],[900,j=>{mk('rect',{x:X(a),y:260,width:X(a+b)-X(a),height:50,rx:8,fill:ORG,stroke:'#0006','stroke-width':3},j);T((X(a)+X(a+b))/2,295,lab(b),{size:26,fill:'#10242b',bold:1},j);}]],minMs:2000}]));
   sc.push(SC([{t:`الطول الكلي ${a} زائد ${b} يساوي ${a+b} ${uw}.`,ops:[[0,j=>{mk('rect',{x:60,y:180,width:X(a+b)-60,height:30,rx:8,fill:'none',stroke:GRN,'stroke-width':5},j);T(400,525,`${a} + ${b} = ${a+b}${us?' '+us:''}`,{size:56,fill:GRN,bold:1},j);}]]}]));}
  else{
   sc.push(SC([{t:`الشريط الكبير ${a} ${uw}، ونأخذ منه ${b} ${uw}.`,ops:[[0,j=>{ruler(j,420);mk('rect',{x:60,y:260,width:X(a)-60,height:50,rx:8,fill:BLU,stroke:'#0006','stroke-width':3},j);T(X(a)/2+30,295,lab(a),{size:26,fill:'#10242b',bold:1},j);}]]}]));
   sc.push(SC([{t:`ما بقي هو ${a} ناقص ${b} يساوي ${a-b} ${uw}.`,ops:[[0,j=>{mk('rect',{x:X(a-b),y:260,width:X(a)-X(a-b),height:50,rx:8,fill:PINK+'aa',stroke:PINK,'stroke-width':4},j);T(400,525,`${a} ${MN} ${b} = ${a-b}${us?' '+us:''}`,{size:56,fill:GRN,bold:1},j);}]]}]));}
  return sc;}};}
/* ---- ميزان الكتلة ---- */
TPL.vmass=def_mass();function def_mass(){return{def:'5,2,kg',fields:['كتلة الأول','كتلة الثاني','kg|g'],w:80,title:p=>`مقارنة الكتل: ${p[0]} و${p[1]} ${p[2]==='g'?'جرام':'كيلوجرام'}`,check:v=>!(allNum(v.slice(0,2))&&['kg','g'].includes(v[2]))?'اكتب كتلتين ثم kg أو g':'',
 build:p=>{const a=+p[0],b=+p[1],un=p[2]==='g'?'جرام':'كيلوجرام',us=p[2]==='g'?'جم':'كجم',sc=[];VH=540;
  const draw=(ang,j)=>{const g=mk('g',{},j);const add=(t,at,txt)=>{const e=document.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);if(txt!==undefined)e.textContent=txt;g.appendChild(e);return e;};
    add('rect',{x:385,y:230,width:30,height:240,rx:6,fill:'#c9a15f'});add('rect',{x:300,y:465,width:200,height:22,rx:8,fill:'#c9a15f'});
    const r=ang*Math.PI/180,hx=250*Math.cos(r),hy=250*Math.sin(r),lx=400-hx,ly=230-hy,rx=400+hx,ry=230+hy;
    add('line',{x1:lx,y1:ly,x2:rx,y2:ry,stroke:CH,'stroke-width':10,'stroke-linecap':'round'});
    [[lx,ly,a,BLU,'أ'],[rx,ry,b,ORG,'ب']].forEach(([x,y,w,c,nm])=>{add('line',{x1:x,y1:y,x2:x-60,y2:y+90,stroke:CH,'stroke-width':3});add('line',{x1:x,y1:y,x2:x+60,y2:y+90,stroke:CH,'stroke-width':3});add('rect',{x:x-85,y:y+90,width:170,height:14,rx:7,fill:CH});add('rect',{x:x-45,y:y+34,width:90,height:56,rx:8,fill:c,stroke:'#0006','stroke-width':3});add('text',{x,y:y+72,'font-size':26,fill:'#10242b','font-weight':800},`${w} ${us}`);});
    add('circle',{cx:400,cy:230,r:14,fill:YEL});};
  sc.push(SC([{t:`هذا ميزان ذو كفتين. الكفة الأثقل تنزل إلى أسفل.`,ops:[[0,j=>draw(0,j)]]}]));
  const ang=a===b?0:(a>b?-12:12);
  sc.push(SC([{t:`في الكفة الأولى ${a} ${un}، وفي الثانية ${b} ${un}. ${a===b?'الميزان متوازن لأن الكتلتين متساويتان.':a>b?`الأولى تنزل لأنها أثقل: ${a} أكبر من ${b}.`:`الثانية تنزل لأنها أثقل: ${b} أكبر من ${a}.`}`,ops:[[0,j=>{CLR();draw(ang,j);T(400,520,a===b?'متساويتان':`${Math.max(a,b)} أكبر من ${Math.min(a,b)}`,{size:44,fill:GRN,bold:1},j);}]]}]));
  return sc;}};}
/* ---- الحساب الذهني بالتقريب ---- */
TPL.vmental=def_mental();function def_mental(){return{def:'298,147,+,50',fields:['أ','ب','+ أو -','التقريب 50|100|10'],w:90,title:p=>`ذهنياً: ${p[0]} ${p[2]==='-'?MN:'+'} ${p[1]}`,check:v=>!(allNum(v.slice(0,2))&&['+','-'].includes(v[2])&&['10','50','100'].includes(v[3]))?'اكتب عددين ثم + أو - ثم 10 أو 50 أو 100':'',
 build:p=>{const a=+p[0],b=+p[1],ad=p[2]!=='-',u=+p[3],r=Math.round(a/u)*u,d=r-a,res=ad?a+b:a-b;const rows=[];
  rows.push({m:`${a} ${ad?'+':MN} ${b}`,s:`لنحسب ${a} ${ad?'زائد':'ناقص'} ${b} في الذهن، بالتقريب إلى أقرب ${u}.`});
  rows.push({m:`${a} ≈ ${r}`,s:`${a} قريب من ${r}. الفرق بينهما ${Math.abs(d)}.`,c:'y',n:`نقرّب إلى أقرب ${u}`});
  const r2=ad?r+b:r-b;rows.push({m:`${r} ${ad?'+':MN} ${b} = ${r2}`,s:`نحسب بالعدد المقرّب: ${r} ${ad?'زائد':'ناقص'} ${b} يساوي ${r2}. وهذا سهل.`,c:'y'});
  if(d!==0){const back=ad?(d>0?`${r2} ${MN} ${d} = ${res}`:`${r2} + ${-d} = ${res}`):(d>0?`${r2} + ${d} = ${res}`:`${r2} ${MN} ${-d} = ${res}`);
   rows.push({m:back,s:`ونعدّل الناتج، لأننا ${d>0?'زدنا':'أنقصنا'} ${Math.abs(d)} على العدد الأول: ${back.replace(MN,'ناقص').replace('+','زائد').replace('=','يساوي')}.`,c:'p',n:'نصحّح الفرق'});}
  rows.push({m:`${a} ${ad?'+':MN} ${b} = ${res}`,s:`إذن الناتج ${res}.`,c:'g'});
  return LN(rows);}};}
