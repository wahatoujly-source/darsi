/* قوالب آلية للحاسوب واللغة العربية: نص متتابع + بطاقات كلمات + تقطيع مقاطع */
function aSp(t){return String(t).replace(/[‪‬]/g,'');}
function aScene(sp,mt,tc){const COLS=SCOL(),ty=sp[0],title=sp[1]||mt;
 if(ty==='W'){const P=sp[2],sz=sp[3],st=sp[4];let tot=0;P.forEach(p=>{tot+=p[1].length+(p[0]?1:0);});const h=tot*st+(P.length-1)*16;let y=Math.max(130,330-h/2);const ops=[[0,j=>{CLR();ttl(title,j,tc);}]];const sx=[];
  P.forEach((p,i)=>{const y0=y;y+=(p[0]?st:0)+p[1].length*st+16;sx.push(p[0]?aSp(p[0])+': '+aSp(p[1].join(' ')):aSp(p[1].join(' ')));
   ops.push([600+i*1300,j=>{let yy=y0;if(p[0]){T(400,yy,p[0],{size:sz+4,fill:COLS[i%6],bold:1},j);yy+=st;}p[1].forEach((ln,q)=>T(400,yy+q*st,ln,{size:sz,fill:CH,bold:1},j));}]);});
  return SC([{t:sx.join('. '),ops,minMs:2500+P.length*1300}]);}
 if(ty==='K'){const C=sp[2],n=C.length,cols=n<=3?n:3,rows=Math.ceil(n/cols),cw=230,rh=rows>1?210:300;const ops=[[0,j=>{CLR();ttl(title,j,tc);}]];
  C.forEach(([em,w,sub,big],i)=>{const cx=400+((i%cols)-(cols-1)/2)*(cw+30),cy=(rows>1?120:140)+Math.floor(i/cols)*(rh+10);
   ops.push([600+i*800,j=>{SV(svg,'rect',{x:cx-cw/2,y:cy,width:cw,height:rh-10,rx:18,fill:'#ffffff14',stroke:COLS[i%6],'stroke-width':3});
    if(em)T(cx,cy+(rows>1?72:110),em,{size:rows>1?58:84,fill:CH},j);
    const ws=big?(rows>1?84:110):(w.length>8?28:34);T(cx,cy+(em?(rows>1?128:190):(rows>1?110:170)),w,{size:ws,fill:COLS[i%6],bold:1},j);
    if(sub&&!big)T(cx,cy+(rows>1?165:235),sub,{size:22,fill:CH},j);}]);});
  return SC([{t:sp[3].map(aSp).join('، '),ops,minMs:2500+n*800}]);}
 if(ty==='P'){const R=sp[2],n=R.length;const ops=[[0,j=>{CLR();ttl(title,j,tc);}]];
  R.forEach(([w,pa],i)=>{const y=190+i*120;ops.push([700+i*1600,j=>{T(690,y+12,w,{size:46,fill:COLS[i%6],bold:1},j);arrowH(590,y,180,50,CH,j,4);pa.forEach((p,q)=>{const x=520-q*88;SV(svg,'rect',{x:x-38,y:y-34,width:76,height:64,rx:12,fill:'#ffffff14',stroke:COLS[(q+i)%6],'stroke-width':3});T(x,y+12,p,{size:p.length>3?26:34,fill:CH,bold:1},j);});}]);});
  return SC([{t:R.map(([w,pa])=>w+': '+pa.join(' - ')).join('. '),ops,minMs:2500+n*1600}]);}
 return SC([{t:'',ops:[[0,j=>{CLR();ttl(title,j,tc);}]],minMs:1500}]);}
function mkAuto(){return{def:'x',fields:[Object.keys(AUTOD).join('|')],w:100,title:p=>AUTOD[p[0]]?AUTOD[p[0]].t:'',check:v=>AUTOD[v[0]]?'':'مفتاح غير معروف',build:p=>{VH=540;const d=AUTOD[p[0]];return d.s.map((sp,si)=>aScene(sp,d.t,SCOL()[si%6]));}};}
TPL.vauto=mkAuto();
