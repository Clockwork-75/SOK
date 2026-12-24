// Program od više tjedana. Sve se računa iz postavki i odrađenih treninga, pa se plan sam presloži.
'use strict'
Object.assign(IZVORI,{
 varijacija:['Kassiano 2022, 8 studija','https://pubmed.ncbi.nlm.nih.gov/35438660/'],
 period:['Moesgaard 2022, 35 studija','https://pubmed.ncbi.nlm.nih.gov/35044672/'],
 laksi:['Bell 2023, suglasnost trenera','https://pubmed.ncbi.nlm.nih.gov/37730925/'],
 stankatj:['Coleman 2024','https://pubmed.ncbi.nlm.nih.gov/38274324/'],
 ucestalost:['Schoenfeld 2019','https://pubmed.ncbi.nlm.nih.gov/30558493/'],
 vo2:['Milanović 2015, 28 studija','https://pubmed.ncbi.nlm.nih.gov/26243014/'],
 gubitak:['McMaster 2013, vrhunski igrači','https://pubmed.ncbi.nlm.nih.gov/23529287/'],
 povratak:['Halonen 2024','https://pubmed.ncbi.nlm.nih.gov/39364857/'],
 varijante:['Kotarsky 2018','https://pubmed.ncbi.nlm.nih.gov/29466268/']})
const CILJEVI={oboje:{ime:'Snaga i kondicija',uS:.62},snaga:{ime:'Snaga i mišići',uS:.88},kondicija:{ime:'Kondicija',uS:.38}}
const PODJELA=(()=>{const C=['Cijelo tijelo'],G=['Gornji dio'],N=['Noge','Trup'];return{2:[C,C],3:[C,C,C],4:[G,N,G,N],5:[G,N,C,G,N],6:[G,N,C,G,N,C]}})()
// Naglasci: korisnik bira do četiri, a mogu se mijenjati iz tjedna u tjedan. Programi započeti prije toga drže stare, šire dijelove tijela.
const NAGLASCI={'Core':['Trbuh','Kosi trbušni'],'Gornji dio nogu':['Kvadriceps','Stražnja loža'],'Stražnjica':['Stražnjica'],'Listovi':['Listovi'],'Leđa':['Široki leđni','Gornja leđa'],'Donja leđa':['Donja leđa'],'Prsa':['Prsa'],'Ramena':['Ramena'],'Ruke':['Triceps','Biceps','Podlaktice']},NAJ_NAGL=4
const noviNagl=L=>[...new Set((L||[]).flatMap(f=>({'Trup':['Core','Donja leđa'],'Noge':['Gornji dio nogu','Stražnjica'],'Gornji dio':['Prsa','Ramena','Ruke']})[f]||[f]))].filter(f=>NAGLASCI[f]).slice(0,NAJ_NAGL)
for(const f of['Gornji dio nogu','Stražnjica','Prsa','Ramena','Ruke'])FOK[f]=NAGLASCI[f] // isti izbor i za jedan trening
const TESTOVI=[['sklek','Sklekovi bez stanke','broj'],['plank','Plank na podlakticama','sekundi'],['most','Glute bridge na jednoj nozi, slabija strana','broj']]
const dodaj=(n,z)=>z?Math.max(Math.min(2,n),n+z):n
const zarez=x=>String(Math.round(x*10)/10).replace('.',',')
const Program={mem:new Map(),
 postavke:c=>({cilj:c.pr.cilj,nagl:noviNagl(c.pr.nagl),nv:2,tj:c.pr.tj,dana:c.pr.dana,min:c.min,razina:c.razina,oprema:[...c.oprema],skokovi:!!c.skokovi,tezina:c.tezina}),
 novi(c,sad=Date.now()){return{...this.postavke(c),ts:sad,odr:{},zamj:{},test:{}}},
 // naglasci u tjednu w: imena, mišići svakog i svi zajedno
 naglasak(p,w=0){let L=p.nagl||[],star=!p.nv,od=-1;for(const k in p.naglT||{})if(+k<=w&&+k>od){od=+k;L=p.naglT[k];star=false}const po={};for(const f of L)po[f]=(star?FOK[f]:NAGLASCI[f])||[];return{ime:L,po,m:[...new Set(Object.values(po).flat())],od}},
 // prvi tjedan koji se još može mijenjati: tekući dok nije počeo, inače idući
 slobodan(p,s=this.stanje(p)){const w=Math.ceil(s.i/p.dana);return w<p.tj?w:-1},
 // tjedni: gradnja, na pola puta lakši tjedan, na kraju završni
 tjedni(p){const n=p.tj,L=n>=7?Math.ceil(n/2):0,W=[];for(let w=1;w<=n;w++){if(w==n)W.push({w,faza:L?1:0,vrsta:'završni',u:1});else if(w==L)W.push({w,faza:0,vrsta:'lakši',u:1});else if(!L||w<L)W.push({w,faza:0,vrsta:'gradnja',u:(w-1)/Math.max(1,(L||n)-2)});else W.push({w,faza:1,vrsta:'gradnja',u:n-L-2>0?.45+.55*(w-L-1)/(n-L-2):1})}return W},
 // osnovni dani (najteži tjedan svake faze); ovise samo o postavkama i koljenu
 dani(p,kol,dur,w=Math.min(p.tj-1,Math.floor(this.stanje(p).i/p.dana))){const G=this.naglasak(p,w),J=this.udjel?.(p,w)||{},N=[...new Set(G.ime.filter(f=>!(J[f]<0)).flatMap(f=>G.po[f]))],manje=G.ime.filter(f=>J[f]<-1).flatMap(f=>G.po[f]).filter(g=>!N.includes(g)),jaki=(p.nv||G.od>=0)&&N.length?G.ime.filter(f=>!(J[f]<0)).map(f=>({m:G.po[f],w:J[f]>0?1.7:1})):null,k=JSON.stringify([p.cilj,N,jaki,manje,p.dana,p.min,p.razina,p.oprema,p.skokovi,p.tezina,kol]);let D=this.mem.get(k);if(!D){const pov=[],A=PODJELA[p.dana].map((fokus,d)=>{const drugi=p.dana>=4&&d%2==1,c={...p,koljeno:kol,fokus,nagl:N,jaki,manje,uS:CILJEVI[p.cilj].uS,tezina:drugi&&p.cilj=='kondicija'?'lagano':p.tezina,bezKond:drugi&&p.cilj!='kondicija'};let r=slozi(c,pov,dur).plan;if(c.bezKond&&dur(r)<p.min*54)r=slozi({...c,bezKond:false,lakaKond:true},pov,dur).plan;pov.unshift({ts:Date.now(),kond:0,ids:r.blokovi.flatMap(b=>b.vj),mi:serijeMisica(r.blokovi)});return{...r,fokus}});D=[A,A.map(x=>this.varijanta(x,p,kol,jaki))];if(this.mem.size>7)this.mem.clear();this.mem.set(k,D)}
  return D.map((F,f)=>F.map((x,d)=>{const Z=p.zamj?.[kol+f+d];if(!Z)return x;const B=new Set(x.blokovi.flatMap(b=>b.vj));return{...x,blokovi:x.blokovi.map(b=>({...b,vj:b.vj.map(i=>Z[i]&&!B.has(Z[i].na)?Z[i].na:i)}))}}))},
 // druga faza: dio vježbi ostaje, dio prelazi u težu ili srodnu varijantu
 // jaki: naglasci; vježba koja radi za naglasak smije se zamijeniti samo onom koja mu daje barem isto
 varijanta(x,p,kol,jaki){const ng=(jaki||[]).flatMap(j=>j.m),cuva=(v,y)=>ng.every(g=>udio(y.mi[g])>=udio(v.mi[g])),sm=dopusteno({...p,koljeno:kol},[]),ima=new Set(x.blokovi.flatMap(b=>b.vj)),nova=(id,ul,samoTeza)=>{const v=VJ[id],t=VJEZBE.find(y=>(y.ime==v.teze||y.id==v.teze)&&y.razina>=v.razina&&sm(y)&&ul(y)&&!ima.has(y.id)&&cuva(v,y)),s=t||(samoTeza?null:VJEZBE.filter(y=>ul(y)&&sm(y)&&!ima.has(y.id)&&y.razina>=v.razina&&cuva(v,y)).map(y=>[y,slicnost(v,y)]).filter(z=>z[1]>=NAJMANJE_SLICNO).sort((a,b)=>b[1]-a[1])[0]?.[0]);if(!s)return id;ima.add(s.id);return s.id}
  return{...x,blokovi:x.blokovi.map(b=>{const ul=b.vrsta=='snaga'?zaSnagu:zaKondiciju,m={};[...new Set(b.vj)].forEach((id,i)=>m[id]=i%2?nova(id,ul):nova(id,ul,true));return{...b,vj:b.vj.map(i=>m[i])}})}},
 ukupno:p=>p.tj*p.dana,
 // što je odrađeno i kako je sjelo: pomak opterećenja, predah, povratak nakon stanke
 stanje(p,sad=Date.now()){const n=this.ukupno(p),W=this.tjedni(p);let i=0;while(i<n&&p.odr[i])i++;const O=Object.entries(p.odr).map(([k,z])=>({i:+k,...z})).filter(z=>!z.pre).sort((a,b)=>a.ts-b.ts);let pom=0,blago=0,koliko=0,dug=0;O.forEach((z,j)=>{if(blago)blago--;const st=j?(z.ts-O[j-1].ts)/DAN:0;if(st>=21){blago=p.dana-1;koliko=2}if(W[Math.floor(z.i/p.dana)].vrsta=='gradnja'&&z.rpe)pom=Math.max(-2,Math.min(2,pom+(z.rpe>=9?-1:z.rpe<=3?1:0)))})
  const z=O[O.length-1],stanka=z?Math.floor((sad-z.ts)/DAN):0;if(stanka>=21){blago=p.dana;koliko=2}else if(stanka>=10&&!blago){blago=1;koliko=1}
  return{i,gotov:i>=n,odradeno:O.length,pre:Object.values(p.odr).filter(x=>x.pre).length,pom,korak:blago?koliko:0,stanka,predah:O.length>1&&O.slice(-2).every(x=>x.rpe>=9),zadnji:z?.ts||0}},
 trening(p,i,kol,dur,s={}){const w=Math.floor(i/p.dana),d=i%p.dana,T=this.tjedni(p)[w],x=this.dani(p,kol,dur,w)[T.faza][d],mek=s.predah||T.vrsta!='gradnja',u=T.u,g5=v=>Math.round(v/5)*5,dr=(mek?(T.vrsta=='završni'&&!s.predah?(T.faza?5:0):-5):T.faza?g5(10*(u-.45)/.55):g5(-10+10*u))+5*(s.pom||0)-5*(s.korak||0),
  dod=mek||s.korak>1?null:s.dod||this.dodaci?.(p,w,kol,dur)?.[d];let js=-1;const bl=x.blokovi.map(b=>b.vrsta=='snaga'?{...b,rad:Math.max(20,Math.min(60,b.rad+dr)),odmor:b.odmor+Math.max(0,...b.vj.map(i=>p.uci?.[i]?.o||0)),serije:mek?Math.max(1,Math.round(b.serije*.6)):dodaj(Math.max(Math.min(2,b.serije),b.serije-(u<.5?1:0)-(s.korak>1?1:0))+Math.max(0,...b.vj.map(i=>p.uci?.[i]?.s||0)),dod?.[++js]||0)}:{...b,rad:Math.max(20,Math.min(60,b.rad+(T.faza?5:0)-5*(s.korak||0)+Math.min(0,5*(s.pom||0)))),serije:Math.max(1,Math.round(b.serije*(mek?.55:.7+.3*u)))})
  const pl0=x=>({toplo:x.toplo,isteg:300,zagr:x.zagr,ist:x.ist,blokovi:bl}),K=bl.find(b=>b.vrsta!='snaga');while(dur(pl0(x))>p.min*60+150){if(K&&K.serije>2)K.serije--;else{const b=bl.filter(b=>b.vrsta=='snaga'&&b.serije>2).pop();if(!b)break;b.serije--}}
  const pl={ime:x.fokus.map((f,j)=>j?f.toLowerCase():f).join(' i '),toplo:x.toplo,isteg:300,zagr:x.zagr,ist:x.ist,blokovi:bl,prog:i};return{plan:pl,T,d,s:dur(pl)}},
 opis(b){return b?`${broj(b.serije,'serija','serije','serija')} po ${b.rad} s`:''},
 // zašto je baš ovaj trening ovakav
 zastoTrening(p,i,kol,dur,s){const t=this.trening(p,i,kol,dur,s),R=[],B=t.plan.blokovi.find(b=>b.vrsta=='snaga'),K=t.plan.blokovi.find(b=>b.vrsta!='snaga'),r=(x,...y)=>R.push({t:x,i:y}),w=t.T.w,pr=i>=p.dana?this.trening(p,i-p.dana,kol,dur):null,Bp=pr?.plan.blokovi.find(b=>b.vrsta=='snaga')
  r(t.T.vrsta=='lakši'?'Ovo je lakši tjedan: manje serija, iste vježbe. Služi da se umor spusti prije druge faze.':t.T.vrsta=='završni'?'Završni tjedan: manje serija, a rad ostaje zahtjevan, da na završnu provjeru dođeš odmoran.':w==1?'Prvi tjedan namjerno je lakši od onoga što možeš. Nauči pokrete i ostavi mjesta za rast.':`Ovaj tjedan radiš ${this.opis(B)}${Bp?`, a prošli tjedan po planu je bilo ${this.opis(Bp)}`:''}.`,...(t.T.vrsta=='lakši'?['laksi']:w==1||t.T.vrsta=='završni'?['procjena']:['napredak']))
  if(t.T.faza==1&&t.T.vrsta=='gradnja'&&this.tjedni(p)[w-2]?.faza==0)r('Počinje druga faza. Dio vježbi prelazi u težu ili srodnu varijantu, ostale ostaju iste da se napredak vidi.','varijacija','varijante')
  {const N=this.naglasak(p,w-1);if(N.od==w-1&&w>1)r(N.ime.length?`Od ovog tjedna naglasak je: ${N.ime.join(', ').toLowerCase()}. Dio vježbi zato je drukčiji, a ostale su iste da se napredak vidi.`:'Od ovog tjedna nema posebnog naglaska, pa se serije dijele ravnomjernije.','procjena')}
  {const J=this.udjel?.(p,w-1)||{},P=w>1&&this.udjel?.(p,w-2)||{},N=this.naglasak(p,w-1).ime,g=N.filter(f=>(J[f]||0)>(P[f]||0)),m=N.filter(f=>(J[f]||0)<(P[f]||0));if(g.length+m.length)r(`Prema tvojem odgovoru zamijenio sam dio vježbi: ${[g.length&&`više za ${g.join(', ').toLowerCase()}`,m.length&&`manje za ${m.join(', ').toLowerCase()}`].filter(Boolean).join(', ')}.`,'prilagodba','procjena')}
  if(s.predah)r('Zadnja dva treninga bila su vrlo teška, pa je ovaj skraćen. Nakon njega nastavljamo gdje smo stali.','prilagodba','procjena');else if(s.pom<0)r(`Zadnji treninzi bili su vrlo teški, pa je svaka serija ${-5*s.pom} s kraća od plana.`,'prilagodba','procjena');else if(s.pom>0)r(`Treninzi su ti bili lagani, pa je svaka serija ${5*s.pom} s dulja od plana.`,'prilagodba','procjena')
  if(s.korak)r(`${s.stanka>=10?`Zadnji trening bio je prije ${broj(s.stanka,'dan','dana','dana')}. Vraćamo se korak unatrag.`:'Vraćamo se postupno nakon stanke.'} Snaga se uglavnom drži do tri tjedna, a izgubljeno se brzo vraća.`,'gubitak','povratak')
  {const D=()=>this.dodaci?.(p,w-1,kol,dur)?.[i%p.dana],q=t.T.vrsta=='gradnja'&&!s.predah&&!(s.korak>1)?D():null,n=(q||[]).reduce((a,x)=>a+x,0);if(n)r(n>0?`Nakon provjere prošlih tjedana ovdje je ${broj(n,'krug','kruga','krugova')} snage više nego u osnovnom planu.`:`Nakon provjere prošlih tjedana ovdje je ${broj(-n,'krug','kruga','krugova')} snage manje nego u osnovnom planu.`,'prilagodba','procjena')}
  if(kol!='ok')r(kol=='bez'?'Koljeno je označeno kao bolno, pa su vježbe koje ga savijaju pod teretom zamijenjene. Kad to isključiš, vraćaju se stare. Ako bol potraje, javi se liječniku.':'Uključeno je čuvanje koljena, pa birane vježbe manje opterećuju koljeno.','koljeno')
  return R},
 serije(p,w,kol,dur,kum){const m={},D=kum?this.dodaci(p,w,kol,dur,kum)||[]:null;for(let d=0;d<p.dana;d++){const x=serijeMisica(this.trening(p,w*p.dana+d,kol,dur,D?{dod:D[d]||[]}:{}).plan.blokovi);for(const g in x)m[g]=(m[g]||0)+x[g]}return m},
 minuta(p,w,kol,dur,vrsta){let s=0;for(let d=0;d<p.dana;d++)for(const b of this.trening(p,w*p.dana+d,kol,dur).plan.blokovi)if(!vrsta||b.vrsta==vrsta)s+=b.serije*b.vj.length*b.rad;return s/60},
 dio(p){return({1:.25,2:.15,3:.10,4:.05})[p.razina]*Math.min(1.1,p.tj/10)},
 // objašnjenje: cilj, na temelju čega, zašto ovako
 obrazlozenje(p,kol,pov,dur,sad=Date.now()){const W=this.tjedni(p),vrh=W.filter(x=>x.vrsta=='gradnja').pop(),v=vrh.w-1,post=Math.round(this.dio(p)*100),cilj=[],osnova=[],zasto=[],d=(L,t,...i)=>L.push({t,i})
  const s1=this.minuta(p,0,kol,dur,'snaga'),s2=this.minuta(p,v,kol,dur,'snaga'),k1=this.minuta(p,0,kol,dur,'kondicija'),k2=this.minuta(p,v,kol,dur,'kondicija'),m=x=>Math.round(x)
  if(s2>=1)d(cilj,`Snaga: s ${m(s1)} na ${m(s2)} minuta čistog rada tjedno${W.some(x=>x.faza)?', i prijelaz na teže ili srodne varijante u drugoj polovici':''}. Na provjeri ciljam ${post} % više ponavljanja i dulji plank nego na početku.`,'procjena')
  if(s2>=1&&p.cilj!='kondicija')d(cilj,'Za usporedbu: netrenirani mladi ljudi u studiji su za 10 tjedana na ispružanju noge podigli najveću težinu za oko 30 %. Tko već trenira, napreduje sporije.','napredak')
  if(k2>=1)d(cilj,`Kondicija: s ${m(k1)} na ${m(k2)} minuta intervala tjedno. U studijama su intervali podigli VO2max prosječno za 5,5 mL/kg/min u odnosu na nevježbanje, uglavnom kod mlađih od 30. Tvoj rezultat može biti drukčiji.`,'vo2')
  const z=pov.filter(x=>sad-x.ts<28*DAN),e=z.map(rpe).filter(Boolean)
  d(osnova,z.length?`Zadnja četiri tjedna imaš ${broj(z.length,'trening','treninga','treninga')}${e.length?`, prosječna težina ${zarez(e.reduce((a,b)=>a+b,0)/e.length)} od 10`:''}. Program se dalje mijenja prema tvojim ocjenama.`:'Nemam tvojih treninga iz zadnja četiri tjedna, pa polazim samo od onoga što je ovdje odabrano. Prve ocjene brzo će to ispraviti.')
  d(osnova,`Odabrano: ${RAZINE[p.razina]}, ${p.oprema.length?p.oprema.join(', ').toLowerCase():'bez opreme'}, ${broj(p.dana,'trening','treninga','treninga')} tjedno po oko ${p.min} minuta, ${TEZINE[p.tezina].ime.toLowerCase()}${p.nagl.length?`, naglasak: ${p.nagl.join(', ').toLowerCase()}`:''}${kol=='ok'?'':kol=='bez'?', koljeno boli':', čuvanje koljena'}.`)
  const S=this.serije(p,v,kol,dur),gr=(this.naglasak(p,v).m.length?this.naglasak(p,v).m:GRUPE.filter(g=>g!='Podlaktice'&&g!='Listovi')).filter((g,i,a)=>a.indexOf(g)==i),dosta=gr.filter(g=>(S[g]||0)>=TJEDNI),malo=gr.filter(g=>(S[g]||0)<TJEDNI)
  d(zasto,(p.dana<4?'Svaki trening radi cijelo tijelo, pa svaki mišić dolazi na red više puta tjedno.':'Dani se izmjenjuju: gornji dio, pa noge i trup. Dok jedno radi, drugo se odmara.')+' Za rast je važniji zbroj serija u tjednu nego na koliko je dana raspoređen.','ucestalost')
  if(p.cilj!='kondicija')d(zasto,`U najtežem tjednu barem ${TJEDNI} serija ${dosta.length?`dobivaju: ${dosta.join(', ').toLowerCase()}`:'ne dobiva nijedan mišić iz naglaska'}.${malo.length&&dosta.length?` Ispod toga ostaju: ${malo.join(', ').toLowerCase()}.`:''}${malo.length?' I manje serija gradi mišić, samo sporije. Više dana u tjednu podiglo bi taj broj.':''}`,'acsm','volumen')
  d(zasto,'Napredak ide kroz dulje serije, zatim kroz dodatnu seriju. Zato su prvi tjedni kraći od zadanih minuta. Više ponavljanja s istom težinom diže snagu i mišić podjednako kao veća težina.','napredak')
  const L=W.find(x=>x.vrsta=='lakši');if(L){d(zasto,`${L.w}. tjedan je lakši. Treneri to obično rade svakih 4 do 6 tjedana. Nije potpuna stanka, jer je tjedan bez treninga u jednoj studiji malo usporio napredak snage.`,'laksi','stankatj')
   d(zasto,'U drugoj fazi dio vježbi prelazi u težu ili srodnu varijantu, a dio ostaje. Umjerena i planirana promjena pomaže, a stalno nasumično mijenjanje može odmoći.','varijacija','varijante')}
  d(zasto,'Opterećenje se planski mijenja kroz tjedne. To je u studijama dalo nešto bolju snagu, ali ne i više mišića.','period')
  if(p.dana>=4)d(zasto,p.cilj=='kondicija'?'Teški intervali i lagani dani se izmjenjuju, da između dva teška prođe oko 48 sati.':'Teški intervali su na svakom drugom treningu, da između njih prođe oko 48 sati. Dani između imaju samo snagu ili lagane intervale.','oporavak')
  d(zasto,'Preskočen trening se ne nadoknađuje dvostruko, nego se program pomakne. Nakon dulje stanke vraća te korak unatrag.','gubitak','povratak')
  return{cilj,osnova,zasto}}}
