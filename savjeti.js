// Coach koji uči: iz upisanih serija vidi što raste, što stoji i zašto, pa iz toga slaže savjete, tjedni pregled i mjesečnu provjeru.
// Sve se računa iz povijesti, ništa se ne pamti posebno. Pragovi bez izvora označeni su kao procjena.
'use strict'
Object.assign(IZVORI,{
 protein:['Morton 2018, 49 studija','https://pubmed.ncbi.nlm.nih.gov/28698222/'],
 protein2:['Nunes 2022, 74 studije','https://pubmed.ncbi.nlm.nih.gov/35187864/'],
 san:['Craven 2022, 69 radova','https://pubmed.ncbi.nlm.nih.gov/35708888/'],
 tempo:['Schoenfeld 2015, 8 studija','https://pubmed.ncbi.nlm.nih.gov/25601394/'],
 who:['WHO 2020','https://pubmed.ncbi.nlm.nih.gov/33239350/'],
 odmorsam:['Lv 2026, 16 studija','https://pubmed.ncbi.nlm.nih.gov/42497167/']})
const sred=a=>a.reduce((x,y)=>x+y,0)/(a.length||1)
const nabroji=L=>L.join(', ').replace(/, ([^,]*)$/,' i $1')

const Uci=(()=>{
const REZ_S=[0,5,10,20,30] // rezerva kod izdržaja, u sekundama
// koliko bi najviše išlo tog dana: najbolja serija plus ono što je ostalo
function sposobnost(id,s){const izd=Dnevnik.IZDRZAJ.has(id);return Math.max(...s.map(x=>izd?x[0]+(x[2]==null?5:REZ_S[x[2]]):Dnevnik.ocjena([x[0]+(x[2]??1.5),x[1]||0])))}
function niz(pov,id,sad=Date.now()){let U=Dnevnik.upisi(pov,id).filter(u=>sad-u.ts<84*DAN);if(Dnevnik.saUtegom(id)&&U.some(u=>u.s.some(x=>x[1]>0)))U=U.map(u=>({...u,s:u.s.filter(x=>x[1]>0)})).filter(u=>u.s.length);return U.reverse().map(u=>({ts:u.ts,s:u.s,v:sposobnost(id,u.s)}))}
// raste, stoji (zadnja tri treninga nisu bolja od onoga prije), pada, povratak nakon stanke, malo (premalo upisa)
function trend(pov,id,sad=Date.now()){const N=niz(pov,id,sad),o={id,n:N.length,N};if(N.length<4)return{...o,st:'malo'}
  const z3=N.slice(-3),pre=N.slice(0,-3),naj=Math.max(...pre.map(x=>x.v)),b3=Math.max(...z3.map(x=>x.v)),poc=sred(N.slice(0,Math.min(3,N.length-1)).map(x=>x.v));o.pomak=sred(z3.slice(-2).map(x=>x.v))/poc-1;o.tj=(N.at(-1).ts-N[0].ts)/7/DAN;o.zadnji=N.at(-1).ts
  let rupa=0;for(let i=N.length-3;i<N.length;i++)rupa=Math.max(rupa,(N[i].ts-N[i-1].ts)/DAN)
  if(Dnevnik.IZDRZAJ.has(id)&&N.slice(-2).every(u=>u.s.every(x=>x[0]>=(x[3]||40)-1)))return{...o,st:'puno'}
  if(b3>=naj*1.025)return{...o,st:'raste'};if(rupa>14)return{...o,st:'povratak'};if(sred(N.slice(-2).map(x=>x.v))<naj*.90)return{...o,st:'pada'};return{...o,st:'stoji'}}
// prosječan broj serija po mišiću u tjednu, zadnja četiri tjedna (ili koliko ih ima)
function prosjekSerija(pov,sad=Date.now()){const P=pov.filter(z=>sad-z.ts<28*DAN);if(!P.length)return{m:{},t:0};const t=Math.max(1,Math.min(4,Math.ceil((sad-Math.min(...P.map(z=>z.ts)))/7/DAN))),m={};for(const z of P)for(const g in z.mi||{})m[g]=(m[g]||0)+z.mi[g]/t;return{m,t}}
// zašto vježba stoji i što prvo promijeniti
function uzrok(pov,tr,smije,sad=Date.now()){const{id,N}=tr,z3=N.slice(-3),r=z3.flatMap(u=>u.s.map(x=>x[2])).filter(x=>x!=null),rez=r.length?sred(r):null,nula=r.filter(x=>x==0).length/(r.length||1),Z=z3.map(u=>pov.find(z=>z.ts==u.ts)).filter(Boolean),te=Z.map(rpe).filter(Boolean),nap=te.length?sred(te):0
  const jaki=Object.keys(VJ[id].mi).filter(g=>VJ[id].mi[g]>=4),ps=prosjekSerija(pov,sad).m,ser=jaki.length?Math.min(...jaki.map(g=>ps[g]||0)):TJEDNI,cesto=(N.length-1)/Math.max(1,tr.tj),kg=Math.max(0,...N.at(-1).s.map(x=>x[1]||0)),T=Dnevnik.tezine(id),o={rez,nap,ser,jaki}
  if(tr.st=='pada')return nap>=8||nula>.5?{...o,k:'umor'}:{...o,k:'pad'}
  if(rez!=null&&rez>=2.8)return{...o,k:'prelako'}
  if(nula>.55||nap>=8.5)return{...o,k:'umor'}
  if(cesto<.8)return{...o,k:'rijetko',cesto}
  if(ser<8)return{...o,k:'serije'}
  const na=Dnevnik.tezaId(id,smije)||VJEZBE.filter(v=>v.id!=id&&zaSnagu(v)&&smije(v)).map(v=>[v.id,slicnost(VJ[id],v)]).filter(x=>x[1]>=NAJMANJE_SLICNO).sort((a,b)=>b[1]-a[1])[0]?.[0]
  if(kg&&T.length&&kg>=T.at(-1))return{...o,k:'uteg',kg,na};return na?{...o,k:'varijanta',na}:{...o,k:'serije'}}
const aktivne=(pov,sad=Date.now())=>[...new Set(pov.filter(z=>sad-z.ts<35*DAN).flatMap(z=>Object.keys(z.log||{})))].filter(i=>VJ[i]&&!VJ[i].uloga)
let mem={k:'',v:null}
function stanje(pov,smije,sad=Date.now()){const k=[pov.length,pov[0]?.ts,pov.slice(0,24).reduce((a,z)=>a+(z.iz||0)%1e6+z.ts%9973+(z.rpe||0)+Object.values(z.mi||{}).reduce((q,x)=>q+x,0)*11+Object.values(z.log||{}).flat().reduce((q,x)=>q+x[0]*3+(x[1]||0)*7+(x[2]??5),0),0),Math.floor(sad/36e5),VJEZBE.filter(smije).length].join();if(mem.k==k)return mem.v
  const T=aktivne(pov,sad).map(id=>trend(pov,id,sad)),v={T,raste:T.filter(t=>t.st=='raste'),stoji:T.filter(t=>t.st=='stoji'||t.st=='pada').map(t=>({...t,...uzrok(pov,t,smije,sad)}))};mem={k,v};return v}
// ciljani broj tjednih serija po mišiću: 10 je početak; više tek kad napredak stane, a oporavak drži
function ciljevi(pov,smije,sad=Date.now()){const c={},S=stanje(pov,smije,sad),ps=prosjekSerija(pov,sad).m,te=pov.slice(0,6).map(rpe).filter(Boolean),nap=te.length?sred(te):0
  for(const g of GRUPE){const J=x=>(VJ[x.id].mi[g]||0)>=4,st=S.stoji.filter(J),ra=S.raste.filter(J),p=ps[g]||0;let n=TJEDNI
    if(st.length>ra.length&&p>=.8*TJEDNI&&nap<8.5&&st.some(x=>x.k=='serije'||x.k=='varijanta'||x.k=='uteg'))n=Math.min(16,Math.round(Math.max(TJEDNI,p)*1.25));else if(p>12&&st.some(x=>x.k=='umor'))n=Math.max(6,Math.round(p*.7));c[g]=n}return c}
// što coach mijenja u sljedećem treningu
function plan(pov,smije,sad=Date.now()){const S=stanje(pov,smije,sad),mijenja=new Map(),odmor=new Map();for(const x of S.stoji){if(sad-x.zadnji>28*DAN)continue;if((x.k=='varijanta'||x.k=='uteg')&&x.na)mijenja.set(x.id,x.na);if(x.k=='umor')odmor.set(x.id,15)}const drzi=new Set(S.T.filter(t=>/raste|malo|povratak/.test(t.st)&&t.N.length&&sad-t.N.at(-1).ts<28*DAN).map(t=>t.id));for(const x of S.stoji)if(!mijenja.has(x.id)&&sad-x.zadnji<28*DAN)drzi.add(x.id);return{mijenja,odmor,drzi}}
// kratka uputa uz cilj serije
function uputa(pov,id,sad=Date.now()){const t=trend(pov,id,sad);if(t.st!='stoji'&&t.st!='pada')return'';const r=t.N.slice(-3).flatMap(u=>u.s.map(x=>x[2])).filter(x=>x!=null);if(!r.length)return'';return sred(r)>=2.8?'Danas stani tek kad ostane 1 ili 2.':r.filter(x=>x==0).length/r.length>.55?'Danas stani dok su još 1 ili 2 u tebi.':''}
return{sposobnost,niz,trend,prosjekSerija,uzrok,stanje,ciljevi,plan,uputa,aktivne}})()

// ── mjesečna provjera: uvijek ista tri zadatka ──
const Provjera={
 zad:c=>[['sklek','Sklekovi u 60 sekundi','sklek',60],c.koljeno=='bez'?['most1','Glute bridge na jednoj nozi u 60 sekundi','most1',60]:['cucanj','Čučnjevi u 60 sekundi','cucanj',60],['plank','Plank na podlakticama, do 3 minute','plankpod',180]],
 plan(c){const Z=this.zad(c);return{ime:'Mjesečna provjera',provjera:Z.map(x=>x[0]),toplo:300,isteg:120,zagr:['macka','inchworm','most','cucanj','tap','superman'].filter(i=>c.koljeno!='bez'||VJ[i].koljeno=='Z'),blokovi:Z.map(([,,id,s])=>({naziv:'Provjera',vrsta:'snaga',vj:[id],serije:1,rad:s,odmor:0})),stanka:120}},
 ime:k=>({sklek:'Sklekovi',cucanj:'Čučnjevi',most1:'Glute bridge na jednoj nozi',plank:'Plank'})[k],jed:k=>k=='plank'?' s':'',
 // dospjela je 28 dana nakon zadnje; prvu predlaže nakon trećeg treninga
 dospjela(L,pov,sad=Date.now()){const z=L[0];return z?sad-z.ts>=28*DAN:pov.length>=3},
 razlika(L,k){const M=L.filter(x=>x[k]!=null);if(M.length<2)return null;return{sad:M[0][k],prije:M[1][k],prvi:M.at(-1)[k],n:M.length}}}

// ── tjedni pregled ──
const Pregled={
 tjedan(pov,P,cilj,smije,sad=Date.now()){const kraj=new Date(P);kraj.setDate(kraj.getDate()+7);const E=kraj.getTime(),pr=new Date(P);pr.setDate(pr.getDate()-7);const u=(a,b)=>pov.filter(z=>z.ts>=a&&z.ts<b),Z=u(P,E),PZ=u(pr.getTime(),P),min=L=>Math.round(L.reduce((a,z)=>a+z.s,0)/60),dana=L=>new Set(L.filter(z=>z.s>=300).map(z=>new Date(z.ts).toDateString())).size,m={}
  for(const z of Z)for(const g in z.mi||{})m[g]=(m[g]||0)+z.mi[g]
  const prije=pov.filter(z=>z.ts<P),bolje=[],ids=[...new Set(Z.flatMap(z=>Object.keys(z.log||{})))].filter(i=>VJ[i]);for(const id of ids){const a=Dnevnik.upisi(prije,id).slice(0,8);if(!a.length)continue;const x=Dnevnik.najbolja(Dnevnik.upisi(Z,id).flatMap(q=>q.s)),y=Dnevnik.najbolja(a.flatMap(q=>q.s));if(Dnevnik.ocjena(x)>Dnevnik.ocjena(y)*1.001)bolje.push({id,x,y,p:Dnevnik.ocjena(x)/Dnevnik.ocjena(y)-1})}
  bolje.sort((a,b)=>b.p-a.p);const S=Uci.stanje(pov.filter(z=>z.ts<E),smije,Math.min(sad,E-1)),stoji=S.stoji.filter(x=>ids.includes(x.id)),glavni=['Prsa','Široki leđni','Gornja leđa','Trbuh','Stražnjica','Stražnja loža','Kvadriceps','Ramena'].filter(g=>GRUPE.includes(g)),zanem=glavni.filter(g=>(m[g]||0)<4).sort((a,b)=>(m[a]||0)-(m[b]||0)),te=Z.map(rpe).filter(Boolean)
  return{P,E,gotov:sad>=E,Z,dana:dana(Z),cilj,min:min(Z),minP:min(PZ),danaP:dana(PZ),nap:te.length?sred(te):0,kond:Z.reduce((a,z)=>a+(z.kond||0),0),bolje,stoji,zanem,m}},
 // čega ima manje od 4 serije, i dvije vježbe koje to pokrivaju
 vjezbeZa(g,smije,n=2,ne=[]){return VJEZBE.filter(v=>zaSnagu(v)&&smije(v)&&(v.mi[g]||0)>=4&&!ne.includes(v.id)).sort((a,b)=>(b.mi[g]-a.mi[g])||b.razina-a.razina).slice(0,n).map(v=>v.id)}}

// ── savjeti: najvažnije prvo. w = koliko donosi upravo sada (procjena redoslijeda) ──
const Savjeti={
 // ctx: {pov, c (postavke coacha), program, provjere, ciljTj, smije}
 svi({pov,c,program,provjere=[],ciljTj:ct=3,smije,sad=Date.now()}){
  const L=[],d=(k,w,t,z,r,i,g)=>L.push({k,w,t,z,r,i,g}),z0=pov[0],n14=pov.filter(z=>sad-z.ts<14*DAN),n28=pov.filter(z=>sad-z.ts<28*DAN),stanka=z0?Math.floor((sad-z0.ts)/DAN):null,ser14=n14.flatMap(z=>Object.entries(z.log||{}).filter(x=>VJ[x[0]]).flatMap(([id,s])=>s.map(x=>({id,n:x[0],kg:x[1],r:x[2]})))),R=ser14.map(x=>x.r).filter(x=>x!=null),rez=R.length>=6?sred(R):null,te=pov.slice(0,4).map(rpe).filter(Boolean)
  // koljeno
  if(z0?.koljeno=='Boli'&&stanka<14)d('koljeno',100,'Koljeno danas ne vozi','U zadnjem treningu upisano je da boli.',['Do sljedećeg treninga coach bira vježbe bez savijanja koljena pod teretom.','Gornji dio, trup i stražnjica rade normalno: snaga se tako čuva.','Ako bol traje dulje od dva tjedna, koljeno otekne ili zapinje, pregled kod liječnika ide prije vježbanja.'],['koljeno','bol'])
  // stanka
  if(stanka>=10)d('stanka',96,`Vrati se s 80 %`,`Zadnji trening bio je prije ${broj(stanka,'dan','dana','dana')}. Snaga se uglavnom drži oko tri tjedna, pa nije izgubljeno koliko se čini.`,['Prvi trening: ista težina ili varijanta, jedna serija manje i 2 do 3 ponavljanja u rezervi.','Drugi trening: puni broj serija.','Od trećeg nastavi gdje je stalo.'],['gubitak','povratak'],{a:'kreni-danas',t:'Kreni danas'})
  // upis
  if(pov.length>=2&&!ser14.length&&n14.length>=2)d('upis',92,'Upisuj serije, to je pola napretka',`U zadnja dva tjedna imaš ${broj(n14.length,'trening','treninga','treninga')}, a nijednu upisanu seriju. Bez broja nema cilja za sljedeći put.`,['U odmoru nakon serije dodirni koliko ih je još ostalo. Broj je već ponuđen.','Od sljedećeg treninga dobivaš cilj za svaku seriju.'],['pracenje'])
  // što stoji i zašto
  if(pov.length){const S=Uci.stanje(pov,smije,sad);S.stoji.sort((a,b)=>(b.st=='pada')-(a.st=='pada')||Math.max(...Object.values(VJ[b.id].mi))-Math.max(...Object.values(VJ[a.id].mi))).slice(0,3).forEach((x,j)=>{const v=VJ[x.id],w=88-6*j,koliko=`Zadnja tri treninga nisu bolja od onoga prije${x.tj>=2?`, a pratim je ${broj(Math.round(x.tj),'tjedan','tjedna','tjedana')}`:''}.`,up=program&&!Program.stanje(program).gotov
    if(x.k=='prelako')d('v:'+x.id,w,`${v.ime}: idi bliže kraju`,`${koliko} U prosjeku u tebi ostaje još ${zarez(x.rez)} ponavljanja. To je predaleko od umora da bi mišić morao rasti.`,['Zadnju seriju završi kad osjetiš da ide još samo jedno.','Ostale serije završi s 1 do 2 u rezervi.','Ako treći trening zaredom opet ostaje više od 2, uzmi teži uteg ili varijantu.'],['otkaz','rezerva'])
    else if(x.k=='umor')d('v:'+x.id,w+2,`${v.ime}: više odmora, manje guranja`,`${x.st=='pada'?'Rezultat pada u odnosu na najbolji.':koliko} Serije idu do kraja${x.nap?`, a treninzi su u prosjeku ${zarez(x.nap)} od 10`:''}. Umor pojede ono što trening izgradi.`,['Sljedeća dva tjedna svaku seriju završi s 1 do 2 u rezervi.','Prije nje odmori 15 sekundi dulje. Coach to već računa.','Jedan dan više između dva treninga istog mišića.'],['otkaz','odmor','prilagodba'],up?{a:'uci-odmor',t:'Produlji odmor u programu',id:x.id}:null)
    else if(x.k=='rijetko')d('v:'+x.id,w-4,`${v.ime}: radi je češće`,`${koliko} Na redu je rjeđe od jednom tjedno, pa svaki put krećeš gotovo ispočetka.`,['Dva puta tjedno po 2 do 3 serije vrijedi više od jednog dugog dana.','Dodaj je u tjedan kao kratak trening od 10 minuta.'],['ucestalost','volumen'],{a:'vj',t:'Otvori vježbu',id:x.id})
    else if(x.k=='serije')d('v:'+x.id,w,`${v.ime}: dodaj serije`,`${koliko} ${nabroji(x.jaki.slice(0,2).map(g=>g))||'Taj mišić'} u prosjeku dobiva ${zarez(x.ser)} serija tjedno, a smjernica je barem ${TJEDNI}.`,[`Dodaj po jednu seriju na svakom treningu dok ne dođeš do ${TJEDNI} tjedno.`,'Nakon četiri tjedna usporedi: ako krene, ostani na tom broju.'],['volumen','acsm'],up?{a:'uci-serija',t:'Dodaj seriju u program',id:x.id}:null)
    else if(x.k=='uteg')d('v:'+x.id,w,`${v.ime}: uteg je postao premalen`,`${koliko} Radiš s najtežim koji imaš, ${zarez(x.kg)} kg.`,[x.na?`Prijeđi na varijantu ${VJ[x.na].ime} na tri do četiri tjedna.`:'Radi jednom rukom ili jednom nogom, tada isti uteg teži dvostruko.','Ili spuštaj tri sekunde i zadrži jednu dolje: isti uteg tako prije umori.',`Ako kupuješ, sljedeći korisni uteg je oko ${zarez(Math.round(x.kg*1.2))} kg.`],['varijacija','lagano','procjena'],x.na?up?{a:'teze',t:`Uvrsti ${VJ[x.na].ime}`,id:x.id,na:x.na}:{a:'vj',t:'Pogledaj varijantu',id:x.na}:null)
    else if(x.k=='varijanta')d('v:'+x.id,w,`${v.ime}: promijeni varijantu`,`${koliko} Serija i napora ima dovoljno, pa je vrijeme za drugi poticaj istim mišićima.`,[`Tri do četiri tjedna radi ${VJ[x.na].ime}.`,'Zatim se vrati i usporedi. Umjerena, planirana promjena pomaže, a stalno mijenjanje odmaže.'],['varijacija','varijante'],up?{a:'teze',t:`Uvrsti ${VJ[x.na].ime}`,id:x.id,na:x.na}:{a:'vj',t:'Pogledaj varijantu',id:x.na})
    else d('v:'+x.id,w,`${v.ime}: rezultat je pao`,'Zadnja dva treninga slabija su od tvog najboljeg, a napor nije bio velik. Najčešće je razlog san, hrana ili dug dan, a ne vježba.',['Ponovi istu težinu i isti broj, bez povećavanja.','Upiši prije treninga kako si, da se vidi obrazac.','Ako padne i treći put, coach mijenja vježbu.'],['prilagodba','procjena'])})}
  // rezerva općenito
  if(rez!=null&&rez>=2.8&&!L.some(x=>/bliže kraju/.test(x.t)))d('rezerva',80,'Serije završavaš prerano',`U zadnja dva tjedna u tebi u prosjeku ostaje još ${zarez(rez)} ponavljanja. Mišić više raste kad se serija završi bliže otkazu.`,['Ostavi 1 do 2, a zadnju seriju vježbe dovedi do ruba.','Za samu snagu blizina otkaza nije presudna, tada je važniji teži uteg.'],['otkaz','rezerva'])
  if(rez!=null&&R.filter(x=>x==0).length/R.length>.6&&te.length&&sred(te)>=8)d('preko',86,'Ostavi jedno ponavljanje za sljedeći put',`${Math.round(R.filter(x=>x==0).length/R.length*100)} % serija ide do kraja, a treninzi su teški ${zarez(sred(te))} od 10. To je teško ponoviti tjedan za tjednom.`,['Do kraja vodi samo zadnju seriju vježbe.','Dva tjedna radi po jednu seriju manje pa opet dodaj.'],['otkaz','prilagodba'])
  // skok opterećenja
  const t7=teret(pov,0,7,sad),t28=teret(pov,7,28,sad)/3;if(n28.length>=5&&t28>60&&t7>t28*1.6)d('skok',84,'Ovaj tjedan je dovoljno',`Opterećenje je ${zarez(t7/t28)} puta veće od prosjeka prethodna tri tjedna.`,['Sljedeći trening neka bude lagan ili pola sata kraći.','Idući tjedan dodaj najviše petinu onoga što radiš inače.'],['rpe','procjena'])
  // dolasci
  if(n28.length&&pov.at(-1).ts<sad-21*DAN){const po=n28.length/Math.min(4,Math.max(3,(sad-pov.at(-1).ts)/7/DAN));if(po<ct*.7)d('dolasci',83,`Bolje ${Math.max(1,Math.round(po)+1)} kratka treninga nego čekati idealan dan`,`Cilj je ${ct} tjedno, a zadnja četiri tjedna prosjek je ${zarez(po)}. Zbroj serija kroz tjedan donosi najviše, a za njega treba dolaziti.`,['Odaberi dane unaprijed i drži ih kao sastanak.','Kad nema vremena, na Danas dodirni „Imam 25 min”. Zadržava najvažnije vježbe.'],['volumen','ucestalost'],{a:'idi',t:'Otvori Danas',v:'danas'})}
  // zapostavljeni mišići
  if(n28.length>=4){const ps=Uci.prosjekSerija(pov,sad).m,Z=['Široki leđni','Gornja leđa','Prsa','Stražnjica','Stražnja loža','Kvadriceps','Trbuh','Donja leđa'].filter(g=>GRUPE.includes(g)&&(ps[g]||0)<4&&Pregled.vjezbeZa(g,smije,1).length).sort((a,b)=>(ps[a]||0)-(ps[b]||0));if(Z.length){const g=Z[0],V=Pregled.vjezbeZa(g,smije,2);d('zanem',78,`${g}: gotovo ništa`,`Prosjek je ${zarez(ps[g]||0)} serija tjedno. Već s 4 mišić počinje primjetno rasti, a ${TJEDNI} je dobar cilj.${Z.length>1?` Malo dobivaju i ${nabroji(Z.slice(1,3)).toLowerCase()}.`:''}`,[`Dodaj ${nabroji(V.map(i=>VJ[i].ime))}, po 3 serije dva puta tjedno.`,/leđ/i.test(g)?'Povlačenje je kod vježbanja bez sprava najčešće ono što nedostaje.':'Stavi ih na početak treninga, dok ima snage.'],['volumen','redoslijed'],{a:'uci-fokus',t:'Složi trening za to',v:Object.keys(FOK).find(f=>f!='Cijelo tijelo'&&FOK[f].includes(g))||'Cijelo tijelo'})}}
  // kondicija prema WHO
  if(n28.length>=4){const kond=sred([0,1,2,3].map(k=>pov.filter(z=>sad-z.ts>=k*7*DAN&&sad-z.ts<(k+1)*7*DAN).reduce((a,z)=>a+(z.kond||0),0)));if(kond<25)d('kond',60,'Dodaj malo zadihanosti',`Intervala imaš oko ${Math.round(kond)} minuta tjedno. Preporuka je 75 do 150 minuta zahtjevnog ili 150 do 300 minuta umjerenog kretanja tjedno, i tu se broji sve.`,['Brz hod, bicikl i stepenice računaju se jednako.','Dva puta tjedno na kraj treninga stavi 10 minuta intervala.'],['who','hiit'],{a:'uci-fokus',t:'Složi kondiciju',v:'Kondicija'})}
  // umor i san
  const um=pov.slice(0,6).filter(z=>z.kako=='umoran').length;if(um>=3)d('umor',82,'Prvo san, pa serije',`Od zadnjih šest treninga ${um} su odrađena umorno. Kad se spava kraće od šest sati, učinak je u prosjeku oko 7,5 % slabiji.`,['Ako znaš da slijedi loša noć, radije kasnije zaspi nego se ranije digni: ranije buđenje više šteti.','Nakon loše noći treniraj ujutro. Učinak tada pada manje nego navečer.','Umoran dan odradi kraće, ali dođi.'],['san'])
  // utezi
  const saU=(c.oprema||[]).filter(o=>o=='Bučice'||o=='Girja'),fali=saU.filter(o=>!(c.utezi?.[o]||[]).length);if(fali.length)d('utezi',76,'Reci mi koje utege imaš',`Tada ti cilj nikad neće tražiti težinu koje nema, a skok na teži uteg računa se prema tvojim serijama.`,['Upiši težinu jedne bučice ili girje. Treba ti manje od minute.'],['ponavljanja'],{a:'utezi',t:'Upiši utege'})
  // mjesečna provjera
  if(Provjera.dospjela(provjere,pov,sad))d('provjera',provjere.length?79:70,provjere.length?'Vrijeme je za mjesečnu provjeru':'Izmjeri početnu točku',provjere.length?`Zadnja je bila prije ${broj(Math.floor((sad-provjere[0].ts)/DAN),'dan','dana','dana')}. Ista tri zadatka pokažu je li snage stvarno više.`:'Tri kratka zadatka danas, isti za mjesec dana. To je najpošteniji dokaz da plan radi.',['Odmorno i bez teškog treninga dan prije.','Traje oko 13 minuta sa zagrijavanjem.'],['procjena'],{a:'provjera',t:'Pokreni provjeru'})
  // stalne navike: vrte se po tjednima, da ne stoje uvijek iste na vrhu
  const tj=Math.floor(sad/7/DAN),m=c.masa;d('protein',c.masa?52+(tj%3==0?12:0):68,m?`Protein: oko ${Math.round(m*1.6/5)*5} g dnevno`:'Protein: koliko ga tebi treba',m?`To je 1,6 g po kilogramu. Iznad toga u studijama više nije bilo dodatnog mišića.`:'U 49 studija dodatni protein povećao je mišić uz trening snage, ali samo do oko 1,6 g po kilogramu dnevno. Upiši masu i dobit ćeš svoju brojku.',m?[`Četiri obroka po oko ${Math.round(m*.4/5)*5} g.`,`Primjer za jedan: ${Math.round(m*.4/.31/10)*10} g kuhane piletine, ili ${Math.round(m*.4/.10/50)*50} g grčkog jogurta ili skyra.`,'Ako imaš bolest bubrega, količinu dogovori s liječnikom.']:['Masa ostaje samo u tvojem računu.'],['protein','protein2','procjena'],{a:'masa',t:m?'Promijeni masu':'Upiši masu'})
  d('san',50+(tj%3==1?14:0),'San je dio treninga','Nakon loše noći učinak je u prosjeku oko 7,5 % slabiji: snaga, intervali i izdržljivost.',['Isti sat odlaska u krevet donosi više od duljeg spavanja vikendom.','Kad ne ide, prebaci trening na jutro.'],['san','procjena'])
  d('tempo',46+(tj%3==2?14:0),'Ne moraš usporavati, moraš kontrolirati','Ponavljanje može trajati od pola sekunde do osam sekundi, a rast mišića je sličan. Vrlo sporo, iznad deset sekundi, daje manje.',['Spuštaj kontrolirano, diži odlučno.','Kad uteg postane prelagan, sporije spuštanje pomaže da ipak dođeš do umora.'],['tempo'])
  if(!pov.length){L.length=0
   d('p1',90,'Prvi trening: ostavi rezervu','Prva dva tjedna cilj je naučiti pokrete i dolaziti. Upala mišića nije mjera dobrog treninga.',['Svaku seriju završi kad osjetiš da idu još dva ili tri.','Trajanje je manje važno od toga da se vratiš za dva dana.'],['otkaz','prilagodba'],{a:'kreni-danas',t:'Kreni'})
   d('p2',85,'Tri stvari koje donose rezultat','Redom kojim najviše donose: dovoljno serija kroz tjedan, serije blizu umora i malo više nego prošli put.',[`Cilj je oko ${TJEDNI} serija po mišiću tjedno. I manje gradi, samo sporije.`,'Završi seriju s 1 do 3 ponavljanja u rezervi.','Upisuj broj. Sljedeći put dobivaš cilj za jedno više.'],['volumen','otkaz','pracenje','napredak'])
   if(fali.length)d('utezi',80,'Reci mi koje utege imaš','Ciljevi tada traže samo težine koje stvarno postoje kod tebe.',['Upiši težinu jedne bučice ili girje.'],['ponavljanja'],{a:'utezi',t:'Upiši utege'})
   d('protein',70,c.masa?`Protein: oko ${Math.round(c.masa*1.6/5)*5} g dnevno`:'Protein: koliko ga tebi treba','Uz trening snage dodatni protein povećava mišić, ali samo do oko 1,6 g po kilogramu dnevno.',['Rasporedi ga na tri do četiri obroka.'],['protein','procjena'],{a:'masa',t:c.masa?'Promijeni masu':'Upiši masu'})}
  return L.sort((a,b)=>b.w-a.w)},
 // odmah nakon treninga: što se vidi iz ovih serija
 poslije(pov,z){const L=[],E=Object.entries(z.log||{}).filter(x=>VJ[x[0]]);
  for(const[id,s]of E){const kg=Math.max(...s.map(x=>x[1]||0)),S=s.filter(x=>(x[1]||0)==kg);if(S.length>=3&&S[0][0]>=6&&S.at(-1)[0]<S[0][0]*.65)L.push({w:3,t:`${VJ[id].ime}: od prve do zadnje serije pad s ${S[0][0]} na ${S.at(-1)[0]}. Sljedeći put odmori 20 do 30 sekundi dulje, zbroj će biti veći.`,i:['odmor']})
   const r=s.map(x=>x[2]).filter(x=>x!=null);if(r.length>=2&&sred(r)>=3)L.push({w:2,t:`${VJ[id].ime}: ostalo ti je po ${zarez(sred(r))} i više. Sljedeći put završi s 1 do 2 u rezervi.`,i:['otkaz']})}
  const br=E.flatMap(x=>x[1]).length;if(!br&&(z.ids||[]).some(i=>VJ[i]&&zaSnagu(VJ[i])))L.push({w:4,t:'Serije nisu upisane. Dodirni vježbu ispod i upiši ih dok ih pamtiš, da sljedeći put dobiješ cilj.',i:['pracenje']})
  if(z.oporavak>0)L.push({w:1,t:z.oporavak>=25?`Puls ti se u odmoru spuštao u prosjeku za ${z.oporavak} otkucaja. Oporavak između serija je dobar.`:`Puls ti se u odmoru spuštao u prosjeku samo za ${z.oporavak} otkucaja. Produlji odmor ili uspori prvi krug.`,i:['procjena']})
  return L.sort((a,b)=>b.w-a.w).slice(0,3)}}
