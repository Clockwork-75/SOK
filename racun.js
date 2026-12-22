'use strict'
// Računi: tko trenira na ovom uređaju i sinkronizacija s poslužiteljem.
// Svaki korisnik ima svoje ključeve u pregledniku (olovka.<id>.<ključ>); poslužitelj čuva iste ključeve s vremenom zadnje promjene.
const Racun=(()=>{
const LOK=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
const API=LOK?`http://${location.hostname}:8790/sok`:'https://v2202612484810582346.ultrasrv.de/sok'
const KLJUCEVI=['glas','postavke','povijest','program','programi','provjere','samo','slog','zvuk']
const LS=localStorage,j=(k,d)=>{try{return JSON.parse(LS.getItem(k))??d}catch{return d}},z=(k,v)=>{try{LS.setItem(k,JSON.stringify(v))}catch{}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let racuni=j('sok.racuni',[]),aktivan=LS.getItem('sok.aktivan')
if(!racuni.some(r=>r.id==aktivan))aktivan=null
const ja=()=>racuni.find(r=>r.id==aktivan)
const pref=id=>'olovka.'+id+'.'
const kljuc=k=>pref(aktivan||'nitko')+k
const meta=()=>j(pref(aktivan)+'_meta',{k:{},sink:0})
const spremiMetu=m=>z(pref(aktivan)+'_meta',m)
const bez=()=>LS.getItem('sok.bez')
const stanje={posao:false,greska:'',zadnja:meta().sink,mozeSad:()=>true,naPromjenu:()=>{}}
let tajmer

function promjena(k){if(!aktivan)return;const m=meta();m.k[k]={...m.k[k],t:Date.now(),p:0};spremiMetu(m);clearTimeout(tajmer);tajmer=setTimeout(sinkroniziraj,2500)}
const neposlano=()=>Object.values(meta().k).some(x=>!x.p)

async function zovi(put,tijelo,token){
  const r=await fetch(API+put,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(tijelo||{}),signal:AbortSignal.timeout(12000)})
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(d.greska||'Poslužitelj ne odgovara.'),{kod:r.status});return d}

// povijest: zadrži sve lokalne treninge i dodaj one s drugog uređaja nastale nakon zadnje sinkronizacije
// spajanje povijesti s dva uređaja: nijedan trening se ne gubi; kod istog treninga vrijedi kasniji ispravak (iz), a obrisani se ne vraćaju
function spojiPovijest(lok,srv,obr=[]){const m=new Map();for(const x of[...(srv||[]),...lok]){if(!x||!x.ts||obr.includes(x.ts))continue;const y=m.get(x.ts);if(!y||(x.iz||0)>=(y.iz||0))m.set(x.ts,x)}return[...m.values()].sort((a,b)=>b.ts-a.ts).slice(0,500)}
function obrisan(ts){z(kljuc('obrisano'),[ts,...j(kljuc('obrisano'),[])].slice(0,200))}

async function sinkroniziraj(){
  const r=ja();if(!r||stanje.posao)return false
  if(!stanje.mozeSad()){clearTimeout(tajmer);tajmer=setTimeout(sinkroniziraj,20000);return false}
  stanje.posao=true;let promijenjeno=false
  try{
    const d=await zovi('/sinkroniziraj',{},r.token),m=meta(),gotovo={}
    if(d.ime&&d.ime!=r.ime){r.ime=d.ime;z('sok.racuni',racuni)}
    for(const[k,s]of Object.entries(d.kljucevi||{})){if(!KLJUCEVI.includes(k))continue
      const l=m.k[k]||{t:0,p:1,s:0};if(s.t==l.s&&l.p)continue
      if(!l.p&&s.t!=l.s){                                  // promijenjeno i ovdje i drugdje
        if(k=='povijest'||k=='provjere'){const sp=spojiPovijest(j(kljuc(k),[]),s.v,j(kljuc('obrisano'),[]));z(kljuc(k),sp);m.k[k]={t:Date.now(),p:0,s:s.t};promijenjeno=true;continue}
        if(s.t>=l.t){z(kljuc(k),s.v);m.k[k]={t:s.t,p:1,s:s.t};promijenjeno=true}else m.k[k]={...l,s:s.t};continue}
      if(l.p&&s.t>l.t){z(kljuc(k),s.v);m.k[k]={t:s.t,p:1,s:s.t};promijenjeno=true}else m.k[k]={...l,s:s.t}}
    const pr={};for(const k of KLJUCEVI){const l=m.k[k];if(l&&!l.p){const v=LS.getItem(kljuc(k));pr[k]={v:v==null?null:JSON.parse(v),t:l.t};gotovo[k]=l.t}}
    spremiMetu(m)
    if(Object.keys(pr).length){const d2=await zovi('/sinkroniziraj',{promjene:pr},r.token),m2=meta()
      for(const k in gotovo){const s=d2.kljucevi?.[k];if(m2.k[k]&&m2.k[k].t==gotovo[k])m2.k[k]={...m2.k[k],p:1,s:s?s.t:m2.k[k].s}}spremiMetu(m2)}
    const m3=meta();m3.sink=Date.now();spremiMetu(m3);stanje.zadnja=m3.sink;stanje.greska=''
  }catch(e){stanje.greska=e.kod==401?'prijava':navigator.onLine?e.message:'bez mreže';if(e.kod==401)prijavaIstekla()}
  finally{stanje.posao=false}
  if(promijenjeno)stanje.naPromjenu()
  return promijenjeno}

// stari podaci od prije računa (olovka.<ključ>) prelaze u prvi račun na uređaju; vrijeme 1 znači: ono što je već na poslužitelju je važnije
// podaci koji već leže na uređaju bez računa: iz vremena prije računa, iz vježbanja bez računa i iz uklonjenog računa istog imena
const mjesta=(ime,id)=>['olovka.nitko.',...racuni.filter(r=>r.id!=id&&ime&&r.ime.toLowerCase()==ime.toLowerCase()).map(r=>pref(r.id)),...(LS.getItem('sok.preneseno')?[]:['olovka.'])]
const imaU=p=>KLJUCEVI.some(k=>LS.getItem(p+k)!=null)
function prenesiStare(L){const m=meta();for(const p of L)for(const k of KLJUCEVI){const v=LS.getItem(p+k);if(v==null)continue;const ima=LS.getItem(kljuc(k));if(ima==null){LS.setItem(kljuc(k),v);m.k[k]={t:k=='povijest'?Date.now():1,p:0,s:0}}else if(k=='povijest'||k=='provjere'){z(kljuc(k),spojiPovijest(j(kljuc(k),[]),j(p+k,[])));m.k[k]={...m.k[k],t:Date.now(),p:0}}}
  spremiMetu(m);for(const p of L){for(const k of KLJUCEVI)LS.removeItem(p+k);if(p!='olovka.')LS.removeItem(p+'_meta')}LS.setItem('sok.preneseno','1')}
const imaStarih=()=>mjesta().some(imaU)

function postavi(d,prenesi){racuni=racuni.filter(r=>r.id!=d.id);racuni.unshift({id:d.id,ime:d.ime,token:d.token});aktivan=d.id;z('sok.racuni',racuni);LS.setItem('sok.aktivan',d.id);LS.removeItem('sok.bez');const M=mjesta(d.ime,d.id),isto=M.filter(p=>!/^olovka\.(nitko\.)?$/.test(p));prenesiStare(prenesi?M:isto);racuni=racuni.filter(r=>r.id==d.id||r.ime.toLowerCase()!=d.ime.toLowerCase());z('sok.racuni',racuni)}
const uredjaj=()=>/iPad/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)?'iPad':/iPhone/.test(navigator.userAgent)?'iPhone':/Android/.test(navigator.userAgent)?'Android':'Računalo'

// ── zaslon prijave ──
let el,nacin='prijava',istekao=null
function prijavaIstekla(){istekao=ja()?.ime||null;const r=ja();if(r){r.token=null;z("sok.racuni",racuni)}nacin="prijava";zaslon()}
function zaslon(poruka=''){
  el??=document.body.appendChild(Object.assign(document.createElement('section'),{id:'racun'}));el.hidden=false;document.body.classList.add('prijava')
  const drugi=racuni.filter(r=>r.token&&r.id!=aktivan),novi=nacin=='novi',stari=imaStarih()
  el.innerHTML=`<div class="racun-okvir"><h1 aria-label="ŠOK">${typeof LOGO!="undefined"?LOGO:"ŠOK"}</h1>
  ${drugi.length?`<div class="skupina"><h2>Tko trenira?</h2><div class="racuni">${drugi.map(r=>`<button class="gumb lagan" data-r="${esc(r.id)}">${esc(r.ime)}</button>`).join('')}</div></div><p class="ili">ili</p>`:''}
  <div class="niz"><button class="cip" data-n="prijava" aria-pressed="${!novi}">Imam račun</button><button class="cip" data-n="novi" aria-pressed="${novi}">Novi račun</button></div>
  <form id="racunforma" class="skupina">${istekao&&!novi?`<p>Prijava za ${esc(istekao)} je istekla. Upiši lozinku još jednom.</p>`:''}
  <label for="rime"><b>Ime</b></label><div class="pitaj"><input id="rime" name="ime" maxlength="24" autocomplete="username" autocapitalize="words" enterkeyhint="next" required value="${esc(istekao&&!novi?istekao:'')}"></div>
  <label for="rloz"><b>Lozinka</b>${novi?' <span class="sitno">barem 8 znakova</span>':''}</label><div class="pitaj"><input id="rloz" name="lozinka" type="password" minlength="8" maxlength="200" autocomplete="${novi?'new-password':'current-password'}" enterkeyhint="go" required><button type="button" class="cip" data-p="1">Prikaži</button></div>
  ${stari?`<label class="kvacica"><input type="checkbox" name="prenesi" ${novi||!racuni.length?'checked':''}> Prenesi treninge koji su već na ovom uređaju u ovaj račun</label>`:''}
  <p class="greska" role="alert">${esc(poruka)}</p><button class="gumb crven">${novi?'Napravi račun':'Prijavi se'}</button></form>
  <p class="sitno">${novi?'Odobrenje nije potrebno. Ime vide samo oni koji se prijavljuju na istom uređaju.':'Zaboravljenu lozinku može vratiti samo vlasnik aplikacije.'} Treninzi se čuvaju na privatnom poslužitelju u Njemačkoj i služe samo za prijenos između tvojih uređaja.</p>
  ${aktivan&&ja()?.token||bez()&&spremanApp?`<button class="gumb lagan mali" data-x="1">Natrag</button>`:`<button class="gumb lagan mali" data-b="1">Vježbaj bez računa</button><p class="sitno">Treninzi ostaju na ovom uređaju. Kad se prijaviš, prenesu se u račun.</p>`}</div>`
  if(!drugi.length||istekao)setTimeout(()=>el.querySelector(istekao&&!novi?'#rloz':'#rime')?.focus(),50)}
function zatvori(){if(el)el.hidden=true;document.body.classList.remove('prijava')}
let gotov;const spreman=new Promise(y=>gotov=y)
document.addEventListener('click',e=>{if(!el||el.hidden||!el.contains(e.target))return;const b=e.target.closest('button');if(!b)return
  if(b.dataset.n){nacin=b.dataset.n;zaslon()}else if(b.dataset.p){const i=el.querySelector('#rloz');i.type=i.type=='password'?'text':'password';b.textContent=i.type=='password'?'Prikaži':'Sakrij'}
  else if(b.dataset.r){LS.setItem('sok.aktivan',b.dataset.r);location.reload()}else if(b.dataset.x)zatvori();else if(b.dataset.b){LS.setItem('sok.bez','1');LS.removeItem('sok.aktivan');if(spremanApp||aktivan)return location.reload();zatvori();gotov()}})
document.addEventListener('submit',async e=>{if(e.target.id!='racunforma')return;e.preventDefault();e.stopImmediatePropagation()
  const f=e.target,b=f.querySelector('.gumb'),ime=f.ime.value.trim(),loz=f.lozinka.value,prenesi=!!f.prenesi?.checked
  if(nacin=='novi'&&loz.length<8)return zaslon('Lozinka neka ima barem 8 znakova.')
  b.disabled=true;b.textContent='Trenutak…'
  try{const d=await zovi(nacin=='novi'?'/racun':'/prijava',{ime,lozinka:loz,uredjaj:uredjaj()}),bio=aktivan;postavi(d,prenesi);istekao=null
    if(bio&&bio!=d.id||spremanApp)return location.reload()
    await sinkroniziraj();zatvori();gotov()}
  catch(x){const pr=nacin;zaslon(x.kod?x.message:navigator.onLine===false?'Uređaj nije na internetu.':'Internet radi, ali poslužitelj ne odgovara. Do popravka možeš vježbati bez računa.');nacin=pr;const i=el.querySelector('#rime');if(i)i.value=ime}},true)
let spremanApp=false

// aplikacija čeka ovo prije prvog crtanja: prijavljen korisnik i (ako ide brzo) svježi podaci
async function pripremi(){
  if(!ja()?.token&&bez()&&!aktivan);
  else if(!ja()?.token){istekao=ja()?.ime||null;zaslon();await spreman}
  else await Promise.race([sinkroniziraj(),new Promise(y=>setTimeout(y,2500))])
  spremanApp=true}
function odjava(){const r=ja();if(!r)return;if(r.token)zovi('/odjava',{},r.token).catch(()=>{})
  for(const k of[...KLJUCEVI,'_meta'])LS.removeItem(pref(r.id)+k)
  racuni=racuni.filter(x=>x.id!=r.id);z('sok.racuni',racuni);LS.removeItem('sok.aktivan');location.reload()}
async function lozinka(stara,nova){return zovi('/lozinka',{stara,nova},ja().token)}

addEventListener('online',()=>sinkroniziraj())
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sinkroniziraj()})
setInterval(()=>{if(!document.hidden)sinkroniziraj()},300000)

return{kljuc,promjena,obrisan,sinkroniziraj,pripremi,odjava,lozinka,neposlano,stanje,ime:()=>ja()?.ime||'Bez računa',prijavljen:()=>!!ja()?.token,zovi:(put,t)=>zovi(put,t,ja()?.token),API,token:()=>ja()?.token,drugi:()=>racuni.filter(r=>r.id!=aktivan).length,promijeni:()=>{nacin='prijava';zaslon()}}
})()
