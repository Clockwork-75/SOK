// Dnevnik: upisana ponavljanja, ciljevi za sljedeći put, rekordi, tjedni ritam i prilagodba današnjeg treninga.
// Upis živi u povijesti treninga: z.log = {vježba: [[broj, kg, rezerva, sekunde rada], …]}; rezerva je koliko bi ih još moglo, null = nije upisano.
'use strict'
Object.assign(IZVORI,{
 pracenje:['Harkin 2016, 138 studija','https://pubmed.ncbi.nlm.nih.gov/26479070/'],
 ponavljanja:['Plotkin 2022','https://pubmed.ncbi.nlm.nih.gov/36199287/'],
 rezerva:['Halperin 2022','https://pubmed.ncbi.nlm.nih.gov/34542869/']})
const NAJ_POVIJEST=500
const Dnevnik=(()=>{
const IZDRZAJ=new Set('wallsit wallsit1 plankpod longlever bocniplank hollow lsit reverseplank stojnarukama loptaplank bearplank copenhagen'.split(' '))
const PRAG=20 // ponavljanja u seriji nakon kojih je vježba bez utega „svladana” (procjena)
const jed=id=>IZDRZAJ.has(id)?'s':'pon',saUtegom=id=>(VJ[id].opr||[]).some(o=>o=='Bučice'||o=='Girja')
// utezi koje korisnik ima; bez popisa vrijedi staro pravilo +1 ili +2 kg
let imam={};const postaviUtege=u=>{imam=u||{}},tezine=id=>[...new Set((VJ[id].opr||[]).flatMap(o=>imam[o]||[]))].sort((a,b)=>a-b)
const susjedni=(id,kg,d)=>{const T=tezine(id);if(!T.length)return Math.max(0,Math.min(200,kg+d*(kg+Math.min(0,d)>=10?1:.5)));return d>0?T.find(x=>x>kg+.01)??kg:[...T].reverse().find(x=>x<kg-.01)??0}
const sr=a=>a.reduce((x,y)=>x+y,0)/a.length
// svi upisi jedne vježbe, najnoviji prvi
const upisi=(pov,id)=>pov.filter(z=>z.log?.[id]?.length).map(z=>({ts:z.ts,s:z.log[id]}))
// broj po kojem se serije uspoređuju: s utegom procjena najveće težine (Epley), bez utega sam broj
const ocjena=x=>x[1]>0?x[1]*(1+x[0]/30):x[0]
const najbolja=s=>s.reduce((a,x)=>ocjena(x)>ocjena(a)?x:a,s[0])
// ljestvice: isti pokret, sve zahtjevniji; bira se prva varijanta koju dopuštaju oprema, koljeno i skokovi
const LJESTVE=Object.fromEntries(`sklekpovis:sklek,sklekkoljena;sklekkoljena:sklek;sklek:sklekdecline,uskisklek;uskisklek:diamond;diamond:archer,pseudoplanche;sirokisklek:archer;sklekstanka:diamond;sklekdecline:archer,pseudoplanche;sklekpeta:diamond;sklekrame:sklekT;sklekT:archer;hindu:pikesklek;pikesklek:stojnarukama;dips:diamond
cucstolac:cucanj;cucanj:goblet,cossack;sumo:goblet,cossack;uski:goblet,pistol;pulsni:goblet,cossack;cucstrana:cossack;cossack:pistol;wallsit:wallsit1;wallsit1:pistol;iskoraknatrag:iskoraknatragteg,bugarski;iskorak:iskoraknatragteg,bugarski;iskorakbok:iskorakbokteg,cossack;iskoraknaprijed:hodiskoraci;hodiskoraci:hodiskoraciteg;splitsquat:bugarski,iskoraknatragteg;bugarski:pistol;stepup:stepupteg;curtsy:cossack
most:hipthrust,most1;mostmars:most1;most1:hipthrust;zabice:most;kickback:most1;klizni:nordic;goodmorning:rdl;hidrant:bocnonoga;bocnonoga:bocninoga;loptamost:loptapregib;loptapregib:nordic
plankpod:bodysaw,longlever;planknoga:longlever;bodysaw:longlever;loptaplank:stirpot;rollout:stirpot;loptanoge:loptakoljena;loptakoljena:loptapike;bocniplank:bocnikuk;bocnikuk:bocninoga,bocnirot;bocninoga:copenhagen;bearplank:bearcrawl;deadbug:hollow;loptadeadbug:hollow;hollow:hollowrock;hollowrock:vup;skarice:hollow;heeltaps:bicikl;bicikl:brisaci;reversecrunch:dizanjenogu;dizanjenogu:brisaci,dragonflag;situp:situpteg,vup;loptacrunch:situp;pikecrunch:vup
superman:supermanlakti,archrock;plivaci:archrock;supermanlakti:archrock;birddog:birddogrow;reverseplank:veslanjestol;ytw:reversefly,plivaci;andeo:plivaci`.split(/[;\n]/).map(x=>x.split(':')).map(([a,b])=>[a,b.split(',')]))
const tezaId=(id,smije)=>(LJESTVE[id]||[]).find(t=>VJ[t]&&smije(VJ[t]))||null
// cilj za sljedeću seriju: malo više od prošlog puta ako je ostalo snage, isto ako nije
function cilj(pov,id,rad,sad=Date.now()){const U=upisi(pov,id);if(!U.length)return null
  const z=U[0],kg=Math.max(...z.s.map(x=>x[1]||0)),S=z.s.filter(x=>(x[1]||0)==kg),n0=sr(S.map(x=>x[0])),r=S.map(x=>x[2]).filter(x=>x!=null),rez=r.length?sr(r):null,dana=(sad-z.ts)/DAN,izd=IZDRZAJ.has(id)
  const o={kg,prosli:{n:Math.round(n0),naj:Math.max(...S.map(x=>x[0])),kg,ts:z.ts},rez,jed:jed(id)}
  if(izd){o.n=Math.min(rad,Math.max(5,Math.round((dana>14?n0*.85:n0+(rez==null||rez>=2?5:rez>=1?3:0))/1)));o.pun=o.n>=rad;return o}
  const f=rad/(sr(S.map(x=>x[3]||rad))||rad),n1=n0*(f>1?Math.pow(f,.8):f) // u duljoj seriji ritam padne
  if(dana>14){o.n=Math.max(1,Math.round(n1*.9));o.stanka=1;return o}
  // upisana težina nije na popisu utega: preračunaj na najbližu koju imaš
  if(kg>0){const T=tezine(id);if(T.length&&!T.some(x=>Math.abs(x-kg)<.3)){const b=T.reduce((a,x)=>Math.abs(x-kg)<Math.abs(a-kg)?x:a);o.vise=b;o.n=Math.max(3,Math.min(30,Math.floor(30*(kg*(1+(n1+(rez??1.5))/30)/b-1)-1)));return o}}
  if(kg>0){const T=tezine(id),v=T.length?T.find(x=>x>kg+.01):null
    // s popisom utega: skoči kad procjena (Epley) kaže da bi s težim išlo barem 6 uz rezervu
    if(v&&n0>=10&&(rez==null||rez>=1)){const e=kg*(1+(n1+(rez??1.5))/30),n2=Math.floor(30*(e/v-1)-1.5);if(n2>=6){o.vise=v;o.n=Math.min(n2,Math.round(n1));return o}}
    if(T.length&&!v&&n0>=15&&rez>=2)o.vrh=1
    if(!T.length&&n0>=15&&rez>=2){o.vise=kg+(kg>=12?2:1);o.n=Math.max(5,Math.round(n1*.85));return o}}
  o.n=Math.max(1,Math.round(n1)+(rez==null?1:rez>=3?2:rez>=1?1:0));return o}
// svladana vježba: dva treninga zaredom puno ponavljanja uz rezervu; tada je teža varijanta korisnija od još ponavljanja
function svladana(pov,id,smije){if(saUtegom(id))return null;const t=tezaId(id,smije);if(!t)return null;const U=upisi(pov,id).slice(0,2);if(U.length<2)return null
  return U.every(u=>{const r=u.s.map(x=>x[2]).filter(x=>x!=null);if(!r.length||sr(r)<2)return false;return IZDRZAJ.has(id)?u.s.every(x=>x[0]>=(x[3]||40)-1):sr(u.s.map(x=>x[0]))>=PRAG})?t:null}
const svladane=(pov,smije)=>{const m=new Map();for(const id of new Set(pov.slice(0,40).flatMap(z=>Object.keys(z.log||{}))))if(VJ[id]){const t=svladana(pov,id,smije);if(t&&!upisi(pov,t).length)m.set(id,t)}return m}
// rekord: bolje od svega prije; prvi upis je početna vrijednost, ne rekord
function rekord(prije,id,x){const U=upisi(prije,id);if(!U.length)return false;return U.every(u=>u.s.every(y=>ocjena(y)<ocjena(x)-1e-9))}
function rekordi(pov,z){const ost=pov.filter(x=>x.ts<z.ts),L=[];for(const id in z.log||{})if(VJ[id]&&z.log[id].length){const n=najbolja(z.log[id]);if(rekord(ost,id,n)){const p=upisi(ost,id).flatMap(u=>u.s).reduce((a,y)=>ocjena(y)>ocjena(a)?y:a);L.push({id,n,p})}}return L}
const tekst=(x,id)=>IZDRZAJ.has(id)?`${x[0]} s`:x[1]>0?`${x[0]}\u00a0×\u00a0${String(x[1]).replace('.',',')}\u00a0kg`:`${x[0]}`

// ── tjedni ritam ──
const pon=t=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()}
const pomakT=(t,k)=>{const d=new Date(t);d.setDate(d.getDate()+7*k);return d.getTime()}
function ritam(pov,naTj,sad=Date.now()){const P=pon(sad),br=t=>new Set(pov.filter(z=>z.ts>=t&&z.ts<pomakT(t,1)&&z.s>=300).map(z=>new Date(z.ts).toDateString())).size,ovaj=br(P);let niz=ovaj>=naTj?1:0;for(let k=1;k<520;k++){if(br(pomakT(P,-k))>=naTj)niz++;else break}
  const dani=[...Array(7)].map((_,i)=>{const d=new Date(P);d.setDate(d.getDate()+i);const a=d.getTime(),e=new Date(a);e.setDate(e.getDate()+1);return{ts:a,ima:pov.some(z=>z.ts>=a&&z.ts<e.getTime()&&z.s>=300),danas:new Date(sad).toDateString()==d.toDateString()}});return{ovaj,cilj:naTj,niz,dani}}
const minute=(pov,n,sad=Date.now())=>[...Array(n)].map((_,i)=>{const t=pomakT(pon(sad),i-n+1),e=pomakT(t,1);return{t,min:Math.round(pov.filter(z=>z.ts>=t&&z.ts<e).reduce((a,z)=>a+z.s,0)/60)}})
const danMin=(pov,t)=>{const d=new Date(t).toDateString();return Math.round(pov.filter(z=>new Date(z.ts).toDateString()==d).reduce((a,z)=>a+z.s,0)/60)}
// mišići kojima od zadnjeg jačeg rada nisu prošla dva dana
function umorni(pov,sad=Date.now()){const m={};for(const z of pov)if(sad-z.ts<2*DAN)for(const g in z.mi||{})m[g]=(m[g]||0)+z.mi[g];return Object.keys(m).filter(g=>m[g]>=3)}

// ── današnja prilagodba: umor ili malo vremena ──
function prilagodi(p,kako,dur){if(!kako)return p;const q={...p,blokovi:p.blokovi.map(b=>({...b}))}
  if(kako=='umoran'){for(const b of q.blokovi)b.serije=Math.max(1,Math.round(b.serije*(b.vrsta=='snaga'?.65:.5)));q.ime=p.ime+', lakše'}
  if(kako=='kratko'){q.toplo=300;q.isteg=300;const S=q.blokovi.filter(b=>b.vrsta=='snaga'),K=q.blokovi.filter(b=>b.vrsta!='snaga').slice(0,1);let sn=S.slice(0,S.length&&K.length?1:2);const slozi=()=>{q.blokovi=[...sn,...K]};for(const b of sn)b.serije=Math.min(3,b.serije);for(const b of K)b.serije=Math.min(3,b.serije);slozi()
    while(dur(q)>25*60+20){const k=K[0],b=[...sn].reverse().find(x=>x.serije>2);if(k&&k.serije>1)k.serije--;else if(b)b.serije--;else if(k){K.length=0;slozi()}else if(sn.length>1){sn=sn.slice(0,1);slozi()}else if(sn[0]?.serije>1)sn[0].serije--;else break}q.ime=p.ime+', kratko'}
  return q}
return{postaviUtege,tezine,susjedni,LJESTVE,IZDRZAJ,PRAG,jed,saUtegom,upisi,ocjena,najbolja,tezaId,cilj,svladana,svladane,rekord,rekordi,tekst,ritam,minute,danMin,pon,umorni,prilagodi}})()
// program: u svim danima zamijeni vježbu težom
Program.prijedji=function(p,kol,dur,id,teza){let n=0;for(const f of[0,1])this.dani(p,kol,dur)[f].forEach((x,d)=>{const kl=kol+f+d,B=x.blokovi.flatMap(b=>b.vj);if(!B.includes(id)||B.includes(teza))return;const Z=p.zamj[kl]??={},izv=Object.keys(Z).find(k=>Z[k].na==id)||id;Z[izv]={na:teza,van:[...(Z[izv]?.van||[]),id]};n++});return n}
