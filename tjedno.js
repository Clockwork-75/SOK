// Tjedna provjera plana: nakon svakog tjedna programa coach usporedi planirano i odrađeno,
// pa po mišiću doda ili skine serije i napiše zašto. Pragovi bez izvora označeni su kao procjena.
'use strict'
Object.assign(Program,(()=>{
const VELIKI=['Široki leđni','Gornja leđa','Prsa','Stražnjica','Kvadriceps','Stražnja loža','Ramena','Trbuh','Donja leđa','Triceps','Biceps','Kosi trbušni'],NAJ_GORE=6,NAJ_DOLJE=-4,NAJ_TJEDNO=20,NAJ_BLOK=6,NAJ_SKINI=-12,NAJ_MANJE=5
const zbroji=(L,m={})=>{for(const x of L)for(const g in x)m[g]=(m[g]||0)+x[g];return m}
let mem={},memK='',zadnjaK='',zadnjiP=null
return{
 // kad se naglasak promijeni, prestaju vrijediti serije dodane starom naglasku i one skinute mišićima koji su sad naglasak
 cisto(p,k,od,w){if(!k)return k;const a=new Set(this.naglasak(p,od).m),b=new Set(this.naglasak(p,w).m),n={...k};for(const g in n)if(a.has(g)!=b.has(g)&&(a.has(g)?n[g]>0:n[g]<0))delete n[g];return n},
 // udio vježbi po naglasku nakon tvojih odgovora: 1 više, -1 manje; proba je privremena vrijednost dok provjera računa
 udjel(p,w){if(this.proba)return this.proba;for(let i=w-1;i>=0;i--){const z=p.prov?.[i];if(z?.kum)return(z.van?z.prijeU:z.ud)||{}}return{}},
 // promjena koja vrijedi u tjednu w: zbroj svih dosadašnjih provjera koje nisu poništene
 korekcija(p,w){for(let i=w-1;i>=0;i--){const z=p.prov?.[i];if(z?.kum)return this.cisto(p,z.van?z.prije:z.kum,i,w)}return null},
 // što kažeš o naglasku: mišić → [odgovor, važnost]; kod proturječnih odgovora vrijedi oprezniji
 osjecaj(p,w,od={}){const O=p.osj?.[w]||{},N=this.naglasak(p,w),R={},T={previse:3,taman:2,malo:1};for(const f of N.ime){const v=O[f];if(!v)continue;const V=N.po[f].filter(g=>VELIKI.includes(g)),L=(V.length?V:N.po[f]).slice().sort((a,b)=>(od[a]||0)-(od[b]||0));L.forEach((g,i)=>{if(!R[g]||T[v]>T[R[g][0]])R[g]=[v,60-i*15]})}return R},
 // na koje blokove idu dodane i skinute serije: gdje mišiću najviše pomažu, a trening ostaje u zadanim minutama
 dodaci(p,w,kol,dur,kum=this.korekcija(p,w)){if(!kum||!Object.values(kum).some(Boolean)||this.tjedni(p)[w]?.vrsta!='gradnja')return null
  const kk=JSON.stringify([p.ts,p.zamj,p.uci,p.min,p.dana,p.tj,p.cilj,p.nagl,p.naglT,p.razina,p.oprema,p.tezina,p.skokovi,kol]);if(memK!=kk){mem={};memK=kk}const k=w+JSON.stringify([kum,this.udjel(p,w)]);if(k in mem)return mem[k]
  const novo=p.nv||this.naglasak(p,w).od>=0,dan=(d,D)=>{const t=this.trening(p,w*p.dana+d,kol,dur,{dod:D});return{m:serijeMisica(t.plan.blokovi),B:t.plan.blokovi.filter(b=>b.vrsta=='snaga'),K:t.plan.blokovi.filter(b=>b.vrsta!='snaga').reduce((a,b)=>a+b.serije,0)}}
  const S=[...Array(p.dana)].map((_,d)=>dan(d,[])),K0=S.map(x=>x.K),D=S.map(x=>x.B.map(()=>0)),uk=()=>zbroji(S.map(x=>x.m)),b0=uk(),cilj=g=>(b0[g]||0)+(kum[g]||0)
  const probaj=(g,z)=>{let naj=null;const sad=uk();for(let d=0;d<p.dana;d++)for(let j=0;j<D[d].length;j++){const b=S[d].B[j];if(!b.vj.some(i=>udio(VJ[i].mi[g])>0))continue;if(z>0?b.serije>=NAJ_BLOK||D[d][j]>=2:b.serije<=2||D[d][j]<=(novo?-4:-2))continue
     const E=[...D[d]];E[j]+=z;const n=dan(d,E),raz=(n.m[g]||0)-(S[d].m[g]||0);if(raz*z<=0||!(z<0&&novo)&&n.B.some((x,i)=>i!=j&&x.serije!=S[d].B[i].serije))continue;if(z>0&&(Object.values(n.m).some(x=>x>NAJ_SESIJA)||n.K<(p.cilj=='kondicija'?K0[d]:K0[d]-1)))continue
     let c=0;for(const h of GRUPE){const r=(n.m[h]||0)-(S[d].m[h]||0),t=(sad[h]||0);if(!r||h==g)continue;if(z>0){if((kum[h]||0)<0)c+=2*r;if(t+r>NAJ_TJEDNO)c+=3;c+=t+r>cilj(h)+.01?.3*r:-.4*r}else c+=(kum[h]||0)>0||t+r<cilj(h)-.01?-.8*r:0}
     c-=Math.abs(raz)*.9;if(z>0)c+=(S[d].m[g]||0)*.05+(K0[d]-n.K)*.3;if(!naj||c<naj.c)naj={c,d,E,n}}
    if(naj){D[naj.d]=naj.E;S[naj.d]=naj.n}return!!naj}
  for(const z of novo?[-1,1]:[1,-1])for(const g of Object.keys(kum).filter(g=>kum[g]*z>0).sort((a,b)=>Math.abs(kum[b])-Math.abs(kum[a])))for(let n=0;n<8;n++){const o=(cilj(g)-(uk()[g]||0))*z;if(o<.75||!probaj(g,z))break}
  return mem[k]=D},
 // usporedba jednog odrađenog tjedna; sad je kraj tog tjedna, pa rezultat ne ovisi o danu kad se gleda
 usporedi(p,w,pov,kol,dur){const T=this.tjedni(p),I=[...Array(p.dana)].map((_,d)=>w*p.dana+d),odr=I.filter(i=>!p.odr[i].pre),kraj=Math.max(...I.map(i=>p.odr[i].ts)),poc=Math.max(p.ts-1,...Object.keys(p.odr).filter(i=>+i<w*p.dana).map(i=>p.odr[i].ts)),svoj=z=>z.prog!=null&&p.odr[z.prog]?.ts==z.ts
  const Z=pov.filter(z=>z.ts<=kraj&&z.ts>poc&&(z.prog==null||!svoj(z))||svoj(z)&&I.includes(+z.prog)),ima=new Set(Z.filter(svoj).map(z=>+z.prog)),// planirano je ono što je coach taj dan stvarno zadao, sa svim skraćenjima zbog umora ili stanke
   zadano=i=>{const O={};for(const j in p.odr)if(+j<i&&(p.odr[j].pre||p.odr[j].ts<p.odr[i].ts))O[j]=p.odr[j];return serijeMisica(this.trening(p,i,kol,dur,p.odr[i].pre?{}:this.stanje({...p,odr:O},p.odr[i].ts)).plan.blokovi)},M=I.map(zadano),pl=zbroji(M),dosao=zbroji(M.filter((_,j)=>odr.includes(I[j]))),od=zbroji([...Z.map(z=>z.mi||{}),...odr.filter(i=>!ima.has(i)).map(zadano)]),oc=odr.map(i=>p.odr[i].rpe||rpe(Z.find(z=>+z.prog==i)||{})).filter(Boolean),nap=oc.length?sred(oc):0,dovoljno=oc.length>=Math.min(2,odr.length)&&odr.length>0
  const pp=pov.filter(z=>z.ts<=kraj),tr=pp.length?Uci.aktivne(pp,kraj+1).map(id=>Uci.trend(pp,id,kraj+1)):[],nx=T.findIndex((x,i)=>i>w&&x.vrsta=='gradnja'),prije=this.cisto(p,this.korekcija(p,w)||{},w,nx<0?w:nx),kum={...prije},osj=this.osjecaj(p,w,od),G={},cilj=p.cilj=='kondicija'?6:TJEDNI,nag=new Set(this.naglasak(p,nx<0?w:nx).m),o={ts:kraj,n:odr.length,od:p.dana,izvan:Z.filter(z=>!svoj(z)).length,nap,kum,prije,nx,G,kond:[Math.round(this.minuta(p,w,kol,dur,'kondicija')),Math.round(Z.reduce((a,z)=>a+(z.kond||0),0))]}
  const kand=[],umor=dovoljno&&nap>=8.5
  for(const g of GRUPE){const a=pl[g]||0,b=od[g]||0;if(a<.5&&b<.5&&!nag.has(g))continue;const f=osj[g]?.[0];const x=G[g]={p:a,o:b,d:0,k:'',r:dosao[g]?b/dosao[g]:1},r=a?b/a:1,J=tr.filter(t=>(VJ[t.id].mi[g]||0)>=4),br=s=>J.filter(t=>t.st==s).length,ra=br('raste'),st=br('stoji'),pa=br('pada'),pr=p.prov?.[w-1]?.G?.[g]
   if(nx<0||T[w].vrsta!='gradnja'){x.k='mir';continue}
   if(pa>ra&&nap>=7.5&&dovoljno){x.d=-2;x.k='pada'}
   else if(x.r<.75&&pr?.r<.75&&a>4){x.d=-Math.max(1,Math.min(2,Math.round((dosao[g]-b)/2)));x.k='manje'}
   else if(f=='previse')x.k='previse'
   else if(r<.75)x.k='propust'
   else if(umor){if(a>6)kand.push([a,g,-1]);x.k='tesko'}
   else if(pa>ra)x.k='pad'
   else if(kol=='cuvaj'&&g=='Kvadriceps')x.k='koljeno'
   else if(f=='malo'&&nag.has(g)){if(b>=NAJ_TJEDNO-2)x.k='puno';else{x.k='trazis';kand.push([osj[g][1],g,nap>7.5?1:2])}}
   else if(f=='taman')x.k='taman'
   else if(!VELIKI.includes(g))x.k='prati'
   else if(st>ra&&b>=NAJ_TJEDNO-2)x.k='vrh'
   else if(st>ra&&dovoljno&&nap<8){x.k='stoji';kand.push([30+a,g,2])}
   else if(ra&&ra>=st)x.k='raste'
   else if(b>=cilj)x.k='dosta'
   else if(!dovoljno)x.k='ocjena'
   else if(nap>7.5)x.k='granica'
   else{x.k='malo';kand.push([(nag.has(g)?15:0)+(cilj-b)-VELIKI.indexOf(g)*.2,g,cilj-b>=3?2:1])}}
  // najviše tri mišića tjedno gore i četiri dolje, da se vidi što je pomoglo
  const gore=kand.filter(k=>k[2]>0).sort((a,b)=>b[0]-a[0]),dolje=kand.filter(k=>k[2]<0).sort((a,b)=>b[0]-a[0]);for(const k of dolje.slice(0,4))G[k[1]].d=k[2]
  const najv=g=>Math.max(NAJ_DOLJE,Math.min(NAJ_GORE,(prije[g]||0)+G[g].d));for(const g in G)if(G[g].d){kum[g]=najv(g);if(kum[g]==(prije[g]||0))G[g].d=0,G[g].k=G[g].k=='tesko'?'tesko':'rub'}
  if(nx>=0){const S0=this.serije(p,nx,kol,dur,prije),S=k=>this.serije(p,nx,kol,dur,k)
   // odgovor se mjeri prema odrađenom, a ne prema planiranom rastu: previše znači manje nego ovaj tjedan, taman otprilike isto
   const granica=g=>{const f=osj[g]?.[0],b=G[g]?.o||0;return f=='previse'?Math.max(NAJ_MANJE,Math.min(b-1,b*.87)):f=='taman'&&G[g].r>=.75?b*1.15+1:99},skini=()=>{for(const g in osj)if(G[g]&&granica(g)<99){const od=kum[g]||0;const Sk=S(kum);let n=od,s=Sk[g]||0,naj=n;for(let i=0;i<9&&s>granica(g)&&n>NAJ_SKINI;i++){n--;const Q=S({...kum,[g]:n}),q=Q[g]||0;if(Object.keys(osj).some(h=>h!=g&&G[h]&&osj[h][0]!='previse'&&(Q[h]||0)<G[h].o*(osj[h][0]=='malo'?1:.87)-.2&&(Q[h]||0)<(Sk[h]||0)-.4))break;if(q<s-.2){s=q;naj=n}}if(naj<od){kum[g]=naj;G[g].d=naj-(prije[g]||0);if(!G[g].d)delete G[g].d,G[g].d=0}}}
   skini();const sve=m=>Object.values(m).reduce((a,x)=>a+x,0),naj=sve(S(kum))*1.2+2;let br=0;for(const[,g,d]of gore){if(br==3){G[g].k='red';continue}if(G[g].k=='trazis'&&(S(kum)[g]||0)>=G[g].o+1.5){G[g].k='poPlanu';continue}if((S(kum)[g]||0)>=NAJ_TJEDNO-1){G[g].k='vrh';continue}const n=Math.min(NAJ_GORE,(prije[g]||0)+d),pok={...kum,[g]:n},Sk=S(kum),a=Sk[g]||0,Sp=S(pok),c=Sp[g]||0;if(c>=a+.75&&sve(Sp)>naj){G[g].k='red';continue}if(n==(prije[g]||0)){G[g].k='rub';continue}if(GRUPE.some(h=>osj[h]?.[0]=='previse'&&(Sp[h]||0)-(Sk[h]||0)>=.75)){G[g].k='nema';continue}if(c<a+.75||GRUPE.some(h=>(Sk[h]||0)-(Sp[h]||0)>=1)){
     // kad nema mjesta, a korisnik traži više, seriju ustupa mišić koji nije naglasak i ima ih dovoljno
     let ok=0;if(G[g].k=='trazis')for(const h of GRUPE.filter(h=>G[h]&&!nag.has(h)&&!G[h].d&&!osj[h]&&(Sk[h]||0)>=cilj*.8&&(prije[h]||0)>NAJ_DOLJE+1).sort((a,b)=>(Sk[b]||0)-(Sk[a]||0)).slice(0,4)){const q={...pok,[h]:(prije[h]||0)-2},Sq=S(q);if((Sq[g]||0)<a+.75||(Sq[h]||0)>(Sk[h]||0)-.45||GRUPE.some(j=>j!=h&&(Sk[j]||0)-(Sq[j]||0)>=(nag.has(j)?1:2.6)))continue;kum[g]=n;kum[h]=q[h];G[g].d=d;G[h].d=-2;G[h].k='ustupa';ok=1;br++;break}
     if(!ok)G[g].k='nema';continue}kum[g]=n;G[g].d=d;br++}
   // kad serije ne pomažu, mijenja se udio vježbi: više za ono čega je premalo, manje za ono čega je previše
   const U0=this.udjel(p,w+1>nx?w:nx),Nn=this.naglasak(p,nx);let U={...U0};o.prijeU=U0;const srU=(m,f)=>Nn.po[f].reduce((a,g)=>a+(m[g]||0),0)/Nn.po[f].length
   if(p.nv||Nn.od>=0)for(const f of Nn.ime){const v=p.osj?.[w]?.[f],L=Nn.po[f],z=v=='malo'?1:v=='previse'?-1:0;if(!z||z>0&&L.some(g=>['pada','manje','tesko','propust','pad','koljeno'].includes(G[g]?.k)))continue
    for(let i=0;i<3;i++){this.proba=U;const A=S(kum),cil=srU(od,f),s=srU(A,f),n=(U[f]||0)+z;if(n>1||n<-2||(z>0?s>=cil+1||s>=NAJ_TJEDNO-2:s<=Math.max(NAJ_MANJE,cil-1)))break
     const q={...U,[f]:n};this.proba=q;const B=S(kum),d=(srU(B,f)-s)*z;if(d<.5&&n>-2&&z<0){U=q;continue}if(d<1||Nn.ime.some(h=>h!=f&&(p.osj?.[w]?.[h]=='previse'?srU(B,h)-srU(A,h)>=.75:srU(A,h)-srU(B,h)>=1.5)))break
     U=q;for(const g of L)if(G[g]&&!G[g].d)G[g].k=z>0?'viseV':'manjeV'}}
   o.ud=U;this.proba=U;skini();const Um=JSON.stringify(U)!=JSON.stringify(U0)
   // vježbe idu u parovima, pa provjeri da se svaka najavljena promjena doista vidi u planu
   for(let n=0;n<8;n++){const S1=S(kum);let kriv=0;for(const g in G){const x=G[g];x.a=S0[g]||0;x.b=S1[g]||0;if(!kriv&&(x.d>0&&x.b<x.a+.7||x.d<0&&x.b>x.a-.45)){x.k=x.d>0?'nema':'dno';x.d=0;if(prije[g])kum[g]=prije[g];else delete kum[g];kriv=1}}if(!kriv)break}
   this.proba=null;for(const g in G)if(G[g].k=='viseV'&&G[g].b<G[g].a+.35)G[g].k='nema';else if(G[g].k=='manjeV'&&G[g].b>G[g].a-.35)G[g].k='dno';else if(!G[g].d&&!/mir|V$/.test(G[g].k))if(G[g].b>=G[g].a+.75)G[g].k=Um?'uzV':'uz';else if(Um&&G[g].b<=G[g].a-1)G[g].k='ustupa'}
  return o},
 // provjeri svaki završeni tjedan; kad idući počne, ocjena se više ne mijenja
 provjeri(p,pov,kol,dur){const k=JSON.stringify([p.ts,p.odr,p.zamj,p.uci,p.osj,p.naglT,kol,pov.length,pov.slice(0,40).map(z=>[z.ts,z.rpe,z.iz,z.prog])]);if(k==zadnjaK&&zadnjiP==p)return p.prov;p.prov??={};for(let w=0;w<p.tj;w++){let gotov=true;for(let d=0;d<p.dana;d++)if(!p.odr[w*p.dana+d])gotov=false;if(!gotov){delete p.prov[w];continue}const dalje=Object.keys(p.odr).some(i=>+i>=(w+1)*p.dana);if(dalje){p.prov[w]??={star:1};continue}const van=p.prov[w]?.van;p.prov[w]=this.usporedi(p,w,pov,kol,dur);if(van)p.prov[w].van=1}zadnjaK=k;zadnjiP=p;return p.prov},
 // zadnja provjera i njezino objašnjenje u rečenicama
 zadnjaProvjera(p){for(let w=p.tj-1;w>=0;w--)if(p.prov?.[w]?.G)return{w,...p.prov[w]};return null},
 razlogProvjere(z,g,p){const x=z.G[g],b=v=>zarez(v),s=(v,r=Math.round(v*2)/2)=>r%1?`${zarez(r)} serije`:broj(r,'serija','serije','serija'),N=z.nap?zarez(z.nap):'',cilj=p.cilj=='kondicija'?6:TJEDNI
  return({pada:[`Rezultat pada, a treninzi su u prosjeku ${N} od 10. Mišić se ne stigne oporaviti, pa skidam dio posla.`,'volumen','procjena'],
   manje:[`Drugi tjedan zaredom odrađeno je osjetno manje od plana (${b(x.o)} od ${b(x.p)}). Spuštam plan na ono što stane u tjedan. I manje serija čuva i gradi mišić.`,'volumen','procjena'],
   propust:[`Odrađeno je ${b(x.o)} od ${b(x.p)}. Propušteno ne nadoknađujem, plan ostaje isti.`,'gubitak'],
   tesko:[x.d?`Tjedan je bio vrlo težak, prosjek ${N} od 10. Malo manje serija vratit će kvalitetu.`:`Tjedan je bio vrlo težak, prosjek ${N} od 10, pa ovdje ništa ne dodajem.`,'prilagodba','procjena'],
   pad:['Rezultat pada, a tjedan nije bio težak. Uzrok vjerojatno nije broj serija, nego san, stres ili prehrana. Plan ostaje.','procjena'],
   stoji:['Napredak stoji, a oporavak drži. Dodatne serije prvi su razuman korak.','volumen'],
   malo:[`Dobiva ${s(x.o)} tjedno, a cilj je oko ${cilj}. Tjedan je dobro sjeo, pa ima mjesta za još.`,'volumen','acsm'],
   previse:[`Kažeš da je ovoga bilo previše (${s(x.o)}). Skidam dio serija.`,'prilagodba','procjena'],
   trazis:[`Tražiš više, a tjedan to dopušta. Dobiva ${s(x.o)} i dodajem još.`,'volumen','procjena'],
   taman:[x.d<0?`Kažeš da je ${s(x.o)} taman, pa planirani rast ublažavam.`:`Kažeš da je ${s(x.o)} taman, pa ništa ne mijenjam.`,'procjena'],
   poPlanu:[`Tražiš više, a po planu ovdje ionako idu serije gore.`,'napredak','procjena'],
   viseV:['Za dodatne serije nema mjesta, pa ovom mišiću dajem veći udio vježbi.','volumen','procjena'],manjeV:['Kažeš da je ovoga bilo previše, pa mu dajem manji udio vježbi.','prilagodba','procjena'],uzV:['Dobiva više jer se dio vježbi promijenio.','procjena'],
   ustupa:['Naglasak je drugdje i tražiš više, pa ovaj mišić ustupa koju seriju. Za održavanje je i manje dovoljno.','gubitak','procjena'],
   puno:[`Već dobiva ${s(x.o)} tjedno. Više od toga rijetko pomaže, pa ne dodajem.`,'volumen','procjena'],
   raste:[x.o<cilj?`Raste i s ${b(x.o)} serija, pa ništa ne diram.`:'Raste. Što radi, ne diram.','procjena'],
   dosta:[`Dobiva ${s(x.o)}, a to je dovoljno za rast.`,'volumen'],vrh:[`Napredak stoji, ali serija je već ${b(x.o)}. Više ne pomaže, bolje je promijeniti vježbu ili odmoriti.`,'volumen','procjena'],
   ocjena:['Nema dovoljno ocjena težine, pa ne dodajem naslijepo. Ocijeni treninge od 1 do 10.','rpe'],granica:[`Tjedan je bio na granici (${N} od 10), pa serije zasad ne dodajem.`,'prilagodba','procjena'],
   nema:[p.cilj=='kondicija'?`Dobro bi došla koja serija više, ali ne stane u ${p.min} minuta bez skidanja kondicije.`:`Dobro bi došla koja serija više, ali trening bi prešao ${p.min} minuta ili bi drugi mišić iz istog para dobio previše. Dulji trening ili dan više otvorio bi mjesto.`,'volumen'],
   red:['Na redu je kasnije. Dodajem najviše za tri mišića tjedno, da se vidi što je pomoglo.','procjena'],rub:['Promijenjeno je već onoliko koliko ovaj program dopušta.','procjena'],
   dno:['Skinuo bih koju seriju, ali vježbe su već na najmanjem smislenom broju.','procjena'],uz:['Dobiva više serija uz dodane vježbe za druge mišiće.','procjena'],
   koljeno:['Uključeno je čuvanje koljena, pa ovdje ništa ne dodajem.','koljeno'],prati:['Radi uz druge vježbe, pa ga ne guram posebno.','procjena'],mir:['','procjena']})[x.k]||['','procjena']},
 // za svaki naglasak: odgovor, koliko je u prosjeku dobio po mišiću i što se u idućem tjednu mijenja
 pitaj(p,z){return z.nx>=0&&this.tjedni(p)[z.w].vrsta=='gradnja'},
 naglasci(p,z){const N=this.naglasak(p,z.w),N2=z.nx>=0?this.naglasak(p,z.nx).ime:[],pit=this.pitaj(p,z),d=v=>zarez(Math.round(v*2)/2)
  return N.ime.map(f=>{const V0=N.po[f].filter(g=>VELIKI.includes(g)),L=V0.length?V0:N.po[f],sr=k=>L.reduce((a,g)=>a+(z.G[g]?.[k]||0),0)/L.length,v=pit&&p.osj?.[z.w]?.[f]||'',o=sr('o'),a=sr('a'),b=sr('b'),K=L.map(g=>z.G[g]).filter(Boolean),raz=(...R)=>{for(const k of[...R,'pada','manje','tesko','propust','nema','red','koljeno','pad','puno','vrh','rub','dno']){const g=L.find(g=>z.G[g]?.k==k);if(g)return this.razlogProvjere(z,g,p)[0]}return''},kad=z.nx==z.w+1?'Idući tjedan':`Od ${z.nx+1}. tjedna`,od=x=>`${kad} ${x}: ${d(o)} → ${d(b)} serija${L.length>1?' po mišiću':''}${K.some(x=>/V$/.test(x.k))?', uz zamjenu dijela vježbi':''}.`;let t=''
   if(!pit||z.van);else if(!N2.includes(f)&&this.naglasak(p,z.nx).od>z.w)t='Od idućeg tjedna više nije naglasak.'
   else if(v=='malo')t=K.some(x=>/tesko|pada|manje/.test(x.k))?raz('pada','manje','tesko'):b>=o+.75?od('više'):raz('nema')||'Ostaje kako jest.'
   else if(v=='previse')t=b<=o-.75?od('manje'):o<=NAJ_MANJE+1?'Manje od ovoga ne idem, jer toliko treba za održavanje.':'Vježbe su već na najmanjem broju serija. Skrati trening ili isključi ovaj naglasak.'
   else if(v=='taman')t=b<=o-1.5?`${od('manje')} ${raz()}`.trim():od('otprilike isto')
   return{f,v,o,a,b,t}})},
 // prijedlog promjene: naglasak koji ima dovoljno ustupa mjesto dijelu tijela koji zaostaje
 prijedlog(p,z,kol){if(z.nx<0)return null;const N=this.naglasak(p,z.nx);if(!N.ime.length||p.naglT?.[z.nx]||p.naglT?.[z.w+1])return null;const sr=(L,k)=>{const V=L.filter(g=>VELIKI.includes(g)&&g!='Biceps');return V.length?V.reduce((a,g)=>a+(z.G[g]?.[k]||0),0)/V.length:99},cilj=p.cilj=='kondicija'?6:TJEDNI
  const sit=N.ime.filter(f=>NAGLASCI[f]&&(p.osj?.[z.w]?.[f]=='previse'||p.osj?.[z.w]?.[f]!='malo'&&sr(N.po[f],'o')>=cilj*1.2)).sort((a,b)=>sr(N.po[b],'o')-sr(N.po[a],'o'))[0];if(!sit)return null
  const novi=Object.keys(NAGLASCI).filter(f=>!N.ime.includes(f)&&!NAGLASCI[f].some(g=>N.m.includes(g))&&!(kol!='ok'&&f=='Gornji dio nogu')).map(f=>[f,sr(NAGLASCI[f],'o')]).filter(x=>x[1]<cilj*.7).sort((a,b)=>a[1]-b[1])[0];return novi?{od:sit,na:novi[0],s:novi[1],previse:p.osj?.[z.w]?.[sit]=='previse'}:null},
 sazetak(p,z){const U=Object.keys(z.G),uN=z.ud||{},uS=z.prijeU||{},vj=Object.keys(uN).filter(f=>(uN[f]||0)!=(uS[f]||0)).map(f=>`${uN[f]>(uS[f]||0)?'više':'manje'} za ${f.toLowerCase()}`),vr=this.tjedni(p)[z.w].vrsta,gore=U.filter(g=>z.G[g].d>0),dolje=U.filter(g=>z.G[g].d<0),u=vr=='gradnja'&&z.nx>z.w+1?` Promjena vrijedi od ${z.nx+1}. tjedna, jer je prije njega lakši tjedan.`:''
  const t=vr!='gradnja'?(vr=='lakši'?'Lakši tjedan služi oporavku, pa po njemu ne mijenjam plan.':'Program je gotov, plan se više ne mijenja.'):z.nx<0?'Slijedi završni tjedan s manje serija, pa plan više ne mijenjam.':z.van?'Promjene su isključene, plan ostaje kakav je bio.':[gore.length&&`Dodajem serije za: ${nabroji(gore).toLowerCase()}.`,dolje.length&&`Skidam serije za: ${nabroji(dolje).toLowerCase()}.`,vj.length&&`Mijenjam dio vježbi: ${vj.join(', ')}.`].filter(Boolean).join(' ')||(z.n<z.od*.75?'Propušteno ne nadoknađujem, plan ostaje isti.':U.some(g=>z.G[g].k=='ocjena')?'Bez ocjena težine ne dodajem naslijepo. Nakon treninga odaberi broj od 1 do 10.':U.some(g=>z.G[g].k=='tesko')?'Tjedan je bio težak, pa ništa ne dodajem.':U.some(g=>z.G[g].k=='propust')?'Dio serija je izostao. Ne nadoknađujem ih, plan ostaje isti.':'Plan i odrađeno se dobro slažu. Ništa ne mijenjam.')
  const pz=p.prov[z.w-1],cesto=z.n<=z.od*.75&&pz?.G&&pz.n<=pz.od*.75&&p.dana>2?` Dva tjedna zaredom nisi na svim treninzima. U idućem programu odaberi ${broj(Math.max(2,Math.round((z.n+pz.n)/2)),'trening','treninga','treninga')} tjedno, pa će svaki mišić doći na red.`:''
  return{t:t+cesto+((gore.length||dolje.length||vj.length)&&!z.van?u:''),gore,dolje,mijenja:gore.length+dolje.length+vj.length>0}}}})())
