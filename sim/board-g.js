/* قوالب الهندسة: زوايا، مستقيمات، مثلثات، رباعيات، تماثل، دائرة، مجسمات، تحويلات، نظريات الدائرة */
const DG=Math.PI/180;
function PP(cx,cy,r,deg){return[cx+r*Math.cos(deg*DG),cy-r*Math.sin(deg*DG)];}
function arcP(cx,cy,r,a1,a2,col,j,w){const [x1,y1]=PP(cx,cy,r,a1),[x2,y2]=PP(cx,cy,r,a2);if(a2-a1>=360)return mk('circle',{cx,cy,r,fill:'none',stroke:col||PINK,'stroke-width':w||5},j);return mk('path',{d:`M${x1} ${y1} A${r} ${r} 0 ${(a2-a1)>180?1:0} 0 ${x2} ${y2}`,fill:'none',stroke:col||PINK,'stroke-width':w||5},j);}
function angLab(cx,cy,r,a1,a2,txt,col,j,sz){const [x,y]=PP(cx,cy,r,(a1+a2)/2);return T(x,y+8,txt,{size:sz||26,fill:col||PINK,bold:1},j);}
function rayG(cx,cy,len,deg,col,j,w){const [x,y]=PP(cx,cy,len,deg);return L(cx,cy,x,y,{stroke:col||CH,w:w||6},j);}
function rightMark(cx,cy,a,s,j,col){const [x1,y1]=PP(cx,cy,s,a),[x2,y2]=PP(cx,cy,s,a+90),[x3,y3]=PP(cx,cy,s*1.414,a+45);return mk('path',{d:`M${x1} ${y1} L${x3} ${y3} L${x2} ${y2}`,fill:'none',stroke:col||PINK,'stroke-width':4},j);}
function dash(e){e.setAttribute('stroke-dasharray','10 8');return e;}
function polyP(pts,c,j,fill,w){return mk('polygon',{points:pts.map(q=>q.join(',')).join(' '),fill:fill||'#ffd16622',stroke:c||YEL,'stroke-width':w||5,'stroke-linejoin':'round'},j);}
function tick(x1,y1,x2,y2,j,n){const mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,ux=dx/l,uy=dy/l;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*9;L(mx+ux*o+nx*9,my+uy*o+ny*9,mx+ux*o-nx*9,my+uy*o-ny*9,{stroke:PINK,w:4},j);}}
/* ---- الزوايا: أنواع، قياس، رسم، دوران ---- */
TPL.vangt=def_angt();function def_angt(){
 const TY=[['حادة',50,'أصغر من 90°'],['قائمة',90,'تساوي 90°'],['منفرجة',130,'أكبر من 90° وأصغر من 180°'],['مستقيمة',180,'تساوي 180°'],['منعكسة',240,'أكبر من 180° وأصغر من 360°']];
 const prot=(cx,cy,j)=>{mk('path',{d:`M${cx-260} ${cy} A260 260 0 0 1 ${cx+260} ${cy} Z`,fill:'#ffffff14',stroke:'#cfe',  'stroke-width':3},j);for(let d=0;d<=180;d+=10){const [x1,y1]=PP(cx,cy,260,d),[x2,y2]=PP(cx,cy,d%30===0?232:244,d);L(x1,y1,x2,y2,{stroke:'#cfe',w:d%30===0?4:2},j);if(d%30===0){const [tx,ty]=PP(cx,cy,205,d);T(tx,ty+8,String(d),{size:22,fill:'#cfe'},j);}}mk('circle',{cx,cy,r:6,fill:YEL},j);};
 return{def:'types,50',fields:['types|measure|draw|turn','الدرجات'],w:90,title:p=>({types:'أنواع الزوايا',measure:`قياس زاوية ${p[1]}°`,draw:`رسم زاوية ${p[1]}°`,turn:`الدورانات: ${p[1]}°`})[p[0]]||'',
 check:v=>!(['types','measure','draw','turn'].includes(v[0])&&+v[1]>=0&&+v[1]<=360)?'اكتب النوع (types أو measure أو draw أو turn) ثم الدرجات':'',
 build:p=>{const k=p[0],d=+p[1],sc=[];VH=540;const cx=400,cy=380;
  if(k==='types'){TY.forEach(([nm,a,r],i)=>sc.push(SC([{t:i===0?`الزاوية تتكوّن من شعاعين يلتقيان في نقطة. هذه زاوية ${nm}، وهي ${r}.`:`وهذه زاوية ${nm}، وهي ${r}.`,ops:[[0,j=>{CLR();const ox=a>180?400:300,oy=a>=180?330:400;rayG(ox,oy,230,0,CH,j);rayG(ox,oy,230,a,YEL,j);arcP(ox,oy,70,0,a,PINK,j);if(a===90)rightMark(ox,oy,0,30,j);else angLab(ox,oy,a>180?110:105,0,a,a+'°',PINK,j,30);T(400,60,'زاوية '+nm,{size:56,fill:GRN,bold:1},j);T(400,125,r,{size:32,fill:CH},j);}]]}])));}
  else if(k==='measure'||k==='draw'){const a=Math.min(180,d);const meas=k==='measure';
   sc.push(SC([{t:meas?`لنقيس هذه الزاوية بالمنقلة.`:`لنرسم زاوية قياسها ${a} درجة بالمنقلة. نبدأ بشعاع أفقي.`,ops:[[0,j=>{CLR();rayG(cx,cy,300,0,CH,j);if(meas)rayG(cx,cy,300,a,YEL,j);mk('circle',{cx,cy,r:6,fill:YEL},j);T(400,80,meas?'قياس زاوية':`رسم زاوية ${a}°`,{size:48,fill:YEL,bold:1},j);}]]}]));
   sc.push(SC([{t:`نضع مركز المنقلة على رأس الزاوية، ونجعل خط الصفر على الشعاع الأفقي.`,ops:[[0,j=>{CLR();prot(cx,cy,j);rayG(cx,cy,300,0,CH,j);if(meas)rayG(cx,cy,300,a,YEL,j);}]]}]));
   sc.push(SC([{t:meas?`نقرأ العدد الذي يمرّ عنده الشعاع الثاني على المقياس الذي يبدأ بالصفر: إنه ${a}.`:`نبحث عن العلامة ${a} على المقياس الذي يبدأ من الصفر، ونضع عندها نقطة.`,ops:[[0,j=>{const [x,y]=PP(cx,cy,260,a);dotG(x,y,PINK,j,'',9);T(x+(a>90?-34:34),y-8,String(a),{size:30,fill:PINK,bold:1},j);}]]}]));
   sc.push(SC([{t:meas?`إذن قياس الزاوية ${a} درجة.`:`نصل الرأس بالنقطة، فنحصل على زاوية قياسها ${a} درجة.`,ops:[[0,j=>{CLR();rayG(cx,cy,300,0,CH,j);rayG(cx,cy,300,a,YEL,j);arcP(cx,cy,90,0,a,PINK,j);T(400,90,a+'°',{size:80,fill:GRN,bold:1},j);}]]}]));}
  else{const st=[90,180,270,360].filter(x=>x<=Math.max(90,d));if(!st.includes(d)&&d>0)st.push(d);st.sort((a,b)=>a-b);
   sc.push(SC([{t:`الدوران الكامل حول نقطة هو 360 درجة، وربع الدورة 90 درجة. المؤشر يبدأ متجهاً إلى الأعلى.`,ops:[[0,j=>{CLR();mk('circle',{cx:400,cy:290,r:8,fill:YEL},j);rayG(400,290,170,90,CH,j,8);T(400,70,'نبدأ من هنا',{size:36,fill:YEL,bold:1},j);}]]}]));
   st.forEach(x=>sc.push(SC([{t:`${x===90?'ربع دورة':x===180?'نصف دورة':x===270?'ثلاثة أرباع الدورة':x===360?'دورة كاملة':'دوران'} باتجاه عقارب الساعة يساوي ${x} درجة.`,ops:[[0,j=>{CLR();mk('circle',{cx:400,cy:290,r:8,fill:YEL},j);rayG(400,290,170,90,'#fff5',j,6);arcP(400,290,110,90-x,90,PINK,j,7);rayG(400,290,170,90-x,GRN,j,8);T(400,70,x+'°',{size:70,fill:GRN,bold:1},j);if(x===90)rightMark(400,290,0,30,j);}]]}])));}
  return sc;}};}
/* ---- المستقيمات: متعامدة، متوازية، أساسيات، قاطع ---- */
TPL.vlines=def_lines();function def_lines(){return{def:'perp',fields:['basic|perp|par|trans','الزاوية (للقاطع)'],w:90,title:p=>({basic:'النقطة والمستقيم والمستوى',perp:'المستقيمات المتعامدة',par:'المستقيمات المتوازية',trans:`المستقيمان المتوازيان والقاطع (${p[1]||60}°)`})[p[0]]||'',
 check:v=>!(['basic','perp','par','trans'].includes(v[0])&&(v[0]!=='trans'||(+v[1]>=30&&+v[1]<=150&&+v[1]!==90)))?'اكتب النوع (basic أو perp أو par أو trans) وللقاطع زاوية بين 30 و150 (ليست 90)':'',
 build:p=>{const k=p[0],sc=[];VH=540;
  if(k==='basic'){
   sc.push(SC([{t:`النقطة تحدد مكاناً، وليس لها طول. نسمّيها بحرف مثل أ.`,ops:[[0,j=>{dotG(400,250,YEL,j,'',10);T(400,215,'أ',{size:40,fill:YEL,bold:1},j);}]]},{t:`المستقيم خط مستقيم يمتد دون نهاية في الاتجاهين، فنرسم عليه سهمين.`,ops:[[0,j=>{CLR();L(110,250,690,250,{stroke:CH,w:6},j);mk('polygon',{points:'110,250 140,238 140,262',fill:CH},j);mk('polygon',{points:'690,250 660,238 660,262',fill:CH},j);T(400,300,'مستقيم',{size:44,fill:GRN,bold:1},j);}]]},
    {t:`الشعاع له بداية ويمتد في اتجاه واحد دون نهاية.`,ops:[[0,j=>{CLR();dotG(200,250,YEL,j,'',8);L(200,250,690,250,{stroke:CH,w:6},j);mk('polygon',{points:'690,250 660,238 660,262',fill:CH},j);T(400,300,'شعاع',{size:44,fill:GRN,bold:1},j);}]]},
    {t:`وقطعة المستقيم لها بداية ونهاية، ولها طول يمكن قياسه.`,ops:[[0,j=>{CLR();dotG(200,250,YEL,j,'',8);dotG(600,250,YEL,j,'',8);L(200,250,600,250,{stroke:CH,w:6},j);T(400,300,'قطعة مستقيمة',{size:44,fill:GRN,bold:1},j);}]]},
    {t:`والمستوى سطح مستوٍ يمتد في كل اتجاه، مثل سطح الطاولة.`,ops:[[0,j=>{CLR();polyP([[200,330],[600,330],[680,170],[280,170]],BLU,j,'#74b9ff33');T(440,260,'مستوى',{size:44,fill:GRN,bold:1},j);}]]}]));}
  else if(k==='perp'){
   sc.push(SC([{t:`المستقيمان المتعامدان يتقاطعان وتكوّن بينهما أربع زوايا قائمة.`,ops:[[0,j=>{L(150,270,650,270,{stroke:YEL,w:7},j);L(400,60,400,480,{stroke:GRN,w:7},j);[0,90,180,270].forEach(a=>rightMark(400,270,a,32,j));}]]},
    {t:`كل زاوية منها 90 درجة. نكتبها: المستقيم الأول عمودي على الثاني.`,ops:[[0,j=>{[0,90,180,270].forEach(a=>{const [x,y]=PP(400,270,70,a+45);T(x,y+8,'90°',{size:26,fill:PINK,bold:1},j);});}]]}]));}
  else if(k==='par'){
   sc.push(SC([{t:`المستقيمان المتوازيان يبقيان على المسافة نفسها دائماً، ولا يلتقيان مهما امتدا.`,ops:[[0,j=>{L(100,170,700,170,{stroke:YEL,w:7},j);L(100,350,700,350,{stroke:GRN,w:7},j);[[460],[560]].forEach(([x])=>{mk('polygon',{points:`${x},170 ${x-18},158 ${x-18},182`,fill:YEL},j);mk('polygon',{points:`${x},350 ${x-18},338 ${x-18},362`,fill:GRN},j);});}]]},
    {t:`المسافة العمودية بينهما متساوية في كل مكان.`,ops:[[0,j=>{[220,400,580].forEach(x=>{L(x,170,x,350,{stroke:PINK,w:4},j).setAttribute('stroke-dasharray','8 6');rightMark(x,350,0,14,j);});T(400,270,'مسافة متساوية',{size:34,fill:PINK,bold:1},j);}]]}]));}
  else{const th=+p[1]||60,x=th,c=Math.cos(th*DG)/Math.sin(th*DG),y1=190,y2=350,I1=[400+80*c,y1],I2=[400-80*c,y2];
   const lab=(I,a1,a2,txt,col,j)=>angLab(I[0],I[1],56,a1,a2,txt,col,j,24);
   const seg=(I)=>[[0,th],[th,180],[180,180+th],[180+th,360]];
   sc.push(SC([{t:`عندنا مستقيمان متوازيان يقطعهما مستقيم ثالث يسمى القاطع. زاوية منهما ${x} درجة.`,ops:[[0,j=>{CLR();L(100,y1,700,y1,{stroke:YEL,w:6},j);L(100,y2,700,y2,{stroke:YEL,w:6},j);const [ax,ay]=PP(I1[0],I1[1],-200,th),[bx,by]=PP(I1[0],I1[1],200,th);L(ax,ay,bx,by,{stroke:GRN,w:6},j);arcP(I1[0],I1[1],40,0,th,PINK,j);lab(I1,0,th,x+'°',PINK,j);}]]}]));
   sc.push(SC([{t:`الزاويتان المتناظرتان متساويتان: فالزاوية المقابلة عند المستقيم الآخر ${x} درجة أيضاً.`,ops:[[0,j=>{arcP(I2[0],I2[1],40,0,th,GRN,j);lab(I2,0,th,x+'°',GRN,j);}]],n:1}]));
   sc.push(SC([{t:`والزاويتان المتبادلتان داخلياً متساويتان: ${x} درجة.`,ops:[[0,j=>{arcP(I1[0],I1[1],40,180,180+th,YEL,j);lab(I1,180,180+th,x+'°',YEL,j);}]]}]));
   sc.push(SC([{t:`والزاويتان المتحالفتان مجموعهما 180 درجة، فالزاوية الأخرى ${180-x} درجة.`,ops:[[0,j=>{arcP(I1[0],I1[1],40,180+th,360,PINK,j);lab(I1,180+th,360,(180-x)+'°',PINK,j);T(400,480,`${x}° + ${180-x}° = 180°`,{size:44,fill:GRN,bold:1},j);}]]}]));}
  return sc;}};}
/* ---- المثلثات: أنواعها ---- */
function triPts(a,b,c,sc,ox,oy){const x=(b*b+c*c-a*a)/(2*c),h=Math.sqrt(Math.max(0,b*b-x*x));return[[ox,oy],[ox+c*sc,oy],[ox+x*sc,oy-h*sc]];}
function angOf(a,b,c){return Math.acos((b*b+c*c-a*a)/(2*b*c))/DG;}
TPL.vtri=def_tri();function def_tri(){const SIDES=[['متساوي الأضلاع',5,5,5,'أضلاعه الثلاثة متساوية، وزواياه الثلاث متساوية'],['متساوي الساقين',5,5,8,'فيه ضلعان متساويان، والزاويتان المقابلتان لهما متساويتان'],['مختلف الأضلاع',4,5,6,'أضلاعه الثلاثة مختلفة، وزواياه الثلاث مختلفة']];
 const ANG=[['حاد الزوايا',5,5,6,'زواياه الثلاث أصغر من 90°'],['قائم الزاوية',3,4,5,'فيه زاوية واحدة قائمة 90°'],['منفرج الزاوية',3,3,5,'فيه زاوية واحدة أكبر من 90°']];
 return{def:'sides',fields:['sides|angles'],w:80,title:p=>p[0]==='angles'?'أنواع المثلثات حسب الزوايا':'أنواع المثلثات حسب الأضلاع',check:v=>!['sides','angles'].includes(v[0])?'اكتب sides أو angles':'',
 build:p=>{const L0=p[0]==='angles'?ANG:SIDES,sc=[];VH=540;
  L0.forEach(([nm,a,b,c,ds],i)=>{const s=62,pts=triPts(a,b,c,s,400-c*s/2,380);
   sc.push(SC([{t:`المثلث ${nm}. ${ds}.`,ops:[[0,j=>{CLR();T(400,70,nm,{size:56,fill:GRN,bold:1},j);polyP(pts,YEL,j);
    const sd=[[pts[0],pts[1],c],[pts[1],pts[2],a],[pts[2],pts[0],b]];sd.forEach(([P1,P2,l])=>{const mx=(P1[0]+P2[0])/2,my=(P1[1]+P2[1])/2,dx=P2[0]-P1[0],dy=P2[1]-P1[1],n=Math.hypot(dx,dy);T(mx+(-dy/n)*(P1===pts[0]?-26:26),my+(dx/n)*(P1===pts[0]?-26:26)+8,String(l),{size:26,fill:PINK,bold:1},j);});
    if(p[0]!=='angles'){const eq=(l1,l2)=>l1===l2;if(a===b&&b===c){tick(pts[0][0],pts[0][1],pts[1][0],pts[1][1],j,1);tick(pts[1][0],pts[1][1],pts[2][0],pts[2][1],j,1);tick(pts[2][0],pts[2][1],pts[0][0],pts[0][1],j,1);}else if(a===b){tick(pts[1][0],pts[1][1],pts[2][0],pts[2][1],j,1);tick(pts[2][0],pts[2][1],pts[0][0],pts[0][1],j,1);}}
    else{const A=[angOf(a,b,c),angOf(b,a,c),angOf(c,a,b)];[[0,pts[0]],[1,pts[1]],[2,pts[2]]].forEach(([q,P1])=>{const col=A[q]>90.5?PINK:A[q]>89.5?GRN:CH;T(P1[0]+(q===0?36:q===1?-36:0),P1[1]+(q===2?-26:-14),Math.round(A[q])+'°',{size:24,fill:col,bold:1},j);});if(Math.abs(A[0]-90)<0.5)rightMark(pts[0][0],pts[0][1],0,22,j);else if(Math.abs(A[1]-90)<0.5)rightMark(pts[1][0],pts[1][1],90,22,j);else if(Math.abs(A[2]-90)<0.5){}}
    T(400,470,ds,{size:26,fill:CH},j);}]]}]));});
  return sc;}};}
/* ---- الأشكال الرباعية ---- */
TPL.vquad=def_quad();function def_quad(){const Q={sq:['المربع',[[300,350],[500,350],[500,150],[300,150]],['أضلاعه الأربعة متساوية','زواياه الأربع قائمة','قطراه متساويان ومتعامدان وينصّف كل منهما الآخر']],
 rect:['المستطيل',[[240,350],[560,350],[560,170],[240,170]],['كل ضلعين متقابلين متساويان ومتوازيان','زواياه الأربع قائمة','قطراه متساويان وينصّف كل منهما الآخر']],
 para:['متوازي الأضلاع',[[230,350],[500,350],[590,170],[320,170]],['كل ضلعين متقابلين متساويان ومتوازيان','كل زاويتين متقابلتين متساويتان','قطراه ينصّف كل منهما الآخر']],
 rhom:['المعين',[[400,360],[540,260],[400,160],[260,260]],['أضلاعه الأربعة متساوية','كل زاويتين متقابلتين متساويتان','قطراه متعامدان وينصّف كل منهما الآخر']],
 trap:['شبه المنحرف',[[220,350],[580,350],[500,170],[300,170]],['فيه ضلعان متوازيان فقط','مجموع زواياه 360°','قطراه غير متساويين عادةً']],
 kite:['الطائرة الورقية',[[400,370],[520,250],[400,140],[280,250]].map((q,i)=>i===0?[400,380]:i===2?[400,130]:q),['فيها زوجان من الأضلاع المتجاورة المتساوية','قطراها متعامدان','أحد قطريها ينصّف الآخر']]};
 return{def:'rect',fields:['sq|rect|para|rhom|trap|kite'],w:100,title:p=>(Q[p[0]]||['الرباعيات'])[0],check:v=>!Q[v[0]]?'اكتب sq أو rect أو para أو rhom أو trap أو kite':'',
 build:p=>{const [nm,pts,pr]=Q[p[0]],sc=[];VH=540;const k=p[0];
  const draw=j=>{polyP(pts,YEL,j);};
  sc.push(SC([{t:`هذا ${nm}، شكل رباعي له أربعة أضلاع وأربع زوايا.`,ops:[[0,j=>{CLR();T(400,70,nm,{size:56,fill:GRN,bold:1},j);draw(j);}]]},
   {t:`الأضلاع: ${pr[0]}.`,ops:[[0,j=>{T(400,450,pr[0],{size:28,fill:CH},j);const n=pts.length;for(let i=0;i<n;i++){const P1=pts[i],P2=pts[(i+1)%n];if(k==='sq'||k==='rhom')tick(P1[0],P1[1],P2[0],P2[1],j,1);else if(k==='rect'||k==='para'){tick(P1[0],P1[1],P2[0],P2[1],j,i%2?2:1);}else if(k==='kite'&&(i===0||i===1))tick(P1[0],P1[1],P2[0],P2[1],j,1);else if(k==='kite')tick(P1[0],P1[1],P2[0],P2[1],j,2);}}]]},
   {t:`الزوايا: ${pr[1]}.`,ops:[[0,j=>{CLR();T(400,70,nm,{size:56,fill:GRN,bold:1},j);draw(j);T(400,450,pr[1],{size:28,fill:CH},j);if(k==='sq'||k==='rect'){pts.forEach((P1,i)=>{const Pn=pts[(i+1)%4],Pp=pts[(i+3)%4];const a1=Math.atan2(-(Pn[1]-P1[1]),Pn[0]-P1[0])/DG;rightMark(P1[0],P1[1],Math.round(((a1%360)+360)%360/90)*90 - (Math.abs(((a1%360)+360)%360-270)<1?0:0)+ ( (i===0)?0:(i===1)?90:(i===2)?180:270)-((i===0)?0:(i===1)?90:(i===2)?180:270),22,j);});}}]]},
   {t:`القطران: ${pr[2]}.`,ops:[[0,j=>{CLR();T(400,70,nm,{size:56,fill:GRN,bold:1},j);draw(j);dash(L(pts[0][0],pts[0][1],pts[2][0],pts[2][1],{stroke:PINK,w:4},j));dash(L(pts[1][0],pts[1][1],pts[3][0],pts[3][1],{stroke:PINK,w:4},j));T(400,450,pr[2],{size:28,fill:CH},j);}]]}]));
  return sc;}};}
/* ---- التماثل ---- */
TPL.vsym=def_sym();function def_sym(){const reg=(n,r,st)=>Array.from({length:n},(_,i)=>PP(400,260,r,st+i*360/n));
 const SH={tri:['المثلث المتساوي الأضلاع',reg(3,150,90),[90,30,150],3],sq:['المربع',[[300,360],[500,360],[500,160],[300,160]],[90,0,45,135],4],rect:['المستطيل',[[250,350],[550,350],[550,170],[250,170]],[90,0],2],pent:['الخماسي المنتظم',reg(5,150,90),[90,18,162,54,126],5],isos:['المثلث المتساوي الساقين',[[300,360],[500,360],[400,150]],[90],1],para:['متوازي الأضلاع',[[250,350],[500,350],[570,170],[320,170]],[],2]};
 return{def:'line,sq',fields:['line|rot','tri|sq|rect|pent|isos|para'],w:90,title:p=>`${p[0]==='rot'?'التماثل الدوراني':'التماثل الخطي'}: ${(SH[p[1]]||[''])[0]}`,check:v=>!(['line','rot'].includes(v[0])&&SH[v[1]])?'اكتب line أو rot ثم tri أو sq أو rect أو pent أو isos أو para':'',
 build:p=>{const k=p[0],[nm,pts,axes,ord]=SH[p[1]],sc=[];VH=540;const cx=400,cy=p[1]==='sq'||p[1]==='rect'||p[1]==='para'?260:(p[1]==='isos'?290:260);
  if(k==='line'){
   sc.push(SC([{t:`هذا ${nm}. محور التماثل خط يقسم الشكل إلى نصفين، ينطبق أحدهما على الآخر عند الطي.`,ops:[[0,j=>{CLR();T(400,60,nm,{size:46,fill:GRN,bold:1},j);polyP(pts,YEL,j);}]]}]));
   axes.forEach((a,i)=>sc.push(SC([{t:`محور التماثل رقم ${i+1}.`,ops:[[0,j=>{const [x1,y1]=PP(cx,cy,215,a),[x2,y2]=PP(cx,cy,215,a+180);dash(L(x1,y1,x2,y2,{stroke:PINK,w:5},j));}]]}])));
   sc.push(SC([{t:axes.length?`عدد محاور التماثل ${axes.length}.`:`هذا الشكل ليس له أي محور تماثل.`,ops:[[0,j=>T(400,500,axes.length?`عدد المحاور = ${axes.length}`:'لا محاور تماثل',{size:48,fill:GRN,bold:1},j)]]}]));}
  else{
   sc.push(SC([{t:`هذا ${nm}. التماثل الدوراني أن ينطبق الشكل على نفسه عندما ندوّره حول مركزه أقل من دورة كاملة.`,ops:[[0,j=>{CLR();T(400,60,nm,{size:46,fill:GRN,bold:1},j);polyP(pts,YEL,j);mk('circle',{cx,cy,r:8,fill:PINK},j);}]]}]));
   const ang=360/ord;
   if(ord>1)for(let i=1;i<=ord;i++){sc.push(SC([{t:i<ord?`ندوّره ${ang} درجة، فينطبق على نفسه.`:`وبعد ${ord} دورات من ${ang} درجة يعود إلى وضعه الأول.`,ops:[[0,j=>{const g=mk('g',{transform:`rotate(${-ang*i} ${cx} ${cy})`},j);const pg=document.createElementNS(NS,'polygon');pg.setAttribute('points',pts.map(q=>q.join(',')).join(' '));pg.setAttribute('fill','none');pg.setAttribute('stroke',[PINK,GRN,BLU,ORG,CH][i%5]);pg.setAttribute('stroke-width',4);pg.setAttribute('stroke-dasharray','8 6');g.appendChild(pg);}]]}]));}
   sc.push(SC([{t:ord>1?`رتبة التماثل الدوراني ${ord}، وزاوية الدوران ${ang} درجة.`:`ليس له تماثل دوراني، فرتبته 1.`,ops:[[0,j=>T(400,500,ord>1?`الرتبة = ${ord}  ، زاوية = ${ang}°`:'الرتبة 1',{size:46,fill:GRN,bold:1},j)]]}]));}
  return sc;}};}
/* ---- الدائرة ---- */
TPL.vcirc=def_circ();function def_circ(){return{def:'parts,7,90',fields:['parts|arc|sector','نق','الزاوية'],w:80,title:p=>({parts:'أجزاء الدائرة',arc:`طول القوس: نق ${p[1]} وزاوية ${p[2]}°`,sector:`مساحة القطاع: نق ${p[1]} وزاوية ${p[2]}°`})[p[0]]||'',check:v=>!(['parts','arc','sector'].includes(v[0])&&allNum(v.slice(1,3))&&+v[2]>0&&+v[2]<360)?'اكتب النوع ثم نق والزاوية':'',
 build:p=>{const k=p[0],r=+p[1],th=+p[2],sc=[];VH=540;const cx=400,cy=260,R=150,pi=r%7===0?22/7:3.14,pS=r%7===0?'22/7':'3.14';
  if(k==='parts'){
   sc.push(SC([{t:`الدائرة مجموعة نقاط تبعد البعد نفسه عن نقطة ثابتة هي المركز.`,ops:[[0,j=>{CLR();mk('circle',{cx,cy,r:R,fill:'#74b9ff22',stroke:YEL,'stroke-width':6},j);dotG(cx,cy,PINK,j,'',8);T(cx+20,cy-14,'م',{size:30,fill:PINK,bold:1},j);}]]},
    {t:`نصف القطر قطعة تصل المركز بنقطة على الدائرة.`,ops:[[0,j=>{L(cx,cy,cx+R,cy,{stroke:GRN,w:6},j);T(cx+R/2,cy-14,'نق',{size:30,fill:GRN,bold:1},j);}]]},
    {t:`والقطر يمرّ بالمركز ويصل بين نقطتين على الدائرة، وطوله ضعف نصف القطر.`,ops:[[0,j=>{L(cx-R,cy+0.5,cx,cy+0.5,{stroke:ORG,w:6},j);T(cx-R/2,cy+36,'ق = 2 نق',{size:28,fill:ORG,bold:1},j);}]]},
    {t:`والوتر قطعة تصل بين نقطتين على الدائرة ولا يشترط أن تمرّ بالمركز.`,ops:[[0,j=>{const [x1,y1]=PP(cx,cy,R,110),[x2,y2]=PP(cx,cy,R,30);L(x1,y1,x2,y2,{stroke:PINK,w:6},j);T((x1+x2)/2,(y1+y2)/2-14,'وتر',{size:28,fill:PINK,bold:1},j);}]]},
    {t:`والقوس جزء من محيط الدائرة، والمحيط هو طول الدائرة كلها.`,ops:[[0,j=>{arcP(cx,cy,R,200,300,BLU,j,10);T(cx-30,cy+R+50,'قوس',{size:30,fill:BLU,bold:1},j);}]]}]));}
  else if(k==='arc'){const l=rnd(th/360*2*pi*r,3);
   sc.push(SC([{t:`القوس جزء من محيط الدائرة. الزاوية المركزية ${th} درجة من 360 درجة.`,ops:[[0,j=>{CLR();mk('circle',{cx,cy,r:R,fill:'none',stroke:'#fff5','stroke-width':4},j);arcP(cx,cy,R,0,th,PINK,j,10);rayG(cx,cy,R,0,CH,j,5);rayG(cx,cy,R,th,CH,j,5);angLab(cx,cy,48,0,th,th+'°',YEL,j,26);}]]}]));
   sc.push(SC([{t:`طول القوس يساوي نسبة الزاوية إلى 360 في محيط الدائرة.`,ops:[[0,j=>T(400,440,`ل = (${th}/360) × 2 × ${pS} × ${r}`,{size:34,fill:YEL,bold:1},j)]]},{t:`فطول القوس ${l} وحدة.`,ops:[[0,j=>T(400,490,`ل = ${l}`,{size:48,fill:GRN,bold:1},j)]]}]));}
  else{const a=rnd(th/360*pi*r*r,3);
   sc.push(SC([{t:`القطاع الدائري جزء من الدائرة محصور بين نصفي قطر وقوس. زاويته ${th} درجة.`,ops:[[0,j=>{CLR();mk('circle',{cx,cy,r:R,fill:'none',stroke:'#fff5','stroke-width':4},j);const [x2,y2]=PP(cx,cy,R,th);mk('path',{d:`M${cx} ${cy} L${cx+R} ${cy} A${R} ${R} 0 ${th>180?1:0} 0 ${x2} ${y2} Z`,fill:'#ff8fa355',stroke:PINK,'stroke-width':5},j);angLab(cx,cy,48,0,th,th+'°',YEL,j,26);}]]}]));
   sc.push(SC([{t:`مساحة القطاع تساوي نسبة الزاوية إلى 360 في مساحة الدائرة كلها.`,ops:[[0,j=>T(400,440,`م = (${th}/360) × ${pS} × ${r}²`,{size:34,fill:YEL,bold:1},j)]]},{t:`فمساحة القطاع ${a} وحدة مربعة.`,ops:[[0,j=>T(400,490,`م = ${a}`,{size:48,fill:GRN,bold:1},j)]]}]));}
  return sc;}};}
/* ---- المجسمات وشبكاتها ---- */
TPL.vsolid=def_solid();function def_solid(){
 const cube=(x,y,w,h,d,j)=>{const g=mk('g',{},j);const add=(t,at)=>{const e=document.createElementNS(NS,t);for(const q in at)e.setAttribute(q,at[q]);g.appendChild(e);return e;};
  add('polygon',{points:`${x},${y} ${x+w},${y} ${x+w},${y+h} ${x},${y+h}`,fill:'#74b9ff33',stroke:YEL,'stroke-width':5});add('polygon',{points:`${x},${y} ${x+d},${y-d} ${x+w+d},${y-d} ${x+w},${y}`,fill:'#7bed9f33',stroke:YEL,'stroke-width':5});add('polygon',{points:`${x+w},${y} ${x+w+d},${y-d} ${x+w+d},${y+h-d} ${x+w},${y+h}`,fill:'#ffa94d33',stroke:YEL,'stroke-width':5});return g;};
 const info={cube:['المكعب',6,12,8,'كل أوجهه مربعات متطابقة'],cuboid:['متوازي المستطيلات',6,12,8,'أوجهه مستطيلات، كل وجهين متقابلين متطابقان'],pyr:['الهرم الرباعي',5,8,5,'قاعدته مربعة وأوجهه الجانبية مثلثات'],prism:['المنشور الثلاثي',5,9,6,'قاعدتاه مثلثان متطابقان وأوجهه الجانبية مستطيلات'],cyl:['الأسطوانة',0,0,0,'لها قاعدتان دائريتان وسطح جانبي منحنٍ'],cone:['المخروط',0,0,0,'له قاعدة دائرية واحدة ورأس وسطح جانبي منحنٍ'],sph:['الكرة',0,0,0,'سطحها كله منحنٍ، وليس لها أوجه مستوية']};
 const drawS=(k,j)=>{if(k==='cube')cube(280,200,170,170,80,j);else if(k==='cuboid')cube(240,210,240,130,100,j);
  else if(k==='pyr'){polyP([[260,360],[520,360],[600,290],[340,290]],YEL,j,'#74b9ff33');L(260,360,420,130,{stroke:YEL,w:5},j);L(520,360,420,130,{stroke:YEL,w:5},j);L(600,290,420,130,{stroke:YEL,w:5},j);dash(L(340,290,420,130,{stroke:YEL,w:3},j));}
  else if(k==='prism'){polyP([[260,360],[460,360],[360,200]],YEL,j,'#74b9ff33');polyP([[380,320],[580,320],[480,160]],YEL,j,'#7bed9f22');L(260,360,380,320,{stroke:YEL,w:4},j);L(460,360,580,320,{stroke:YEL,w:4},j);L(360,200,480,160,{stroke:YEL,w:4},j);}
  else if(k==='cyl'){mk('rect',{x:300,y:170,width:200,height:200,fill:'#74b9ff33',stroke:'none'},j);L(300,170,300,370,{stroke:YEL,w:5},j);L(500,170,500,370,{stroke:YEL,w:5},j);mk('ellipse',{cx:400,cy:170,rx:100,ry:34,fill:'#7bed9f44',stroke:YEL,'stroke-width':5},j);mk('path',{d:'M300 370 A100 34 0 0 0 500 370',fill:'none',stroke:YEL,'stroke-width':5},j);}
  else if(k==='cone'){polyP([[270,360],[530,360],[400,130]],YEL,j,'#74b9ff33');mk('ellipse',{cx:400,cy:360,rx:130,ry:36,fill:'#7bed9f44',stroke:YEL,'stroke-width':5},j);}
  else{mk('circle',{cx:400,cy:250,r:140,fill:'#74b9ff33',stroke:YEL,'stroke-width':5},j);mk('ellipse',{cx:400,cy:250,rx:140,ry:40,fill:'none',stroke:YEL,'stroke-width':3,'stroke-dasharray':'8 6'},j);}};
 return{def:'cube',fields:['cube|cuboid|pyr|prism|cyl|cone|sph|net'],w:100,title:p=>p[0]==='net'?'شبكة المكعب':(info[p[0]]||[''])[0],check:v=>!(info[v[0]]||v[0]==='net')?'اكتب cube أو cuboid أو pyr أو prism أو cyl أو cone أو sph أو net':'',
 build:p=>{const k=p[0],sc=[];VH=540;
  if(k==='net'){const s=90,gx=400-s*1.5,gy=100,cells=[[1,0],[0,1],[1,1],[2,1],[1,2],[1,3]];
   sc.push(SC([{t:`الشبكة هي المجسم مفتوحاً ومسطحاً. شبكة المكعب ستة مربعات متطابقة.`,ops:[[0,j=>{CLR();T(400,60,'شبكة المكعب',{size:46,fill:GRN,bold:1},j);cells.forEach(([c,r],i)=>{mk('rect',{x:gx+c*s,y:gy+r*s,width:s,height:s,fill:['#74b9ff55','#7bed9f55','#ffa94d55','#ff8fa355','#ffd16655','#cfe5'][i],stroke:YEL,'stroke-width':4},j);T(gx+c*s+s/2,gy+r*s+s/2+10,String(i+1),{size:34,fill:CH,bold:1},j);});}]]},
    {t:`إذا طوينا المربعات على حروف المكعب ننتج مكعباً له 6 أوجه.`,ops:[[0,j=>T(400,500,'6 مربعات = 6 أوجه',{size:44,fill:GRN,bold:1},j)]]}]));return sc;}
  const [nm,F,E,V,ds]=info[k];
  sc.push(SC([{t:`هذا ${nm}. ${ds}.`,ops:[[0,j=>{CLR();T(400,60,nm,{size:50,fill:GRN,bold:1},j);drawS(k,j);}]]}]));
  if(F)sc.push(SC([{t:`عدد أوجهه ${F}، وعدد حروفه ${E}، وعدد رؤوسه ${V}.`,ops:[[0,j=>{T(660,200,`أوجه: ${F}`,{size:32,fill:BLU,bold:1},j);T(660,250,`حروف: ${E}`,{size:32,fill:ORG,bold:1},j);T(660,300,`رؤوس: ${V}`,{size:32,fill:PINK,bold:1},j);}]]},{t:`وإذا جمعنا الأوجه والرؤوس وطرحنا الحروف نحصل على اثنين.`,ops:[[0,j=>T(400,480,`${F} + ${V} ${MN} ${E} = 2`,{size:42,fill:GRN,bold:1},j)]]}]));
  return sc;}};}
/* ---- التحويلات الهندسية ---- */
TPL.vtrans=def_trans();function def_trans(){const T0=[[1,1],[4,1],[1,3]],NM=['أ','ب','ج'];
 return{def:'trans,3,2',fields:['trans|refl|rot|enl','أ','ب'],w:80,title:p=>({trans:`الانتقال بالمتجه (${p[1]}، ${p[2]})`,refl:`الانعكاس في ${({x:'محور السينات',y:'محور الصادات',yx:'المستقيم ص = س'})[p[1]]||''}`,rot:`الدوران ${p[1]}° حول الأصل`,enl:`التكبير بمعامل ${p[1]} من الأصل`})[p[0]]||'',
 check:v=>!(['trans','refl','rot','enl'].includes(v[0])&&(v[0]!=='refl'||['x','y','yx'].includes(v[1]))&&(v[0]!=='rot'||[90,180,270].includes(+v[1]))&&(v[0]!=='trans'||allNum(v.slice(1,3)))&&(v[0]!=='enl'||(+v[1]>0&&+v[1]<=3)))?'trans,أ,ب أو refl,x|y|yx أو rot,90|180|270 أو enl,معامل':'',
 build:p=>{const k=p[0],a=+p[1],b=+p[2];S={};VH=545;let f,rule;
  if(k==='trans'){f=([x,y])=>[x+a,y+b];rule=`(س ، ص) ← (س ${a>=0?'+':MN} ${Math.abs(a)} ، ص ${b>=0?'+':MN} ${Math.abs(b)})`;}
  else if(k==='refl'){const m=p[1];f=m==='x'?([x,y])=>[x,-y]:m==='y'?([x,y])=>[-x,y]:([x,y])=>[y,x];rule=m==='x'?'(س ، ص) ← (س ، −ص)':m==='y'?'(س ، ص) ← (−س ، ص)':'(س ، ص) ← (ص ، س)';}
  else if(k==='rot'){f=a===90?([x,y])=>[-y,x]:a===180?([x,y])=>[-x,-y]:([x,y])=>[y,-x];rule=a===90?'(س ، ص) ← (−ص ، س)':a===180?'(س ، ص) ← (−س ، −ص)':'(س ، ص) ← (ص ، −س)';}
  else{f=([x,y])=>[x*a,y*a];rule=`(س ، ص) ← (${a}س ، ${a}ص)`;}
  const I0=T0.map(f),all=T0.concat(I0).flat(),m=Math.max(5,Math.ceil(Math.max(...all.map(Math.abs))+1)),pl=PL([-m,m],[-m,m]);const sc=[];
  const poly2=(P,c,j,lab)=>{polyP(P.map(([x,y])=>[pl.X(x),pl.Yy(y)]),c,j,c+'22');P.forEach(([x,y],i)=>{T(pl.X(x)+14,pl.Yy(y)-12,NM[i]+lab,{size:22,fill:c,bold:1},j);});};
  sc.push(SC([{t:`المثلث أ ب ج رؤوسه (${T0.map(q=>q.join('،')).join(') و(')}) على المستوى الإحداثي.`,ops:[[0,j=>{pl.draw(j);poly2(T0,YEL,j,'');}]]}]));
  sc.push(SC([{t:k==='trans'?`ننقل كل نقطة ${Math.abs(a)} وحدات ${a>=0?'إلى اليمين':'إلى اليسار'} و${Math.abs(b)} وحدات ${b>=0?'إلى الأعلى':'إلى الأسفل'}. الشكل ينتقل دون أن يتغير حجمه أو اتجاهه.`:k==='refl'?`الانعكاس يقلب الشكل كما في مرآة، فتبقى الأبعاد عن محور الانعكاس نفسها من الجهة الأخرى.`:k==='rot'?`الدوران يحرّك الشكل حول الأصل بزاوية ${a} درجة عكس عقارب الساعة، دون تغيير حجمه.`:`التكبير يضرب إحداثيات كل نقطة في معامل التكبير ${a}، فيتغير حجم الشكل ويبقى شكله.`,ops:[[0,j=>capT(rule,CH,j)]]}]));
  I0.forEach(([x,y],i)=>{const [ox,oy]=T0[i];sc.push(SC([{t:`النقطة ${NM[i]} (${sp(ox)} ، ${sp(oy)}) تصبح (${sp(x)} ، ${sp(y)}).`,ops:[[0,j=>{pl.pt(x,y,GRN,j,{t:NM[i]+"'"});capT(`${NM[i]}(${sg(ox)},${sg(oy)}) ← ${NM[i]}'(${sg(x)},${sg(y)})`,GRN,j);}]]}]));});
  sc.push(SC([{t:`نصل النقاط الجديدة فنحصل على صورة المثلث بعد ${k==='trans'?'الانتقال':k==='refl'?'الانعكاس':k==='rot'?'الدوران':'التكبير'}.`,ops:[[0,j=>poly2(I0,GRN,j,"'")]]}]));
  return sc;}};}
/* ---- نظريات الدائرة ---- */
TPL.vtheo=def_theo();function def_theo(){const cx=400,cy=250,R=140,C=(a)=>PP(cx,cy,R,a);
 const P2=(q)=>q;const ln=(a,b,c,j,w)=>L(a[0],a[1],b[0],b[1],{stroke:c||YEL,w:w||5},j);
 return{def:'central,35',fields:['central|same|semi|cyc|tan|chord','قيمة'],w:100,title:p=>({central:'الزاوية المركزية والمحيطية',same:'الزوايا في القطعة الدائرية نفسها',semi:'الزاوية في نصف الدائرة',cyc:'الشكل الرباعي الدائري',tan:'المماس والدائرة',chord:'الوتر والعمود من المركز'})[p[0]]||'',
 check:v=>!['central','same','semi','cyc','tan','chord'].includes(v[0])?'اكتب central أو same أو semi أو cyc أو tan أو chord':'',
 build:p=>{const k=p[0],sc=[];VH=540;const base=j=>{CLR();mk('circle',{cx,cy,r:R,fill:'#74b9ff14',stroke:'#cfe','stroke-width':4},j);};const th=+p[1]||35;
  if(k==='central'){const A=C(270-th),B=C(270+th),Cc=C(90),O=[cx,cy];
   sc.push(SC([{t:`الزاوية المركزية رأسها المركز، والزاوية المحيطية رأسها على الدائرة، وكلتاهما تقابلان القوس نفسه.`,ops:[[0,j=>{base(j);ln(O,A,YEL,j);ln(O,B,YEL,j);ln(Cc,A,GRN,j);ln(Cc,B,GRN,j);dotG(cx,cy,PINK,j,'',7);}]]},
    {t:`إذا كانت الزاوية المحيطية ${th} درجة فالمركزية ضعفها: ${2*th} درجة.`,ops:[[0,j=>{angLab(cx,cy,48,270-th,270+th,2*th+'°',YEL,j,26);T(Cc[0],Cc[1]+92,th+'°',{size:26,fill:GRN,bold:1},j);T(400,490,`المركزية = 2 × المحيطية = ${2*th}°`,{size:38,fill:GRN,bold:1},j);}]]}]));}
  else if(k==='same'){const A=C(270-th),B=C(270+th),D=C(40),E=C(140);
   sc.push(SC([{t:`الزوايا المحيطية التي تقابل القوس نفسه، وتقع في القطعة الدائرية نفسها، متساوية.`,ops:[[0,j=>{base(j);ln(D,A,YEL,j);ln(D,B,YEL,j);ln(E,A,GRN,j);ln(E,B,GRN,j);T(D[0]-10,D[1]+60,th+'°',{size:26,fill:YEL,bold:1},j);T(E[0]+10,E[1]+60,th+'°',{size:26,fill:GRN,bold:1},j);T(400,490,`كل منهما = ${th}°`,{size:40,fill:GRN,bold:1},j);}]]}]));}
  else if(k==='semi'){const A=C(180),B=C(0),Cc=C(75);
   sc.push(SC([{t:`الزاوية المحيطية المرسومة على قطر الدائرة تساوي 90 درجة دائماً.`,ops:[[0,j=>{base(j);ln(A,B,PINK,j,6);ln(Cc,A,YEL,j);ln(Cc,B,YEL,j);const a1=Math.atan2(-(A[1]-Cc[1]),A[0]-Cc[0])/DG,a2=Math.atan2(-(B[1]-Cc[1]),B[0]-Cc[0])/DG;rightMark(Cc[0],Cc[1],(((a2-a1)%360+360)%360===90)?a1:a2,18,j);T(400,490,'الزاوية في نصف الدائرة = 90°',{size:40,fill:GRN,bold:1},j);}]]}]));}
  else if(k==='cyc'){const arcs=[80,100,120,60],ang=[(arcs[1]+arcs[2])/2,(arcs[2]+arcs[3])/2,(arcs[3]+arcs[0])/2,(arcs[0]+arcs[1])/2];let t0=100;const ds=[t0];arcs.slice(0,3).forEach(a=>ds.push(ds[ds.length-1]-a));const Q=ds.map(C);
   sc.push(SC([{t:`الشكل الرباعي الدائري رؤوسه الأربعة على دائرة.`,ops:[[0,j=>{base(j);polyP(Q,YEL,j,'none');}]]},
    {t:`كل زاويتين متقابلتين فيه مجموعهما 180 درجة. هنا ${ang[0]} و${ang[2]}، وكذلك ${ang[1]} و${ang[3]}.`,ops:[[0,j=>{Q.forEach((q,i)=>{T(q[0]+(q[0]>cx?34:-34),q[1]+(q[1]>cy?30:-10),ang[i]+'°',{size:26,fill:i%2?PINK:GRN,bold:1},j);});T(400,490,`${ang[0]}° + ${ang[2]}° = 180°`,{size:40,fill:GRN,bold:1},j);}]]}]));}
  else if(k==='tan'){const r=+p[1]||5,d=+p[2]||13,t=Math.sqrt(d*d-r*r),sc2=R/r,Dd=d*sc2,Pt=[cx+Dd*0.55-60,cy];/* مقياس */
   const Rt=100,Ct=q=>PP(cx,cy,Rt,q),a=Math.acos(r/d)/DG,Q1=Ct(a),Q2=Ct(-a),Pp=[cx+Rt/Math.cos(a*DG),cy];
   sc.push(SC([{t:`المماس مستقيم يلامس الدائرة في نقطة واحدة، وهو عمودي على نصف القطر عند نقطة التماس.`,ops:[[0,j=>{CLR();mk('circle',{cx,cy,r:Rt,fill:'#74b9ff14',stroke:'#cfe','stroke-width':4},j);dotG(cx,cy,PINK,j,'',7);ln([cx,cy],Q1,GRN,j);const dx=-Math.sin(a*DG)*0,tx=Q1[0],ty=Q1[1];const sl=[Pp[0]-Q1[0],Pp[1]-Q1[1]];ln([Q1[0]-sl[0]*0.5,Q1[1]-sl[1]*0.5],[Q1[0]+sl[0]*1.4,Q1[1]+sl[1]*1.4],YEL,j);rightMark(Q1[0],Q1[1],Math.atan2(-(cy-Q1[1]),cx-Q1[0])/DG-90,14,j);}]]},
    {t:`ومن نقطة خارج الدائرة نرسم مماسين، وطولاهما متساويان.`,ops:[[0,j=>{CLR();mk('circle',{cx,cy,r:Rt,fill:'#74b9ff14',stroke:'#cfe','stroke-width':4},j);dotG(cx,cy,PINK,j,'',7);ln([cx,cy],Q1,GRN,j);ln([cx,cy],Q2,GRN,j);ln(Pp,Q1,YEL,j);ln(Pp,Q2,YEL,j);tick(Pp[0],Pp[1],Q1[0],Q1[1],j,1);tick(Pp[0],Pp[1],Q2[0],Q2[1],j,1);dotG(Pp[0],Pp[1],PINK,j,'',7);}]]},
    {t:`إذا كان نصف القطر ${r} وبعد النقطة عن المركز ${d}، فطول المماس بفيثاغورس: جذر ${d*d} ناقص ${r*r}، أي ${rnd(t,3)}.`,ops:[[0,j=>T(400,490,`المماس = √(${d}² ${MN} ${r}²) = ${rnd(t,3)}`,{size:38,fill:GRN,bold:1},j)]]}]));}
  else{const r=+p[1]||5,ch=+p[2]||8,dd=Math.sqrt(r*r-(ch/2)**2),s=R/r,y=cy+dd*s,hx=ch/2*s;
   sc.push(SC([{t:`العمود النازل من مركز الدائرة على وتر ينصّف هذا الوتر.`,ops:[[0,j=>{base(j);dotG(cx,cy,PINK,j,'',7);ln([cx-hx,y],[cx+hx,y],YEL,j,6);ln([cx,cy],[cx,y],GRN,j);rightMark(cx,y,90,16,j);tick(cx-hx,y,cx,y,j,1);tick(cx,y,cx+hx,y,j,1);}]]},
    {t:`إذا كان نصف القطر ${r} والوتر ${ch}، فنصف الوتر ${ch/2}، والبعد عن المركز جذر ${r*r} ناقص ${(ch/2)**2}، أي ${rnd(dd,3)}.`,ops:[[0,j=>T(400,490,`البعد = √(${r}² ${MN} ${ch/2}²) = ${rnd(dd,3)}`,{size:38,fill:GRN,bold:1},j)]]}]));}
  return sc;}};}
/* ---- التشابه والتطابق ---- */
TPL.vsimi=def_simi();function def_simi(){return{def:'sim,2',fields:['cong|sim','معامل التكبير'],w:90,title:p=>p[0]==='cong'?'تطابق المثلثات':`تشابه المثلثات بمعامل ${p[1]}`,check:v=>!(['cong','sim'].includes(v[0])&&(v[0]==='cong'||(+v[1]>1&&+v[1]<=4)))?'اكتب cong أو sim ثم معامل بين 1 و4':'',
 build:p=>{const sc=[],k=+p[1]||2;VH=p[0]==='sim'?570:540;const T1=(ox,oy,s)=>triPts(3,4,5,s,ox,oy);
  if(p[0]==='cong'){
   sc.push(SC([{t:`المثلثان المتطابقان يطابق أحدهما الآخر تماماً: أضلاعهما المتناظرة متساوية وزواياهما المتناظرة متساوية.`,ops:[[0,j=>{CLR();const a=T1(80,340,56),b=T1(440,340,56);polyP(a,YEL,j);polyP(b,GRN,j);[a,b].forEach(P=>{tick(P[0][0],P[0][1],P[1][0],P[1][1],j,1);tick(P[1][0],P[1][1],P[2][0],P[2][1],j,2);tick(P[2][0],P[2][1],P[0][0],P[0][1],j,3);});}]]},
    {t:`ويكفي أن نعرف: ثلاثة أضلاع متساوية، أو ضلعين والزاوية المحصورة بينهما، أو زاويتين وضلعاً.`,ops:[[0,j=>{T(400,460,'ض ض ض   ·   ض ز ض   ·   ز ض ز',{size:40,fill:GRN,bold:1},j);}]]}]));}
  else{
   sc.push(SC([{t:`المثلثان المتشابهان لهما الشكل نفسه وزواياهما المتناظرة متساوية، وأضلاعهما متناسبة بمعامل التكبير ${k}.`,ops:[[0,j=>{CLR();const sx=Math.min(45,600/(5*(1+k))),a=T1(60,340,sx),b=T1(60+5*sx+30,340,sx*k);polyP(a,YEL,j);polyP(b,GRN,j);[[a,3,4,5],[b,3*k,4*k,5*k]].forEach(([P,s1,s2,s3])=>{const mid=(A,B)=>[(A[0]+B[0])/2,(A[1]+B[1])/2];const m1=mid(P[0],P[1]),m2=mid(P[1],P[2]),m3=mid(P[2],P[0]);T(m1[0],m1[1]+30,String(s3),{size:24,fill:PINK,bold:1},j);T(m3[0]-20,m3[1]-8,String(s2),{size:24,fill:PINK,bold:1},j);T(m2[0]+20,m2[1]-8,String(s1),{size:24,fill:PINK,bold:1},j);});}]]}]));
   sc.push(SC([{t:`نسبة الأطوال ${k}، فنسبة المساحتين ${k}² يساوي ${k*k}، ونسبة الحجمين ${k}³ يساوي ${k*k*k}.`,ops:[[0,j=>{T(400,440,`نسبة الأطوال = ${k}`,{size:36,fill:YEL,bold:1},j);T(400,485,`نسبة المساحات = ${k}² = ${k*k}`,{size:36,fill:GRN,bold:1},j);T(400,530,`نسبة الحجوم = ${k}³ = ${k*k*k}`,{size:36,fill:PINK,bold:1},j);}]]}]));}
  return sc;}};}
/* ---- المضلعات ---- */
TPL.vpoly=def_poly();function def_poly(){const NM={3:'المثلث',4:'الرباعي',5:'الخماسي',6:'السداسي',7:'السباعي',8:'الثماني',9:'التساعي',10:'العشاري'};return{def:'6',fields:['عدد الأضلاع (3-10)'],w:100,title:p=>`المضلع ${NM[+p[0]]||''} (${p[0]} أضلاع)`,check:v=>!(+v[0]>=3&&+v[0]<=10)?'اكتب عدداً من 3 إلى 10':'',
 build:p=>{const n=+p[0],sc=[];VH=540;const pts=Array.from({length:n},(_,i)=>PP(400,250,140,90+i*360/n));
  sc.push(SC([{t:`المضلع شكل مغلق أضلاعه قطع مستقيمة. هذا مضلع له ${n} أضلاع و${n} زوايا و${n} رؤوس.`,ops:[[0,j=>{CLR();polyP(pts,YEL,j);T(400,60,`مضلع ${n} أضلاع`,{size:46,fill:GRN,bold:1},j);}]]},
   {t:`نقسمه من رأس واحد إلى ${n-2} مثلثات.`,ops:[[0,j=>{for(let i=2;i<n-1;i++)dash(L(pts[0][0],pts[0][1],pts[i][0],pts[i][1],{stroke:PINK,w:4},j));}]]},
   {t:`مجموع زواياه ${n-2} مرات 180، أي ${(n-2)*180} درجة. وإذا كان منتظماً فالزاوية الواحدة ${rnd((n-2)*180/n,2)} درجة.`,ops:[[0,j=>{T(400,470,`(${n} ${MN} 2) × 180° = ${(n-2)*180}°`,{size:40,fill:GRN,bold:1},j);T(400,515,`الزاوية الواحدة = ${rnd((n-2)*180/n,2)}°`,{size:32,fill:YEL,bold:1},j);}]]}]));
  return sc;}};}
/* ---- بوصلة الجهات ---- */
TPL.vcompass=def_compass();function def_compass(){return{def:'8',fields:['4|8'],w:60,title:p=>`بوصلة الجهات ${p[0]==='4'?'الأربع':'الثماني'}`,check:v=>!['4','8'].includes(v[0])?'اكتب 4 أو 8':'',
 build:p=>{const n=+p[0],sc=[];VH=540;const D=[['الشمال',90],['الشرق',0],['الجنوب',270],['الغرب',180]],D8=[['الشمال الشرقي',45],['الجنوب الشرقي',315],['الجنوب الغربي',225],['الشمال الغربي',135]];const cx=400,cy=245,R=160;
  const rose=j=>{CLR();mk('circle',{cx,cy,r:R,fill:'#74b9ff14',stroke:'#cfe','stroke-width':4},j);dotG(cx,cy,YEL,j,'',8);};
  sc.push(SC([{t:`البوصلة تدلّنا على الجهات. الجهات الأصلية أربع: الشمال والشرق والجنوب والغرب.`,ops:[[0,j=>{rose(j);D.forEach(([nm,a])=>{const [x,y]=PP(cx,cy,R-4,a);L(cx,cy,x,y,{stroke:YEL,w:6},j);const [tx,ty]=PP(cx,cy,R+40,a);T(tx,ty+8,nm,{size:28,fill:GRN,bold:1},j);});}]]}]));
  if(n===8)sc.push(SC([{t:`والجهات الفرعية بين كل جهتين أصليتين: الشمال الشرقي والجنوب الشرقي والجنوب الغربي والشمال الغربي.`,ops:[[0,j=>{D8.forEach(([nm,a])=>{const [x,y]=PP(cx,cy,R-4,a);L(cx,cy,x,y,{stroke:PINK,w:4},j);const [tx,ty]=PP(cx,cy,R+52,a);T(tx,ty+8,nm,{size:22,fill:PINK,bold:1},j);});}]]},{t:`الزاوية بين كل جهتين متجاورتين 45 درجة، والدورة الكاملة 360 درجة.`,ops:[[0,j=>T(400,528,'8 × 45° = 360°',{size:40,fill:YEL,bold:1},j)]]}]));
  return sc;}};}
