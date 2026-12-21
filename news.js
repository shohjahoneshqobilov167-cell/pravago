/* Prava.Go — kanal yangiliklari (PythonAnywhere /api/news) */
(function(){
var API='https://00001111.pythonanywhere.com';
var OK={B:1,STRONG:1,I:1,EM:1,U:1,S:1,BLOCKQUOTE:1,CODE:1,BR:1,A:1};
function clean(html){
  var d=new DOMParser().parseFromString('<div>'+html+'</div>','text/html').body.firstChild,out=document.createElement('div');
  (function walk(src,dst){src.childNodes.forEach(function(n){
    if(n.nodeType===3){dst.appendChild(document.createTextNode(n.nodeValue));return}
    if(n.nodeType!==1||n.tagName==='SCRIPT'||n.tagName==='STYLE')return;
    if(!OK[n.tagName]){walk(n,dst);return}
    var e=document.createElement(n.tagName.toLowerCase());
    if(n.tagName==='A'){var h=n.getAttribute('href')||'';if(!/^https:\/\//.test(h)){walk(n,dst);return}e.href=h;e.target='_blank';e.rel='noopener'}
    walk(n,e);dst.appendChild(e)})})(d,out);
  /* oddiy matndagi https havolalarni bosiladigan qilish */
  var tw=document.createTreeWalker(out,NodeFilter.SHOW_TEXT),ts=[];while(tw.nextNode())ts.push(tw.currentNode);
  ts.forEach(function(t){if(t.parentNode.closest&&t.parentNode.closest('a'))return;var p=t.nodeValue.split(/(https:\/\/[^\s<]+|@[A-Za-z0-9_]{5,})/);if(p.length<2)return;
    var f=document.createDocumentFragment();p.forEach(function(x,i){if(i%2){var a=document.createElement('a');a.href=x[0]==='@'?'https://t.me/'+x.slice(1):x;a.textContent=x;a.target='_blank';a.rel='noopener';f.appendChild(a)}else if(x)f.appendChild(document.createTextNode(x))});t.parentNode.replaceChild(f,t)});
  return out;
}
var MO=['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'];
function dt(ts){if(!ts)return'';var d=new Date(ts*1000);return d.getDate()+' '+MO[d.getMonth()]+' '+d.getFullYear()}
function card(it){
  var a=document.createElement('article');a.className='nwc';
  var im=document.createElement('img');im.loading='lazy';im.decoding='async';im.alt='';im.src=API+it.img;im.onerror=function(){im.remove()};a.appendChild(im);
  var b=document.createElement('div');b.className='nwb';
  var t=document.createElement('time');t.textContent=dt(it.ts);b.appendChild(t);
  var tx=clean(it.html);tx.className='nwt';b.appendChild(tx);
  var l=document.createElement('a');l.className='nwl';l.href=it.link;l.target='_blank';l.rel='noopener';l.textContent='Kanalda ochish →';b.appendChild(l);
  a.appendChild(b);return a;
}
document.querySelectorAll('[data-news]').forEach(function(box){
  var n=+box.dataset.news||6,sec=box.closest('[data-news-sec]');
  fetch(API+'/api/news?limit='+n).then(function(r){return r.json()}).then(function(j){
    var it=(j&&j.items)||[];
    if(!it.length){if(sec&&sec.dataset.newsSec==='hide')sec.hidden=true;else box.innerHTML='<p class="nwe">Hozircha yangilik yo\'q. Tez orada shu yerda paydo bo\'ladi.</p>';return}
    box.innerHTML='';it.forEach(function(x){box.appendChild(card(x))});
  }).catch(function(){if(sec&&sec.dataset.newsSec==='hide')sec.hidden=true;else box.innerHTML='<p class="nwe">Yangiliklarni yuklab bo\'lmadi. Keyinroq qayta urinib ko\'ring.</p>'});
});
})();
