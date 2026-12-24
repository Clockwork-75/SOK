// Coach: slaže trening po pravilima iz literature. Svako pravilo nosi izvor; procjene su označene.
'use strict'
const IZVORI={
 acsm:['ACSM 2026, pregled 137 preglednih radova','https://pubmed.ncbi.nlm.nih.gov/41843416/'],
 volumen:['Pelland 2026, 67 studija','https://pubmed.ncbi.nlm.nih.gov/41343037/'],
 sesija:['Remmert 2026','https://pubmed.ncbi.nlm.nih.gov/43155272/'],
 odmor:['Singer 2024','https://pubmed.ncbi.nlm.nih.gov/39205815/'],
 redoslijed:['Nunes 2021','https://pubmed.ncbi.nlm.nih.gov/32077380/'],
 otkaz:['Robinson 2024','https://pubmed.ncbi.nlm.nih.gov/38970765/'],
 lagano:['Schoenfeld 2017','https://pubmed.ncbi.nlm.nih.gov/28834797/'],
 hiit:['Wen 2019, 53 studije','https://pubmed.ncbi.nlm.nih.gov/30733142/'],
 spoj:['Schumann 2022, 43 studije','https://pubmed.ncbi.nlm.nih.gov/34757594/'],
 oporavak:['ACE 2025','https://www.acefitness.org/continuing-education/certified/june-2025/8891/ask-ace-how-to-maximize-your-high-intensity-interval-training-workouts/'],
 par:['Meta-analiza superserija, 2025','https://pubmed.ncbi.nlm.nih.gov/39903375/'],
 napredak:['Studija napredovanja, 2024','https://pubmed.ncbi.nlm.nih.gov/38286426/'],
 prilagodba:['Meta-analiza prilagodbe, 2022','https://pubmed.ncbi.nlm.nih.gov/35038063/'],
 rpe:['Foster 2001','https://pubmed.ncbi.nlm.nih.gov/11708692/'],
 bol:['Pilot-studija vođenja po boli, 2021','https://pubmed.ncbi.nlm.nih.gov/33632313/'],
 istez:['Meta-analiza istezanja, 2025','https://pubmed.ncbi.nlm.nih.gov/39614059/'],
 toplo:['Behm 2011','https://pubmed.ncbi.nlm.nih.gov/21373870/'],
 koljeno:['Song 2023','https://pubmed.ncbi.nlm.nih.gov/37272685/'],
 procjena:['procjena, nema dobrog dokaza',null]}
const FOK={'Cijelo tijelo':GRUPE,'Leđa':['Široki leđni','Gornja leđa','Donja leđa'],'Trup':['Trbuh','Kosi trbušni','Donja leđa'],'Noge':['Kvadriceps','Stražnjica','Stražnja loža','Listovi'],'Gornji dio':['Prsa','Ramena','Triceps','Biceps','Široki leđni','Gornja leđa'],'Kondicija':[]}
const TJEDNI=10,NAJ_SESIJA=11
// izravna serija = 1, neizravna = 0,5
const PUNO_NAGL=16 // toliko serija tjedno naglasku je dovoljno, dalje se mjesto dijeli kao i inače
const udio=j=>j>=4?1:j>=2?.5:0
const serijeMisica=bl=>{const m={};for(const b of bl)if(b.vrsta!='kondicija')for(const id of b.vj)for(const g in VJ[id].mi)m[g]=(m[g]||0)+udio(VJ[id].mi[g])*b.serije;return m}
const preklapanje=(a,b)=>GRUPE.reduce((s,g)=>s+udio(a.mi[g]||0)*udio(b.mi[g]||0),0)
function tjedan(pov,sad=Date.now()){const m={};let zadnji=1e9;for(const z of pov){const h=(sad-z.ts)/36e5;if(!(h<168))continue;if(z.kond>0)zadnji=Math.min(zadnji,h);for(const g in z.mi||{})m[g]=(m[g]||0)+z.mi[g]}return{m,zadnji}}

// težina treninga 1-10; stari odgovori u tri riječi prevedeni su u brojku
const rpe=z=>z.rpe||({Prelagano:3,Taman:6,'Preteško':9})[z.tezina]||0,DAN=864e5
// razina napretka: raste kad je trening lak ili taman, pada kad je pretežak ili nakon stanke
function napredak(pov,sad=Date.now()){let n=0,pr=null;for(const z of [...pov].reverse()){if(pr&&z.ts-pr>14*DAN)n-=1.5;pr=z.ts;const e=rpe(z);if(e)n+=e<=4?1:e<=7?.5:e<=8?0:-1;n=Math.max(-2,Math.min(4,n))}if(pr&&sad-pr>14*DAN)n=Math.max(-2,n-1.5);return{n:n<0?Math.ceil(n):Math.floor(n),stanka:pr?Math.floor((sad-pr)/DAN):0}}
const sadD=pov=>(Date.now()-pov[pov.length-1].ts)/DAN
const teret=(pov,od,dо,sad=Date.now())=>pov.filter(z=>{const d=(sad-z.ts)/DAN;return d>=od&&d<dо}).reduce((a,z)=>a+rpe(z)*z.s/60,0)
// fokus koji coach bira sam: dijelovi tijela kojima ovaj tjedan najviše nedostaje serija, a nisu rađeni u zadnja dva dana
function birajFokus(pov,sad=Date.now()){const m=tjedan(pov,sad).m,sv={};for(const z of pov)if(sad-z.ts<2*DAN)for(const g in z.mi||{})if(z.mi[g]>=2)sv[g]=1
 const L=['Leđa','Trup','Noge','Gornji dio'].map((f,i)=>{const G=FOK[f];return{f,o:G.reduce((a,g)=>a+1-Math.min(1,(m[g]||0)/TJEDNI)-(sv[g]?.6:0),0)/G.length-i*.01+(i<2?.15:0)-((pov[0]?.ime||'').toLowerCase().includes(f.toLowerCase())?.45:0),s:G.reduce((a,g)=>a+(m[g]||0),0)/G.length}}).sort((a,b)=>b.o-a.o);return{fokus:L.slice(0,2).map(x=>x.f),L}}

const broj=(n,a,b,c)=>n+' '+(n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c)
// zid i ručnik ima svatko; stol i oslonac za stopala coach ne nudi, biraju se ručno
const OPREMA_UVIJEK=['Zid','Ručnik']
// cilj: koliko bi trening trebao biti težak na ljestvici 1-10
const TEZINE={lagano:{ime:'Lagano',cilj:'3 do 4',op:'Možeš razgovarati dok radiš.',rad:35,odm:30,kr:[30,30,30]},srednje:{ime:'Srednje',cilj:'5 do 6',op:'Zadihan si, ali pod kontrolom.',rad:40,odm:20,kr:[30,5,60]},tesko:{ime:'Teško',cilj:'7 do 8',op:'Zadnje sekunde serije su borba.',rad:45,odm:15,kr:[35,5,45]},jako:{ime:'Jako teško',cilj:'9 do 10',op:'Gotovo bez stanke. Ne dva dana zaredom.',rad:50,odm:10,kr:[40,5,30]}}
// koljeno se gleda samo kad je odabrano: ok (ne gleda se), cuvaj, bez
const dopusteno=(c,pov)=>{const kol=c.koljeno;return v=>v.razina<=(c.razina||2)&&(v.opr||[]).every(o=>OPREMA_UVIJEK.includes(o)||(c.oprema||[]).includes(o=='Stepenica'?'Klupa':o))&&(v.koljeno!='C'||(c.skokovi&&kol!='bez'))&&(kol!='bez'||v.koljeno=='Z')}
const zaSnagu=v=>v.vrsta!='kondicija'&&!v.uloga&&(v.vrsta=='snaga'||v.kardio<66),zaKondiciju=v=>v.vrsta=='kondicija'||(v.vrsta=='oba'&&v.kardio>=70)
// sličan učinak: isti mišići jednako jako, slična težina i sličan puls (1 = isto)
const slicnost=(a,b,kol='ok')=>{let ab=0,aa=0,bb=0;for(const g of GRUPE){const x=a.mi[g]||0,y=b.mi[g]||0;ab+=x*y;aa+=x*x;bb+=y*y}return ab/Math.sqrt(aa*bb)-.06*Math.abs(a.razina-b.razina)-.3*Math.abs(a.kardio-b.kardio)/100-(kol!='ok'&&a.koljeno=='Z'&&b.koljeno!='Z'?.1:0)}
const NAJMANJE_SLICNO=.6
// Zamjena jedne vježbe. c.zamj: izvorna vježba → {na: što je sada na tom mjestu, van: što je odbijeno}. Ostatak plana se ne dira.
function zamijeniJednu(c,pov,plan,id){const Z=c.zamj??={},izv=Object.keys(Z).find(k=>Z[k].na==id)||id,z=Z[izv]||{van:[]},blok=plan.blokovi.find(b=>b.vj.includes(id)),van=new Set([...plan.blokovi.flatMap(b=>b.vj),...Object.keys(Z),...Object.values(Z).flatMap(x=>x.van),izv,id]),uloga=blok.vrsta=='snaga'?zaSnagu:zaKondiciju,sm=dopusteno(c,pov)
 const n=VJEZBE.filter(v=>uloga(v)&&sm(v)&&!van.has(v.id)).map(v=>[v,slicnost(VJ[izv],v,c.koljeno)]).filter(x=>x[1]>=(z.van.length?NAJMANJE_SLICNO:blok.vrsta=='snaga'?.45:-9)).sort((a,b)=>b[1]-a[1])[0]
 if(!n){delete Z[izv];return{na:null,izv}}
 Z[izv]={na:n[0].id,van:[...z.van,id]};return{na:n[0].id,izv,daleko:n[1]<NAJMANJE_SLICNO}}
function slozi(c,pov,duljina){
 const zad=pov[0]||{},kol=c.koljeno,np=napredak(pov),tj=tjedan(pov),samoK=c.fokus.length==1&&c.fokus[0]=='Kondicija',zasto=[],raz=(t,...i)=>zasto.push({t,i})
 const tz=TEZINE[c.tezina]?c.tezina:'srednje',TZ=TEZINE[tz],lag=tz=='lagano',jk=tz=='tesko'||tz=='jako',R=c.razina||2,sm0=dopusteno(c,pov),sm1=dopusteno({...c,razina:Math.min(4,R+1)},pov),SV=typeof Dnevnik!='undefined'?Dnevnik.svladane(pov,sm1):new Map(),UP=typeof Uci!='undefined'&&pov.length?Uci.plan(pov,sm1):{mijenja:new Map(),odmor:new Map(),drzi:new Set()},CT=typeof Uci!='undefined'&&pov.length?Uci.ciljevi(pov,sm1):{},ctg=g=>CT[g]||TJEDNI;for(const[a,b]of UP.mijenja)if(!SV.has(a))SV.set(a,b);const zasl=new Set(SV.values()),smije=v=>sm0(v)||(zasl.has(v.id)&&sm1(v))
 const gr=new Set(c.fokus.flatMap(f=>FOK[f]));if(!gr.size)GRUPE.forEach(g=>gr.add(g))
 const toplo=c.min<=25?300:360,isteg=300,glavno=c.min*60-toplo-isteg-48
 let uS=samoK?.35:c.fokus.includes('Kondicija')?.5:.66;if(lag)uS+=.16;if(c.uS)uS=c.uS;const nagl=new Set(c.nagl||[]),man_=new Set(c.manje||[]);const svjez=tj.zadnji>=48;if(!svjez&&!jk)uS=Math.max(uS,.85)
 let rad=TZ.rad,odm=TZ.odm;const tesko=rpe(zad)>=9;if(tz=='srednje'){rad+=5*Math.max(-2,Math.min(2,np.n));if(np.n<0)odm-=5*np.n;if(tesko){rad-=np.n>0?5*np.n+5:5;odm+=5}}rad=Math.max(25,rad)
 // snaga: biraj vježbe koje najviše dodaju mišićima u fokusu kojima ovaj tjedan još nedostaje serija
 const nedavno=id=>{const i=pov.slice(0,4).findIndex(z=>(z.ids||z.vj||[]).includes(id));return i<0?0:.55-.12*i},bazen=VJEZBE.filter(v=>zaSnagu(v)&&smije(v)),oda=[],dano={}
 // napredak traži da se ista vježba vraća: one s upisom koje ne stoje imaju prednost, a barem trećina izbora ostaje nova
 const vracaj=v=>UP.drzi.has(v.id)&&!SV.has(v.id)&&tj.zadnji>=40&&oda.filter(x=>UP.drzi.has(x.id)).length<Math.ceil(brP*1.3)
 const brP=Math.max(1,Math.min(Math.floor(bazen.length/2),glavno*uS<700?1:glavno*uS<1500?2:glavno*uS<2300?3:glavno*uS<3000?4:5))
 // naglasci: dio mjesta u treningu unaprijed pripada njima, uvijek onom koji je dosad dobio najmanje
 let NG=(c.jaki||[]).map(({m,w=1})=>({w,m:m.filter(g=>(gr.has(g)||/Trbuh|trbušni|Listovi/.test(g))&&bazen.some(v=>udio(v.mi[g])==1))})).filter(x=>x.m.length&&x.m.reduce((a,g)=>a+(tj.m[g]||0),0)/x.m.length<(x.w>1?PUNO_NAGL+4:PUNO_NAGL));const serP=Math.max(2,Math.min(5,Math.round(glavno*uS/(brP*2*(rad+odm))))),previse=v=>NG.length&&Object.keys(v.mi).some(g=>(dano[g]||0)+udio(v.mi[g])>NAJ_SESIJA/serP),uNG=g=>NG.some(x=>x.m.includes(g)),kvota=NG.length?Math.max(1,Math.round(brP*2*[NG[0]?.w>1?.85:.6,.75,.85,.9][NG.length-1])):0,ispunjeno=x=>x.m.reduce((a,g)=>a+(tj.m[g]||0)/3+(dano[g]||0),0)/x.m.length/x.w
 while(oda.length<brP*2){const cg=oda.length<kvota?NG.slice().sort((a,b)=>ispunjeno(a)-ispunjeno(b))[0]:null;let n=null,s0=-9;for(const v of bazen){if(oda.includes(v)||cg&&!cg.m.some(g=>udio(v.mi[g])==1)||cg&&previse(v))continue;let s=previse(v)?-3:0;for(const g in v.mi){const u=udio(v.mi[g]),jn=uNG(g),man=Math.max(jn?.4:.15,1-((tj.m[g]||0)/(ctg(g)*(jn?1.8:1))))/(1+(dano[g]||0)*(jn?.5:.8));s+=u*man*(gr.has(g)||jn?1:.12)*(nagl.has(g)?1.6:man_.has(g)?-.5:1)*(cg?.m.includes(g)?2:1)}if(kol=='cuvaj'&&v.koljeno=='Ž')s-=.35;s-=(zasl.has(v.id)?0:vracaj(v)?-.7:nedavno(v.id))+.22*Math.max(0,R-v.razina-(np.n<0?1:0));if(SV.has(v.id))s-=.8;if(zasl.has(v.id)&&!lag&&Object.keys(v.mi).some(g=>gr.has(g)&&v.mi[g]>=3))s+=1.4;if(np.n>=3&&v.razina==R)s+=.2;if(lag&&v.razina>=R&&R>1)s-=.35;if(jk&&v.razina==R)s+=tz=='jako'?.45:.25;if(s>s0){s0=s;n=v}}if(!n){if(cg){NG=NG.filter(x=>x!=cg);continue}break}oda.push(n);for(const g in n.mi)dano[g]=(dano[g]||0)+udio(n.mi[g])}
 // parovi s najmanje zajedničkih mišića, najvažnija vježba prva
 const ost=[...oda],par=[];while(ost.length>1){const a=ost.shift();let b=0;ost.forEach((v,i)=>{if(preklapanje(a,v)<preklapanje(a,ost[b]))b=i});par.push([a,ost.splice(b,1)[0]])}
 const tPar=2*(rad+odm);let ser=par.length?Math.max(2,Math.min(5,Math.round(glavno*uS/(par.length*tPar)))):0
 const blok=s=>par.map((p,i)=>({naziv:'Snaga',vrsta:'snaga',vj:p.map(v=>v.id),serije:s,rad,odmor:odm+Math.max(0,...p.map(v=>UP.odmor.get(v.id)||0)),pauza:0}))
 const najv=s=>Math.max(0,...Object.values(serijeMisica(blok(s))));if((np.n>=3&&!tesko||tz=='jako')&&!lag&&ser&&ser<5)ser++;while(ser>2&&najv(ser)>NAJ_SESIJA)ser--
 const bl=blok(ser);let t=bl.length*(ser*tPar)
 // naglasak ide prvi, dok ima snage, i dobiva seriju koju prepusti najmanje važan par; trajanje ostaje isto
 if(NG.length&&bl.length>1){const nU=b=>b.vj.reduce((a,i)=>a+(Object.keys(VJ[i].mi).some(g=>uNG(g)&&udio(VJ[i].mi[g])==1)?1:0),0);bl.sort((a,b)=>nU(b)-nU(a));for(let i=0,j=bl.length-1;i<j;i++,j--){const a=bl[i],z=bl[j];if(nU(a)<=nU(z)||z.serije<3)continue;a.serije++;z.serije--;if(Math.max(...Object.values(serijeMisica(bl)))>NAJ_SESIJA+1){a.serije--;z.serije++}}}
 // kondicija: krugovi po dvije minute rada
 const kb=VJEZBE.filter(v=>zaKondiciju(v)&&!oda.includes(v)&&smije(v)).sort((a,b)=>b.kardio-a.kardio),lako=lag||c.lakaKond||(!svjez&&!jk)
 const izb=[];while(!c.bezKond&&izb.length<4){let n=null,s0=-9;for(const v of kb){if(izb.includes(v))continue;const s=v.kardio/100-nedavno(v.id)-.12*Math.max(0,R-v.razina)-izb.reduce((a,x)=>a+(x.fam&&x.fam==v.fam?.25:0)+(/burpee/.test(x.id)&&/burpee/.test(v.id)?.45:0)+(/climbers/.test(x.id)&&/climbers/.test(v.id)?.35:0),0);if(s>s0){s0=s;n=v}}if(!n)break;izb.push(n)}
 const kr=lako?{rad:30,odmor:30,pauza:30}:{rad:TZ.kr[0]+(izb.length==3?10:0),odmor:TZ.kr[1],pauza:TZ.kr[2]},red=izb.length?(izb.length==1?[izb[0],izb[0]]:izb.length==2&&!lako?[...izb,...izb]:izb):[],tK=red.length*(kr.rad+kr.odmor)+kr.pauza
 let krug=red.length?Math.round((glavno-t)/tK):0;const najK=lako?(c.min>=75?11:7):12;krug=Math.max(0,Math.min(najK,krug))
 // dulji trening: parovi za ostale mišiće, dok nijedan ne prijeđe najveći broj serija
 let dop=0;for(let i=0;i<8;i++){const fali=glavno-t-krug*tK;if(fali<2*tPar+20)break;const s=Math.max(2,Math.min(4,Math.round(fali/tPar))),sad=serijeMisica(bl),moze=(v,m)=>Object.keys(v.mi).every(g=>(m[g]||0)+udio(v.mi[g])*s<=NAJ_SESIJA+1),par2=[];
  for(let k=0;k<2;k++){const m={...sad};if(par2[0])for(const g in par2[0].mi)m[g]=(m[g]||0)+udio(par2[0].mi[g])*s;let n=null,s0=-99;for(const v of bazen){if(oda.includes(v)||par2.includes(v)||red.includes(v)||!moze(v,m))continue;let q=-nedavno(v.id)-.15*Math.max(0,R-v.razina);for(const g in v.mi)q+=udio(v.mi[g])*(uNG(g)?1.2:man_.has(g)?-.5:gr.has(g)?.6:1)/(1+(m[g]||0)*.5);if(par2[0])q-=preklapanje(v,par2[0])*.6;if(kol=='cuvaj'&&v.koljeno=='Ž')q-=.25;if(q>s0){s0=q;n=v}}if(n)par2.push(n)}
  if(par2.length<2)break;oda.push(...par2);dop++;bl.push({naziv:'Snaga',vrsta:'snaga',vj:par2.map(v=>v.id),serije:s,rad,odmor:odm,pauza:0});t+=s*tPar+20}
 if(red.length)krug=Math.max(krug,Math.min(najK+2,Math.floor((glavno-t)/tK)))
 if(krug>0)bl.push({naziv:'Kondicija',vrsta:'kondicija',vj:red.map(v=>v.id),serije:krug,...kr})
 for(const b of bl)b.vj=b.vj.map(i=>c.zamj?.[i]?.na||i)
 const zSve=['macka','birddog','inchworm','iskoraknatrag','most','superman','cucanj','tap'],zagr=zSve.filter(i=>kol!='bez'||VJ[i].koljeno=='Z'||i=='macka')
 const radN=new Set(bl.flatMap(b=>b.vj.flatMap(i=>Object.keys(VJ[i].mi).filter(g=>VJ[i].mi[g]>=3)))),ist=['istkobra','istpretklon','istfigura4','istkuk','istprsa','istkvadriceps'].map(i=>[i,Object.keys(VJ[i].mi).reduce((a,g)=>a+(radN.has(g)?1:0),0)]).filter(([i])=>kol!='bez'||VJ[i].koljeno=='Z').sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,4).concat('macka')
 const plan={zagr,ist,ime:c.fokus.map((f,i)=>i?f.toLowerCase():f).join(' i ').replace(/ i (?=.* i )/g,', '),toplo,isteg,blokovi:bl};let uk=duljina(plan)
 const manjak=c.min*60-uk;if(manjak>0)plan.isteg+=Math.floor(Math.min(manjak,c.min>=60?420:240)/30)*30;uk=duljina(plan)
 // obrazloženje
 const dn=serijeMisica(bl);raz(`Zadano: ${TZ.ime.toLowerCase()}, oko ${c.min} minuta. Cilj je napor ${TZ.cilj} od 10, uz ${rad} s rada i ${odm} s odmora.`,'rpe','procjena');if(jk&&(!svjez||tesko))raz(tesko?'Prošli trening bio je vrlo težak. Složio sam ovako jer je tako zadano, ali danas bi ti lakši više koristio.':'Prošli intenzivni trening bio je prije manje od 48 sati. Ako osjetiš umor, prebaci na srednje.','oporavak')
 const top=[...(Object.keys(dn).some(g=>gr.has(g))?gr:GRUPE)].filter(g=>dn[g]).sort((a,b)=>dn[b]-dn[a]).slice(0,3).map(g=>g.toLowerCase())
 if(bl.length&&par.length){raz(`Najprije snaga, dok si svjež. ${broj(bl.filter(b=>b.vrsta=='snaga').length*2,'vježba','vježbe','vježbi')} po ${broj(ser,'serija','serije','serija')}. Najviše rade ${top.join(', ').replace(/, ([^,]*)$/,' i $1')}.`,'acsm','redoslijed')
  raz(`Vježbe idu u parovima s malo zajedničkih mišića. Dok jedan radi, drugi se odmara ${odm*2+rad} s, a trening traje kraće bez gubitka učinka.`,'odmor','par')
  raz('Svaku seriju završi kad osjetiš da bi mogao još jedno do tri ponavljanja. Tada i mala težina gradi mišić.','otkaz','lagano')}
 {const V=oda.filter(v=>UP.drzi.has(v.id));if(V.length)raz(`${V.slice(0,3).map(v=>v.ime).join(', ').replace(/, ([^,]*)$/,' i $1')}: ${V.length==1?'vraća se jer na njoj imaš':'vraćaju se jer na njima imaš'} upisan rezultat koji sad možeš nadmašiti. Mijenjam ih tek kad napredak stane, a uzrok nije umor ni premalo serija.`,'varijacija','pracenje')}
 for(const[a,b]of SV)if(UP.mijenja.get(a)==b&&oda.some(v=>v.id==b))raz(`${VJ[a].ime} zadnja tri treninga stoji na mjestu. Zato tri do četiri tjedna radiš ${VJ[b].ime}, pa se vraćaš i uspoređuješ.`,'varijacija','procjena');else if(oda.some(v=>v.id==b))raz(`${VJ[a].ime}: dva puta zaredom bilo je ${Dnevnik.PRAG} ili više ponavljanja s rezervom. Zato danas dolazi teža varijanta, ${VJ[b].ime}.`,'varijante','procjena')
 for(const[id,o]of UP.odmor)if(oda.some(v=>v.id==id))raz(`${VJ[id].ime}: serije idu do kraja, a rezultat ne raste. Zato je oko nje odmor ${o} s dulji.`,'odmor','procjena')
 {const V=GRUPE.filter(g=>ctg(g)>TJEDNI&&dn[g]),M=GRUPE.filter(g=>ctg(g)<TJEDNI&&dn[g]);if(V.length)raz(`Tjedni cilj podigao sam na ${Math.max(...V.map(ctg))} serija za: ${V.join(', ').toLowerCase()}. Napredak je tu stao, a oporavak je dobar.`,'volumen','procjena');if(M.length)raz(`Tjedni cilj spustio sam na ${Math.min(...M.map(ctg))} serija za: ${M.join(', ').toLowerCase()}. Rezultat pada uz velik umor.`,'prilagodba','procjena')}
 if(krug>0)raz(lako?`Kondicija je danas blaža: ${broj(krug,'krug','kruga','krugova')}, 30 s rada i 30 s odmora.${svjez?'':' Prošli intenzivni trening bio je prije manje od 48 sati.'}`:`Na kraju ${broj(krug,'krug','kruga','krugova')} po ${String(Math.round(red.length*kr.rad/30)/2).replace('.',',')} min gotovo neprekidnog rada. Duži intervali više dižu kondiciju od kratkih.`,...(lako?['oporavak']:['hiit','spoj']))
 if(kol!='ok')raz(kol=='bez'?'Koljeno te muči, zato nema vježbi koje ga savijaju pod teretom. Ako bol potraje, javi se liječniku.':(bl.some(b=>b.vj.some(i=>VJ[i].koljeno=='C'))?'Skokovi su dopušteni. Doskači meko, koljena prate prste.':'Nema skokova uvis.')+(bl.some(b=>b.vj.some(i=>VJ[i].koljeno=='Ž'))?' U vježbama sa savijanjem koljena idi samo do dubine bez boli.':' Koljeno se danas gotovo ne savija pod teretom.'),'koljeno')
 if(dop)raz(`Za ${c.min} minuta nije dovoljan samo odabrani fokus, jer bi isti mišići dobili previše serija. Zato ${broj(dop,'dodatni par radi','dodatna para rade','dodatnih parova radi')} ostale dijelove tijela.`,'sesija')
 raz(`Zagrijavanje ide od laganog pokreta prema pokretima iz treninga (${toplo/60} min).`,'toplo')
 if(uk<c.min*60-300)raz(`Zadano je ${c.min} minuta, a predlažem ${Math.round(uk/60)}. S ovim izborom vježbi više serija po mišiću danas donosi sve manje.`,'sesija')
 if(tz=='srednje'&&(tesko||np.n<0))raz(np.stanka>14?`Zadnji trening bio je prije ${np.stanka} dana, pa krećemo blaže: kraći rad i dulji odmor.`:'Prošli trening bio je vrlo težak, pa je danas rad kraći, a odmor dulji.','prilagodba','procjena')
 else if(tz=='srednje'&&np.n>0)raz(np.n>=3?'Dobro podnosiš treninge, pa danas dodajem seriju i biram vježbe na vrhu tvoje razine.':`Zadnji treninzi dobro su ti legli, pa svaka serija traje ${5*Math.min(2,np.n)} sekundi dulje. Više ponavljanja gradi snagu i mišić podjednako kao veća težina.`,'napredak')
 raz(`Istezanje na kraju vraća gibljivost. Za to su dovoljne četiri minute, ostatak je smirivanje.`,'istez')
 const t7=teret(pov,0,7),t28=teret(pov,7,28)/3;if(t7&&t28&&sadD(pov)>27)raz(`Opterećenje zadnjih sedam dana je ${Math.round(t7)}, a prosjek prethodna tri tjedna ${Math.round(t28)}. ${t7>t28*1.5?'Skok je velik, pa ne dodaj još jedan težak trening.':'To je u uobičajenom rasponu.'} Računam ga kao minute puta težina.`,'rpe','procjena')
 const sk=bl.filter(b=>b.vrsta=='snaga'),kB=bl.find(b=>b.vrsta!='snaga'),cilj=[sk.length?`Dati mišićima dovoljno jak poticaj za rast i snagu: ${broj(sk.reduce((a,b)=>a+b.serije*b.vj.length,0),'serija','serije','serija')}, najviše za ${top.join(', ').replace(/, ([^,]*)$/,' i $1')}.`:'',kB?(lako?`Pokrenuti krv i disanje kroz ${Math.round(kB.serije*kB.vj.length*kB.rad/60)} min laganijih intervala.`:`Podići kondiciju kroz ${Math.round(kB.serije*kB.vj.length*kB.rad/60)} min intervala pri visokom pulsu.`):'','Jedan trening ne mijenja puno. Učinak dolazi kad se ovakvi treninzi ponavljaju tjednima, a za to služi Program.'].filter(Boolean)
 return{plan,cilj,zasto,danas:dn,tjedan:tj.m,ciljSer:CT,fokus:[...gr]}}
