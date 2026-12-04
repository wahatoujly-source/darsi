/* محرّك دروس الخط: يولّد المشاهد من بيانات KHL (حروف وكلمات مقيسة) */
function kGen(key){const D=KHL[key],lv=D.lv,C=SCOL(),col=C[(key.charCodeAt(1)+key.length)%6],
 H=[0,j=>{CLR();ttl(D.t,j,col);}],S=[],cols=[YEL,GRN,SKY,PINK];
 const pm=lv===1?[6500,8000]:lv===2?[4500,6000]:[3500,5000];
 const lab=(x,y,s,c,sz,j)=>{const e=T(x,y,s,{size:sz||24,fill:c,bold:1},j);e.style.fontFamily='Alexandria,Tahoma,sans-serif';return e;};
 const chips=(items,y,j)=>{const n=items.length,gap=n>3?170:200;items.forEach((it,i)=>{const x=400+((n-1)/2-i)*gap;nChip(x,y,gap-26,250,cols[i%4],j);kT(x,y+32,it.g,it.sz||100,cols[i%4],j);lab(x,y-92,it.n,cols[i%4],it.ns||24,j);});};
 /* كتابة حرف أو كلمة على الأسطر: يرجع مصفوفة عمليات */
 const wr=(b,full,W0,size0,dur,delay,st)=>{const size=Math.min(size0,Math.floor(size0*560/Math.max(W0,1))),W=W0*size/170;return{size,W,
   ghost:j=>{kT(400,KB,b,size,CH,j,.2);},
   stage:(a,z,dd,d0)=>[d0,j=>{st.k=kRTL(400,KB,b,size,col,W,a,z,dd,j,st.k);}],
   dots:d0=>[d0,j=>{if(b!==full){const p=kT(400,KB,full,size,PINK,j);if(st.k&&st.k.t&&st.k.t.parentNode)st.k.t.parentNode.insertBefore(p,st.k.t);}}]};};
 /* مقدمة */
 const first=D.L[0];
 S.push(SC([{t:D.intro,minMs:7500,ops:[H,[300,j=>{if(D.L.length)chips(D.L.map(x=>({g:x.forms[0],n:x.name})),270,j);}]]}].concat(lv===1?[{t:'سنتعلّم كيف يُكتب كلّ حرف، وأين يقف على الأسطر، ثم نكتب كلمات جميلة.',minMs:4500,ops:[]}]:[])));
 D.L.forEach((x,li)=>{
  const nj=!x.forms[1],mk_=x.kind==='mark';
  if(x.same){
   const base=D.L.find(y=>y.c===x.same);
   S.push(SC([{t:`حرف ${x.name}: نفس جسم حرف ${base.name}، و${x.dots==='بلا نقط'?'بلا نقط':'نقطه: '+x.dots}.`,minMs:6500,ops:[H,[200,j=>{kSheet(j,li===1&&lv===1);const st={};const w=wr(x.b,x.c,x.bw,170,0,0,st);w.ghost(j);st.k=kRTL(400,KB,x.b,w.size,col,w.W,0,1,0,true);w.dots(0)[1](j);}],[1400,j=>{lab(400,KB+3*KD+34,x.dots,PINK,26,j);}]]},
    kPause(pm[0],'✍️ اكتب '+x.name+' على دفترك')]));
   return;}
  /* الأشكال */
  const fm=nj?[[x.forms[0],mk_?x.name:'منفردة']].concat(x.forms[3]?[[x.forms[3],'آخر الكلمة']]:[]):[[x.forms[0],'منفردة'],[x.forms[1],'أول الكلمة'],[x.forms[2],'وسط الكلمة'],[x.forms[3],'آخر الكلمة']];
  const dsay=x.dots==='بلا نقط'?'':` ونقطه: ${x.dots}.`;
  if(!mk_)S.push(SC([{t:lv===1?`هذا حرف ${x.name}. ${nj?'له شكلان فقط، لأنه لا يتصل بما بعده.':'له أربعة أشكال.'}${dsay}`:`حرف ${x.name}.${dsay}`,minMs:lv===1?6500:4500,ops:[H,[200,j=>chips(fm.map(f=>({g:f[0],n:f[1],sz:fm.length>2?95:120,ns:22})),270,j)]]}]));
  /* الكتابة */
  const st={},w=wr(x.b,x.forms[0],x.bw,170,2.6,0,st);
  const sgs=[{t:(mk_?x.name+': ':'')+x.how,minMs:7500,ops:[[0,j=>{CLR();ttl(D.t,j,col);}],[100,j=>{kSheet(j,li===0&&lv===1);w.ghost(j);}],w.stage(0,1,2.6,500),w.dots(3600)]}];
  if(x.dots!=='بلا نقط')sgs.push({t:lv===1?`والنقط نضعها بعد أن ننتهي من الحرف: ${x.dots}.`:'',minMs:lv===1?4500:300,ops:[]});
  sgs.push(kPause(pm[0],mk_?'✍️ اكتب الحرف ثم ضع '+x.name+' فوقه أو تحته':'✍️ اكتب '+x.name+' على دفترك'));
  S.push(SC(sgs));
  if(x.join&&!nj)S.push(SC([{t:x.join,minMs:6500,ops:[H,[200,j=>{kSheet(j,0);chips([{g:x.forms[1],n:'أول الكلمة',sz:130},{g:x.forms[2],n:'وسط الكلمة',sz:130}],270,j);}]]}]));
 });
 /* الكلمات */
 const U=D.u||'كلمة';D.Wd.forEach((wd,wi)=>{const st={},w=wr(wd.b,wd.w,wd.W,170,2.4,0,st),nr=wd.f.length,dt=wd.b!==wd.w;
  const sg=[{t:lv===1?`هيّا نكتب ${U}: ${wd.w}.`:`${U}: ${wd.w}.`,minMs:lv===1?5000:3500,ops:[H,[200,j=>{kSheet(j,wi===0&&lv===1);w.ghost(j);st.k=kRTL(400,KB,wd.b,w.size,col,w.W,0,0,0,true);}]]}];
  if(lv<3){let prev=0;wd.f.forEach((f,ri)=>{sg.push({t:ri===0?(lv===1?'نبدأ من اليمين، ونكتب الجزء المتصل دون أن نرفع القلم.':'نكتب الجزء المتصل الأول.'):(lv===1?'ثم نرفع القلم، ونكتب الجزء التالي.':'ثم الجزء التالي.'),minMs:5200,ops:[w.stage(prev,f,2.2,200)]});prev=f;});
   if(dt)sg.push({t:lv===1?'ثم نضع النقط بعد أن تنتهي الكلمة.':'ثم النقط.',minMs:4200,ops:[w.dots(300)]});}
  else{let prev=0;const ops=[];wd.f.forEach((f,ri)=>{ops.push(w.stage(prev,f,1.6,400+ri*1900));prev=f;});if(dt)ops.push(w.dots(400+nr*1900+200));sg.push({t:'نكتب الكلمة من اليمين إلى اليسار، ثم نضع النقط.',minMs:2400+nr*1900,ops});}
  sg.push(kPause(pm[1],lv===3?'✍️ اكتب '+U+' «'+wd.w+'»':lv===2?'✍️ اكتب '+U+' «'+wd.w+'» مرّتين':'✍️ اكتب '+U+' «'+wd.w+'» ثلاث مرّات'));
  S.push(SC(sg));});
 const nm=D.L.map(x=>x.name).join(' و');
 S.push(SC([{t:D.L.length?(lv===1?`أحسنت! تعلّمنا اليوم كتابة: ${nm}. وتذكّر أن النقط تأتي بعد أن تنتهي الكلمة.`:`أحسنت! تعلّمنا اليوم: ${nm}.`):(D.end||'أحسنت! جملة جميلة: حروف متناسقة، ونقط وحركات في مكانها، ومسافات منتظمة بين الكلمات.'),minMs:6000,ops:[H,[200,j=>{if(D.L.length)chips(D.L.map(x=>({g:x.forms[0],n:x.name})),270,j);else{lab(400,250,'✔ حروف متناسقة',YEL,38,j);lab(400,320,'✔ نقط وحركات في مكانها',GRN,38,j);lab(400,390,'✔ مسافات منتظمة',SKY,38,j);}}]]}]));
 return S;}
if(window.KHL){Object.keys(KHL).forEach(k=>{KS[k]=()=>kGen(k);KHD[k]={t:KHL[k].t};});}
