/* سبورة الإنجليزي: بطاقات مفردات، كتابة الحروف، جمل، وشروحات القواعد المتحركة */
function nW(s,n){const o=[];let c='';String(s).split(' ').forEach(w=>{if((c+' '+w).trim().length>n&&c){o.push(c);c=w;}else c=(c+' '+w).trim();});if(c)o.push(c);return o;}
function nWrite(x,y,txt,size,col,dur,j,b){const id='wo'+Math.random().toString(36).slice(2,8),w=Math.max(80,txt.length*size*0.62+40);
 const cp=SV(svg,'clipPath',{id}),r=SV(cp,'rect',{x:x-w/2,y:y-size*1.05,width:j?w:0,height:size*1.5});const t=T(x,y,txt,{size,fill:col,bold:1},j);t.setAttribute('clip-path','url(#'+id+')');
 if(!j){an(r,'width','0;'+w,dur,{b:b||0});const p=T(x-w/2,y-size*.1,'✏️',{size:Math.max(30,size*.35)},j);an(p,'x',(x-w/2)+';'+(x+w/2),dur,{b:b||0});an(p,'opacity','1;1;0',dur+.4,{kt:'0;.9;1',b:b||0});}}
function nChip(x,y,w,h,col,j){return SV(svg,'rect',{x:x-w/2,y:y-h/2,width:w,height:h,rx:14,fill:'#ffffff14',stroke:col,'stroke-width':3});}
function TE(x,y,s,o,j){s=String(s);return T(x,y,/[A-Za-z]/.test(s)&&!/[\u0600-\u06ff]/.test(s)?'\u202a'+s+'\u202c':s,o,j);}

var NLN={A:'ay',B:'bee',C:'see',D:'dee',E:'ee',F:'eff',G:'jee',H:'aitch',I:'eye',J:'jay',K:'kay',L:'el',M:'em',N:'en',O:'oh',P:'pee',Q:'cue',R:'are',S:'ess',T:'tee',U:'you',V:'vee',W:'double you',X:'ex',Y:'why',Z:'zed'};
var NSND={s:'sss',m:'mmm',f:'fff',l:'lll',n:'nnn',r:'rrr',z:'zzz',v:'vvv',b:'buh',c:'kuh',d:'duh',g:'guh',h:'huh',j:'juh',k:'kuh',p:'puh',q:'kwuh',t:'tuh',w:'wuh',x:'ks',y:'yuh',a:'aah',e:'eh',i:'ih',o:'awh',u:'uh'};
var NLAR={A:'إِيْ',B:'بِي',C:'سِي',D:'دِي',E:'إِي',F:'إِفْ',G:'جِي',H:'إِيتْشْ',I:'آي',J:'جَيْ',K:'كَيْ',L:'إِلْ',M:'إِمْ',N:'إِنْ',O:'أُو',P:'بِي',Q:'كْيُو',R:'آرْ',S:'إِسْ',T:'تِي',U:'يُو',V:'فِي',W:'دَبْلْيُو',X:'إِكْسْ',Y:'وَايْ',Z:'زِي'};
var NSAR={s:'سْ',m:'مْ',f:'فْ',l:'لْ',n:'نْ',r:'رْ',z:'زْ',v:'فْ',b:'بْ',c:'كْ',d:'دْ',g:'غْ',h:'هْ',j:'جْ',k:'كْ',p:'بْ',q:'كْ',t:'تْ',w:'وْ',x:'كْسْ',y:'يْ',a:'أَهْ',e:'إِهْ',i:'إِهْ',o:'أُو',u:'أُهْ'};
function nSd(x){return x.length===2&&x[1]==='ْ'?x+x:x;}
var NPAR={ee:'إِي',oo:'أُو',sh:'شْشْ',ch:'تْشْ',th:'ثْثْ',ng:'نْغْ',ai:'إِيْ',oa:'أُو',ie:'آي',or:'أُرْ',ou:'آو',qu:'كْوْ',oi:'أُويْ',ar:'آرْ',ow:'آو',er:'إِرْ'};
function nMic(j){if(j||svg.querySelector('.nmic'))return;const c=mk('circle',{cx:62,cy:478,r:32,fill:'#e03131',stroke:'#fff','stroke-width':4,class:'nmic'},false);c.style.cursor='pointer';const t=T(62,490,'🎤',{size:32,fill:CH},false);t.style.pointerEvents='none';const l=T(62,525,'سجّل صوتك',{size:16,fill:CH},false);l.style.pointerEvents='none';
 c.addEventListener('click',async()=>{try{if(!window.__nm)window.__nm=await navigator.mediaDevices.getUserMedia({audio:true});const mr=new MediaRecorder(window.__nm),ch=[];mr.ondataavailable=e=>ch.push(e.data);mr.onstop=()=>{c.setAttribute('fill','#2f9e44');const a=new Audio(URL.createObjectURL(new Blob(ch)));a.onended=()=>c.setAttribute('fill','#e03131');a.play();};c.setAttribute('fill','#ffd43b');mr.start();setTimeout(()=>{if(mr.state==='recording')mr.stop();},3500);}catch(e){}});}
function nPause(ms,msg,sz){return{t:'',minMs:ms,ops:[[0,j=>{nMic(j);if(msg)T(400,515,msg,{size:sz||26,fill:SKY,bold:1},j);}]]};}
function nRep(w,n,gap,first){return [{t:w,ops:first||[],minMs:900},nPause(gap,'🎤 ردد معي')];}
function nLines(j){[[186,'#ffffff77',3,0],[240,'#ffffff44',2,1],[380,'#ffffffaa',4,0],[437,'#ffffff33',2,1]].forEach(([y,c,w,d])=>{const e=L(60,y,740,y,{stroke:c,w},j);if(d)e.setAttribute('stroke-dasharray','10 8');});}
function nWriteSc(sp,H){const C=sp[2][0],l=sp[2][2]||sp[2][1];const lw=(sp[2].length>2?sp[2][2]:sp[2][1]),cap=sp[2][0];const asc='bdfhklt',des='gjpqy';
 const sm=des.includes(lw)?`ثم الحرف الصغير. جسمه قصير يصل إلى الخط المتقطع، وله ذيل ينزل تحت سطر القاعدة.`:asc.includes(lw)?`ثم الحرف الصغير. وهو طويل أيضاً، يصل إلى السطر العلوي.`:`ثم الحرف الصغير. وهو قصير، يصل إلى الخط المتقطع في الوسط، ويقف فوق سطر القاعدة.`;
 return SC([{t:`الآن نتعلم كيف نكتب الحرف. نبدأ بالحرف الكبير، ويسمى كابيتال. هو طويل، يلمس السطر العلوي، ويقف فوق سطر القاعدة.`,minMs:4500,ops:[H,[200,j=>{nLines(j);TE(250,475,'Capital',{size:26,fill:YEL,bold:1},j);TE(560,475,'small',{size:26,fill:GRN,bold:1},j);}],[900,j=>nWrite(250,380,cap,270,YEL,2.4,j)]]},
  {t:sm,minMs:4500,ops:[[300,j=>nWrite(560,380,lw,270,GRN,2.4,j)]]},
  {t:'الآن اكتب معي في الهواء بإصبعك، أو على دفترك، على السطور.',minMs:7000,ops:[[0,j=>nMic(j)]]}]);}
function nWords(ws,pre){const o=[];if(ws&&ws.length){o.push({t:pre,minMs:1200,ops:[]});ws.forEach(w=>{o.push({t:w,minMs:900,ops:[]});o.push(nPause(2400,''));});}return o;}
function nLetter(sp,H,C){const pr=sp[2].split(' '),cap=pr[0],lw=pr[1]||cap.toLowerCase(),nm=NLAR[cap]||cap,sn=nSd(NSAR[lw]||lw),name=NLN[cap]||cap,snd=NSND[lw]||lw;
 const show=(lab)=>j=>{TE(250,350,cap,{size:240,fill:YEL,bold:1},j);TE(560,350,lw,{size:240,fill:GRN,bold:1},j);TE(400,470,lab,{size:36,fill:CH,bold:1},j);};
 const s1=SC([{t:'هذا هو حرف هذا الدرس. واسمه:',minMs:1800,ops:[H,[300,show('name · '+name)]]}].concat(nRep(nm,1,3500)));
 const s2=SC([{t:'وصوت هذا الحرف هو:',minMs:1600,ops:[H,[300,show('sound · '+snd)]]}].concat(nRep(sn,1,3500)).concat(nWords(sp[4],'كما في كلمة:')));
 return [s1,s2,nWriteSc([0,0,[cap,'',lw]],H)];}
function nSc(sp,mt,tc){const C=SCOL(),ty=sp[0],title=sp[1]||mt,H=[0,j=>{CLR();ttl(title,j,tc);}];
 if(ty==='V'){const cd=sp[2],rep=sp[3],n=cd.length,cols=n<=3?n:n===4?2:3,rows=Math.ceil(n/cols),cw=n===4?300:240,rh=rows>1?200:300,ops=[H],ex=[],segs=[];
  const draw=(em,en,ar,ipa,i)=>j=>{const cx=400+((i%cols)-(cols-1)/2)*(cw+24),cy=(rows>1?118:140)+Math.floor(i/cols)*(rh+14);nChip(cx,cy+rh/2-5,cw,rh-10,C[i%6],j);const big=rows===1;if(em)T(cx,cy+(big?105:70),em,{size:big?88:56,fill:CH},j);
    const ls=en.length>16?nW(en,16):[en],fs=ls.length>1?22:en.length>8?32:42,y0=cy+(em?(big?190:118):rh/2-10)-(ls.length-1)*14;ls.forEach((l,q)=>TE(cx,y0+q*28,l,{size:fs,fill:C[i%6],bold:1},j));
    const y1=y0+(ls.length-1)*28+(ls.length>1?30:34);if(ipa&&rows===1)TE(cx,y1,ipa,{size:20,fill:'#adb5bd'},j);T(cx,y1+(ipa&&rows===1?30:0)+(rows===1?4:2),ar,{size:rows===1?26:20,fill:CH,bold:1},j);};
  cd.forEach(([em,en,ar,ipa],i)=>{ex.push(en+'. '+ar);if(rep){segs.push({t:en,minMs:1200,ops:(i===0?[H]:[]).concat([[300,draw(em,en,ar,ipa,i)]])});segs.push(nPause(2600,i===0?'🎤 ردد معي':''));segs.push({t:ar,minMs:900,ops:[]});}else ops.push([600+i*1100,draw(em,en,ar,ipa,i)]);});
  return SC(rep?segs:[{t:ex.join(' '),ops,minMs:2500+n*1100}]);}
 if(ty==='E'){const it=sp[2],n=it.length,st=Math.min(120,360/n),ops=[H],ex=[],segs=[],rep=sp[3];
  const draw=(en,ar,ipa,em,i)=>j=>{const y=170+i*st;if(em)T(90,y+6,em,{size:46,fill:CH},j);const ls=nW(en,34),fs=ls.length>1?26:en.length>26?28:34;ls.forEach((l,q)=>TE(430,y+q*30-(ls.length-1)*10,l,{size:fs,fill:C[i%6],bold:1},j));T(430,y+(ls.length>1?42:34),ar,{size:22,fill:CH},j);};
  it.forEach(([en,ar,ipa,em],i)=>{ex.push(en+'. '+ar);if(rep){segs.push({t:en,minMs:1200,ops:(i===0?[H]:[]).concat([[300,draw(en,ar,ipa,em,i)]])});segs.push(nPause(3000,i===0?'🎤 ردد معي':''));}else ops.push([600+i*1400,draw(en,ar,ipa,em,i)]);});
  return SC(rep?segs:[{t:ex.join(' '),ops,minMs:2500+n*1400}]);}
 if(ty==='T'){const it=sp[2],n=it.length,ops=[H],ex=[];
  it.forEach(([t,sz],i)=>{const y=(n===1?300:210+i*190),s=Math.min(sz||110,n===1?170:120),w=Math.max(360,t.length*s*.62+120);ex.push(t);
   ops.push([500+i*3000,j=>{[y-s,y-s*.5,y].forEach((yy,q)=>L(400-w/2,yy,400+w/2,yy,{stroke:q===1?'#ffffff33':'#ffffff66',w:q===1?2:3},j));nWrite(400,y,t,s,C[i%6],1.8,j);}]);});
  return SC([{t:ex.every(x=>x.length>2)?'اكتب معي بالقلم: '+ex.join('، ')+'.':'اكتب معي بالقلم على السطور.',ops,minMs:2500+n*3000}]);}
 if(ty==='A')return nLetter(sp,H,C);
 if(ty==='PH'){const ar=NPAR[sp[2]];return SC([{t:'وهذا الصوت هو:',minMs:1600,ops:[H,[300,j=>{TE(400,330,sp[2],{size:200,fill:YEL,bold:1},j);}]]}].concat(ar?nRep(ar,1,3500):[]).concat(nWords(sp[4],'كما في كلمة:')));}
 if(ty==='G')return nGram(sp[2],H,C);
 return SC([{t:'',ops:[H],minMs:1500}]);}
function nGram(k,H,C){const o=[H],R=(d,f)=>o.push([d,f]);
 if(k==='tobe'){const rw=[['I','am',YEL,"I'm"],['he · she · it','is',GRN,"he's · she's"],['you · we · they','are',SKY,"you're · they're"]];
  rw.forEach(([p,v,c,sh],i)=>R(700+i*1500,j=>{const y=190+i*115;TE(190,y,p,{size:38,fill:CH,bold:1},j);arrowH(320,y-12,0,80,CH,j,5);TE(470,y,v,{size:64,fill:c,bold:1},j);TE(660,y,sh,{size:26,fill:'#adb5bd'},j);}));
  R(5400,j=>capS('I am · he is · they are',j,500,YEL,30));
  return SC([{t:'مع I نستخدم am. ومع he وshe وit نستخدم is. ومع you وwe وthey نستخدم are. ونختصرها: I\'m، he\'s، they\'re.',ops:o,minMs:7000}]);}
 if(k==='demo'){R(500,j=>{L(400,120,400,520,{stroke:'#ffffff55',w:3},j);TE(210,150,'near · قريب',{size:28,fill:GRN,bold:1},j);TE(600,150,'far · بعيد',{size:28,fill:PINK,bold:1},j);TE(70,330,'🧒',{size:80,fill:CH},j);});
  R(1500,j=>{TE(240,250,'🍎',{size:70,fill:CH},j);TE(240,300,'this',{size:38,fill:YEL,bold:1},j);TE(600,250,'🍎',{size:34,fill:CH},j);TE(600,300,'that',{size:38,fill:YEL,bold:1},j);});
  R(3500,j=>{[200,245,290].forEach(x=>TE(x,420,'🍎',{size:60,fill:CH},j));TE(245,480,'these',{size:38,fill:SKY,bold:1},j);[560,590,620].forEach(x=>TE(x,415,'🍎',{size:28,fill:CH},j));TE(590,480,'those',{size:38,fill:SKY,bold:1},j);});
  return SC([{t:'this وthat للمفرد: this لما هو قريب منك، وthat لما هو بعيد. وthese وthose للجمع: these للقريب، وthose للبعيد.',ops:o,minMs:7500}]);}
 if(k==='plural'){const rw=[['+ s','cat → cats','🐱',YEL],['+ es','bus → buses  ·  box → boxes','🚌',GRN],['y → ies','baby → babies','👶',SKY],['شاذ','man → men · child → children','🦶',PINK]];
  rw.forEach(([a,b,e,c],i)=>R(700+i*1400,j=>{const y=190+i*100;TE(130,y,a,{size:36,fill:c,bold:1},j);TE(450,y,b,{size:30,fill:CH,bold:1},j);TE(730,y+4,e,{size:46,fill:CH},j);}));
  return SC([{t:'لتكوين الجمع نضيف s مثل cats. ونضيف es بعد s وx وch وsh مثل buses وboxes. وإذا انتهت الكلمة بحرف y بعد حرف ساكن نغيّرها إلى ies مثل babies. وهناك جموع شاذة مثل men وchildren.',ops:o,minMs:7500}]);}
 if(k==='neg'){R(700,j=>{TE(400,200,'I like fish.',{size:52,fill:CH,bold:1},j);});R(2300,j=>{TE(400,330,"I don't like fish.",{size:52,fill:CH,bold:1},j);TE(400,400,'✘ لا أحب السمك',{size:28,fill:PINK,bold:1},j);});
  R(4200,j=>{[['do not','don\'t'],['does not','doesn\'t'],['is not','isn\'t'],['are not','aren\'t'],['can not','can\'t']].forEach(([a,b],i)=>{const y=470+0;});TE(400,490,"don't · doesn't · isn't · aren't · can't",{size:30,fill:PINK,bold:1},j);});
  return SC([{t:'لنفي الجملة نضيف not: مع I وyou وwe وthey نقول don\'t. ومع he وshe وit نقول doesn\'t. ومع am وis وare نضيف not بعدها، ومع can نقول can\'t.',ops:o,minMs:8000}]);}
 if(k==='quest'){const A=['She','is','a','doctor.'],B=['Is','she','a','doctor?'],cw=w=>w.length*26+34,pos=a=>{let x=0;const r=a.map(w=>{const c=x+cw(w)/2;x+=cw(w)+14;return c;});return r.map(v=>v+400-(x-14)/2);},pa=pos(A),pb=pos(B),ord=[1,0,2,3];
  R(600,j=>{A.forEach((w,i)=>TE(pa[i],190,w,{size:44,fill:i===1?YEL:CH,bold:1},j));TE(400,250,'جملة خبرية ✔',{size:24,fill:'#adb5bd'},j);});
  R(2200,j=>{arrowH(400,270,270,50,CH,j,5);ord.forEach((src,di)=>{const t=TE(pa[src],360,B[di],{size:44,fill:di===0?YEL:CH,bold:1},j);if(!j)an(t,'x',pa[src]+';'+pb[di],1.6,{b:.4});});TE(400,420,'نقدّم is لبداية الجملة ← سؤال ؟',{size:26,fill:YEL,bold:1},j);});
  R(5600,j=>{['What','Where','Who','When','Why','How'].forEach((w,i)=>{const x=150+(i%3)*250,y=470+Math.floor(i/3)*0;});TE(400,500,'What · Where · Who · When · Why · How',{size:28,fill:SKY,bold:1},j);});
  return SC([{t:'لتكوين السؤال نقدّم الفعل المساعد، مثل is، قبل الفاعل، فتصبح She is a doctor إلى Is she a doctor؟ وأدوات السؤال: What وWhere وWho وWhen وWhy وHow.',ops:o,minMs:8500}]);}
 if(k==='can'){const rw=[['I can swim.','🏊','✔',GRN],['Birds can fly.','🐦','✔',GRN],["A fish can't walk.",'🐟','✘',PINK],['Can you run? Yes, I can.','🏃','✔',GRN]];
  rw.forEach(([a,e,m,c],i)=>R(700+i*1400,j=>{const y=190+i*95;TE(120,y+4,e,{size:50,fill:CH},j);TE(440,y,a,{size:34,fill:c,bold:1},j);TE(720,y+4,m,{size:48,fill:c,bold:1},j);}));
  return SC([{t:'can تعني يستطيع. I can swim: أستطيع السباحة. وللنفي can\'t مثل: السمكة لا تستطيع المشي. وللسؤال نقدّم can: Can you run؟',ops:o,minMs:7500}]);}
 if(k==='past'){R(700,j=>{TE(660,150,'yesterday',{size:34,fill:YEL,bold:1},j);arrowH(560,165,180,330,CH,j,5);TE(120,150,'today',{size:34,fill:SKY,bold:1},j);});
  [['play → played','+ ed',GRN],['watch → watched','+ ed',GRN],['study → studied','y → ied',SKY],['go → went','شاذ',PINK],['eat → ate','شاذ',PINK],['see → saw','شاذ',PINK]].forEach(([a,b,c],i)=>R(1700+i*1000,j=>{const y=240+i*50;TE(520,y,a,{size:32,fill:CH,bold:1},j);TE(190,y,b,{size:28,fill:c,bold:1},j);}));
  return SC([{t:'للحديث عن الماضي نضيف ed للفعل المنتظم مثل played وwatched. وإذا انتهى بحرف y نحوّلها إلى ied مثل studied. وهناك أفعال شاذة تتغير كلياً: go إلى went، وeat إلى ate، وsee إلى saw.',ops:o,minMs:9000}]);}
 if(k==='cont'){R(700,j=>{TE(180,190,'I am',{size:50,fill:YEL,bold:1},j);TE(330,190,'+',{size:46,fill:CH,bold:1},j);TE(560,190,'play + ing',{size:50,fill:GRN,bold:1},j);TE(400,260,'now ⏰ الآن',{size:28,fill:SKY,bold:1},j);});
  [['play → playing','عادي',GRN],['make → making','احذف e',SKY],['run → running','ضاعف الحرف',PINK]].forEach(([a,b,c],i)=>R(2200+i*1400,j=>{const y=340+i*60;TE(520,y,a,{size:34,fill:CH,bold:1},j);TE(180,y,b,{size:28,fill:c,bold:1},j);}));
  return SC([{t:'المضارع المستمر نستخدمه لما يحدث الآن: am أو is أو are ثم الفعل مع ing، مثل: I am playing. وإذا انتهى الفعل بحرف e نحذفها مثل making، وفي بعض الأفعال نضاعف الحرف الأخير مثل running.',ops:o,minMs:8500}]);}
 if(k==='comp'){[['tall',110,'#74c0fc'],['taller',190,'#69db7c'],['tallest',270,'#ffd43b']].forEach(([w,h,c],i)=>R(700+i*1500,j=>{const x=190+i*210;SV(svg,'rect',{x:x-45,y:470-h,width:90,height:h,rx:10,fill:c+'99',stroke:c,'stroke-width':4});TE(x,495,w,{size:34,fill:c,bold:1},j);}));
  R(5200,j=>{TE(400,175,'taller than · the tallest',{size:32,fill:YEL,bold:1},j);TE(400,215,'more beautiful than · the most beautiful',{size:24,fill:CH},j);});
  return SC([{t:'للمقارنة بين شيئين نضيف er وكلمة than مثل taller than. وللأعلى بين عدة أشياء نقول the tallest. والكلمات الطويلة نستخدم معها more وthe most.',ops:o,minMs:8500}]);}
 return SC([{t:'',ops:[H],minMs:1500}]);}
function mkEn(D){return{def:Object.keys(D)[0]||'x',fields:[Object.keys(D).join('|')],w:100,title:p=>D[p[0]]?D[p[0]].t:'',check:v=>D[v[0]]?'':'مفتاح غير معروف',build:p=>{VH=540;const d=D[p[0]];return d.s.flatMap((sp,si)=>{const r=sp[0]==='W'?aScene(sp,d.t,SCOL()[si%6]):nSc(sp,d.t,SCOL()[si%6]);return Array.isArray(r)?r:[r];});}};}
var ENGD=window.ENGD||(window.ENGD={});TPL.veng=mkEn(ENGD);
