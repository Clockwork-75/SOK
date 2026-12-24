// Zaslon za televizor. Namjerno starija sintaksa: preglednici u televizorima kasne za mobitelima.
// Lik se crta ako televizor to može (WebGL 2), inače se vidi slika vježbe.
(function(){'use strict'
var $=function(i){return document.getElementById(i)},LOK=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),API=LOK?'http://'+location.hostname+':8790/sok':'https://v2202612484810582346.ultrasrv.de/sok'
var es=null,st=null,kad=0,lik=null,B=document.body,probaj=0,profK=''
function mm(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function tekst(id,t){var e=$(id);if(e.textContent!==t)e.textContent=t}
function nova(){fetch(API+'/ekran/nov',{method:'POST',headers:{'content-type':'application/json'},body:'{}'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){probaj=0;$('uvod').hidden=false;$('tr').hidden=true;tekst('kod',d.kod);tekst('stanje','');slusaj(d.t);clearTimeout(nova.t);nova.t=setTimeout(function(){if(!nova.sp)nova()},14*6e4)}).catch(function(){tekst('stanje','Nema veze s poslužiteljem. Pokušavam ponovno…');setTimeout(nova,Math.min(30,2+probaj++*3)*1000)})}
function slusaj(t){if(es)es.close();nova.sp=false;var gr=0;es=new EventSource(API+'/ekran/tok?t='+encodeURIComponent(t));es.onmessage=function(e){gr=0;var d=JSON.parse(e.data);if(d.kraj){es.close();return nova()}if(d.spojen){nova.sp=true;tekst('kodp','Spojeno.');tekst('kod','✓');tekst('stanje','Pokreni trening na mobitelu ili tabletu.')}else if(d.spojen===false)tekst('kodp','Na mobitelu ili tabletu u ŠOK-u otvori Televizor i upiši:');if(d.st)primi(d.st)}
  es.onerror=function(){if(es.readyState===2||++gr>8){es.close();setTimeout(nova,3000)}}}
function primi(x){st=x;kad=performance.now();if(x.kraj){$('tr').hidden=true;$('uvod').hidden=false;tekst('kodp',x.ime?x.ime+': gotovo.':'Spojeno.');tekst('kod','✓');tekst('stanje','Sljedeći trening pokreni na mobitelu ili tabletu.');B.className='';return}
  $('uvod').hidden=true;$('tr').hidden=false;var od=x.tip==='odmor'||x.tip==='priprema';B.className=(od?'odmor ':'')+(x.t?'tamno':'')
  tekst('faza',x.faza);tekst('ime',x.ime);tekst('meta',x.meta||'');tekst('uputa',x.uputa||'');tekst('slj',x.slj?'Slijedi: '+x.slj:'');$('pauza').hidden=!x.stoji;$('puls').hidden=!x.bpm;if(x.bpm)$('puls').lastElementChild.textContent=x.bpm
  var k=JSON.stringify(x.pr);if(k!==profK&&x.pr){profK=k;$('profil').innerHTML='';x.pr.forEach(function(p){var i=document.createElement('i');i.style.flex=p[0]+' 0 0';i.style.height=Math.max(12,Math.abs(p[1]))+'%';$('profil').appendChild(i)})}
  if(lik)lik.pokazi(x.id,!!x.zr,od,x.t);else{$('slika').hidden=false;var u='../slike'+(x.t?'-t':'')+'/'+x.id+'.webp';if($('slika').getAttribute('src')!==u)$('slika').src=u}}
function petlja(){requestAnimationFrame(petlja);if(!st||st.kraj)return;var o=st.o-(st.stoji?0:(performance.now()-kad)/1000),c=Math.max(0,Math.ceil(o-1e-6));tekst('sat',c>59?mm(c):String(c));B.classList.toggle('kraj',c<=3);tekst('ost','još '+mm(st.ost-(st.o-Math.max(0,o))))
  var I=$('profil').children;for(var i=0;i<I.length;i++){var v=i<st.i?'100%':i>st.i?'0%':(1-Math.max(0,o)/st.s)*100+'%';if(I[i]._v!==v){I[i]._v=v;I[i].style.setProperty('--p',v)}}
  if(lik)lik.crtaj(!!st.stoji)}
// lik: iste datoteke kao u aplikaciji, učitaju se tek ako preglednik zna WebGL 2
function ucitaj(L,f){if(!L.length)return f();var s=document.createElement('script');s.src='../'+L[0]+'.js';s.onload=function(){ucitaj(L.slice(1),f)};s.onerror=function(){f(1)};document.head.appendChild(s)}
function probajLik(){if(/[?&]slika/.test(location.search))return;try{if(!document.createElement('canvas').getContext('webgl2'))return}catch(e){return}
  if(!Array.prototype.at){Array.prototype.at=String.prototype.at=function(i){return this[i<0?this.length+i:i]}}
  ucitaj(['teksture','model','telo','kostur','misicje','lica','lice','lik','crtez','misici','pokreti','okviri','pokreti2','snimljeno','prostor','vjezbe','vjezbe2','tv/lik'],function(){if(typeof napraviLik==='function')napraviLik($('crtez'),function(l){lik=l;$('slika').hidden=true;if(st&&!st.kraj)primi(Object.assign({},st,{o:st.o-(performance.now()-kad)/1000}))},function(){lik=null;$('crtez').style.display='none';if(st&&!st.kraj)primi(st)})})}
try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(function(){})}catch(e){}
nova();petlja();probajLik()})()
