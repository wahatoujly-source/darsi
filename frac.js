/* يحوّل a/b إلى كسر عمودي (بسط فوق مقام) في كل نصوص الصفحة */
(function(){
if(window.__fracOn)return;window.__fracOn=1;
var st=document.createElement('style');
st.textContent='.fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.2;margin:0 .15em;direction:ltr;unicode-bidi:isolate;font-size:.95em;text-align:center}.fr .n{border-bottom:.09em solid currentColor;padding:0 .22em .04em}.fr .d{padding:.04em .22em 0}.fr .s{display:none}';
(document.head||document.documentElement).appendChild(st);
var RE=/(?<![\d\/.:\w])(\d{1,5})\/(\d{1,5})(?![\d\/:\w])/g,SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1,SELECT:1,TITLE:1,PRE:1,CODE:1,NOSCRIPT:1};
function bad(n){for(var p=n.parentNode;p;p=p.parentNode){if(p.nodeType!==1)continue;if(SKIP[p.nodeName]||(p.namespaceURI&&p.namespaceURI.indexOf('svg')>-1)||p.classList&&(p.classList.contains('fr')||p.classList.contains('nofrac'))||p.isContentEditable)return true;}return false;}
var TK='(?:(?<![\\d\\/.:\\w])\\d{1,5}\\/\\d{1,5}(?![\\d\\/:\\w])|\\d+(?:\\.\\d+)?|[÷×+−=()])';
var RUN=new RegExp(TK+'(?:\\s*'+TK+')*','g'),FR=/(\d{1,5})\/(\d{1,5})/g;
function fix(t){
  var s=t.nodeValue;if(!/\d\/\d/.test(s)||bad(t))return;
  var f=document.createDocumentFragment(),i=0,m,did=0;RUN.lastIndex=0;
  while((m=RUN.exec(s))){var r=m[0];if(!/\d\/\d/.test(r)||/\/\d+\//.test(r))continue;did=1;
    if(m.index>i)f.appendChild(document.createTextNode(s.slice(i,m.index)));
    var w=document.createElement('span');w.style.cssText='direction:rtl;unicode-bidi:isolate;display:inline';
    var j=0,q;FR.lastIndex=0;
    while((q=FR.exec(r))){var pre=r.slice(j,q.index),mm=pre.match(/(\d+)\s+$/),host=w;
      if(mm){pre=pre.slice(0,pre.length-mm[0].length);}
      if(pre)w.appendChild(document.createTextNode(pre));
      if(mm){host=document.createElement('span');host.style.cssText='direction:ltr;unicode-bidi:isolate;display:inline';host.appendChild(document.createTextNode(mm[0]));w.appendChild(host);}
      var e=document.createElement('span');e.className='fr';
      e.innerHTML='<span class="n">'+q[1]+'</span><span class="s">/</span><span class="d">'+q[2]+'</span>';host.appendChild(e);j=q.index+q[0].length;}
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
