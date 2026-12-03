/* كسور عمودية (بسط فوق مقام) + ترتيب عربي (من اليمين) للعمليات + العدد الكسري (صحيح يسار والكسر يمينه) في كل نصوص الصفحة */
(function(){
if(window.__fracOn)return;window.__fracOn=1;
var st=document.createElement('style');
st.textContent='.fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.2;margin:0 .15em;direction:ltr;unicode-bidi:isolate;font-size:.95em;text-align:center;white-space:nowrap}.fr .n{border-bottom:.09em solid currentColor;padding:0 .22em .04em}.fr .d{padding:.04em .22em 0}.fr .s{display:none}.ex{font-size:.72em;vertical-align:super;line-height:0;direction:ltr;unicode-bidi:isolate;margin:0 .04em}.ec{display:none}.mx{direction:ltr;unicode-bidi:isolate;display:inline}.mr{direction:rtl;unicode-bidi:isolate;display:inline}';
(document.head||document.documentElement).appendChild(st);
var UFM={'½':'1/2','⅓':'1/3','⅔':'2/3','¼':'1/4','¾':'3/4','⅕':'1/5','⅖':'2/5','⅗':'3/5','⅘':'4/5','⅙':'1/6','⅛':'1/8','⅜':'3/8','⅝':'5/8','⅞':'7/8'};
var UF='[½⅓⅔¼¾⅕⅖⅗⅘⅙⅛⅜⅝⅞]',AR='\\u0621-\\u064A',V='[سصعمنكل]';
var P='\\((?:[^()\\n]|\\([^()\\n]*\\)){1,30}\\)';
var A='(?:'+P+'|\\d+(?:\\.\\d+)?'+V+'?[²³]?|'+V+'[²³]?\\d?)';
var FRs='(?<![\\w'+AR+'.\\/])('+A+')[ \\t]*\\/[ \\t]*('+A+')(?![\\w'+AR+'\\/])';
var TK='(?:'+FRs+'|\\d*'+UF+'|\\d+(?:\\.\\d+)?|(?<![\\w'+AR+'])\\d*'+V+'(?![\\w'+AR+'])|[÷×+−=()])';
var RUN=new RegExp(TK+'(?:[ \\t]*'+TK+')*','g');
var FR=new RegExp(FRs+'|('+UF+')','g');
var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1,SELECT:1,TITLE:1,PRE:1,CODE:1,NOSCRIPT:1};
function bad(n){for(var p=n.parentNode;p;p=p.parentNode){if(p.nodeType!==1)continue;if(SKIP[p.nodeName]||(p.namespaceURI&&p.namespaceURI.indexOf('svg')>-1)||(p.getAttribute&&p.getAttribute('lang')==='en')||p.classList&&(p.classList.contains('fr')||p.classList.contains('nofrac')||p.classList.contains('mr')||p.classList.contains('mx'))||p.isContentEditable)return true;}return false;}
function strip(x){x=x.trim();if(x[0]==='('&&x[x.length-1]===')'){var d=0,ok=1;for(var i=0;i<x.length-1;i++){if(x[i]==='(')d++;else if(x[i]===')'){d--;if(d===0){ok=0;break;}}}if(ok)x=x.slice(1,-1).trim();}return x;}
function mkfr(n,d){var e=document.createElement('span');e.className='fr';
  var a=document.createElement('span');a.className='n';a.textContent=strip(n);
  var s=document.createElement('span');s.className='s';s.textContent='/';
  var b=document.createElement('span');b.className='d';b.textContent=strip(d);e.append(a,s,b);return e;}
function okfr(q){var t=(q[1]||'')+(q[2]||'');return /[\d(]/.test(t)&&!/[A-Za-z]{2,}/.test(t);}
var EXR=/(?<=[\w\u0621-\u064A)\]²³])\^(\(?[-−]?\d+(?:\.\d+)?\)?|[-−]?[سصعنمa-zA-Z]\b|\{[^{}\n]{1,8}\})/g;
function fixExp(t){
  var s=t.nodeValue;if(s.indexOf('^')<0||bad2(t))return null;
  EXR.lastIndex=0;var f=document.createDocumentFragment(),i=0,m,out=[],did=0;
  while((m=EXR.exec(s))){did=1;if(m.index>i){var tn=document.createTextNode(s.slice(i,m.index));f.appendChild(tn);out.push(tn);}
    var ex=m[1].replace(/^[({]|[)}]$/g,'').replace(/-/g,'−');
    var c=document.createElement('span');c.className='ec';c.textContent='^';
    var e=document.createElement('sup');e.className='ex';e.textContent=ex;f.append(c,e);i=m.index+m[0].length;}
  if(!did)return null;
  if(i<s.length){var tl=document.createTextNode(s.slice(i));f.appendChild(tl);out.push(tl);}
  t.parentNode.replaceChild(f,t);return out;
}
function bad2(n){for(var p=n.parentNode;p;p=p.parentNode){if(p.nodeType!==1)continue;if(SKIP[p.nodeName]||(p.namespaceURI&&p.namespaceURI.indexOf('svg')>-1)||p.isContentEditable||(p.classList&&p.classList.contains('ex')))return true;}return false;}
function fix(t){
  var xs=fixExp(t);if(xs){xs.forEach(fix2);return;}fix2(t);}
function fix2(t){
  var s=t.nodeValue;if(!/\d\s*\/\s*[\d(سصعمنكل]|[(سصعمنكل²³]\s*\/|[½⅓⅔¼¾⅕⅖⅗⅘⅙⅛⅜⅝⅞]/.test(s)||bad(t))return;
  var f=document.createDocumentFragment(),i=0,m,did=0;RUN.lastIndex=0;
  while((m=RUN.exec(s))){var r=m[0];if(!r.length){RUN.lastIndex++;continue;}
    FR.lastIndex=0;var qs=[],q;while((q=FR.exec(r))){if(q[3]||okfr(q))qs.push(q);}
    if(!qs.length)continue;
    if(/\d\/\d+\/\d/.test(r))continue;
    did=1;if(m.index>i)f.appendChild(document.createTextNode(s.slice(i,m.index)));
    var w=document.createElement('span');w.className='mr';var j=0;
    qs.forEach(function(q){
      var pre=r.slice(j,q.index),mm=pre.match(/(\d+)\s*$/),host=w;
      if(mm){pre=pre.slice(0,pre.length-mm[0].length);}
      if(pre)w.appendChild(document.createTextNode(pre));
      if(mm){host=document.createElement('span');host.className='mx';host.appendChild(document.createTextNode(mm[0].replace(/\s*$/,' ')));w.appendChild(host);}
      var n,d;if(q[3]){var u=UFM[q[3]].split('/');n=u[0];d=u[1];}else{n=q[1];d=q[2];}
      host.appendChild(mkfr(n,d));j=q.index+q[0].length;});
    if(j<r.length)w.appendChild(document.createTextNode(r.slice(j)));
    f.appendChild(w);i=m.index+r.length;}
  if(!did)return;
  if(i<s.length)f.appendChild(document.createTextNode(s.slice(i)));
  t.parentNode.replaceChild(f,t);
}
function scan(root){
  if(root.nodeType===3){fix(root);return;}if(root.nodeType!==1)return;
  var w=document.createTreeWalker(root,4,null),a=[],n;while((n=w.nextNode()))a.push(n);a.forEach(fix);
}
var q=[],pend=0;
function flush(){pend=0;var a=q;q=[];a.forEach(function(n){if(n.isConnected)scan(n);});}
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){q.push(n);});if(m.type==='characterData')q.push(m.target);});if(!pend){pend=1;requestAnimationFrame(flush);}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
function init(){scan(document.body);}
if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();
