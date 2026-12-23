// Najčešća greška na liku: ista vježba, namjerno krivo, pa ispravno. Pogreška se dodaje na pozu, a oslonci (šake, stopala) ostaju gdje jesu.
// Ritam ponavljanja: iz samog pokreta se očita kad tijelo ide dolje, drži i ide gore.
'use strict'
const Greske=(()=>{
const mi=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f),K1=s=>s=='L'?1:-1
// kakav je položaj tijela u toj pozi
const vrsta=P=>Math.abs(P.hr[2])>50?'bok':P.hr[0]>60&&P.hp[1]<.80?'dolje':P.hr[0]<-45?'gore':P.hr[0]>32?'pregib':'stoji'
const oslonac=P=>P.mL[0]<.5||P.mR[0]<.5,dub=P=>Math.max(.2,Math.min(1,(1.02-P.hp[1])/.36)),stopalo=P=>P.gL[0]<.5&&P.gR[0]<.5
// tijelo u uporu: kad kuk promijeni visinu, stopala priđu za nekoliko centimetara jer je put preko kuka dulji
const pridji=(P,d)=>{for(const s of'LR')if(P['g'+s][0]<.5)P['s'+s][2]+=d*Math.sign(P.hp[2]-P['s'+s][2]||1)}
const dolje=(P,m)=>Math.min(m,Math.max(0,P.hp[1]-.17)*.34)
// most: ramena ostaju na podu, pa se kut trupa mijenja s visinom kukova
const most=(P,f)=>{const b=Math.asin(Math.max(0,Math.min(.99,(P.hp[1]-.118)/.46))),c=b*f;P.hp[1]+=.46*(Math.sin(c)-Math.sin(b));P.hp[2]+=.46*(Math.cos(c)-Math.cos(b));P.hr[0]+=(b-c)/D2;P.nk[0]-=(b-c)/D2*.75}
// [uzorak u tekstu greške, u kojim položajima, gdje se vidi, pomak poze (P poza, a jačina 0-1)]
const L=[
 ['kukpad',/(Kukovi|Kuk|kukova|Kuk propada).*(propada|padaju|padne|padnu|propadn|pada|tone)|Donja leđa (propad|popust)|Leđa propadaju|Opuštanje trbuha|Ležanje na podu|Kukovi zaostaju/i,['dolje'],'pelvis',(P,a)=>{const d=dolje(P,.10)*a;P.hp[1]-=d;P.hr[0]-=20*d;P.sp[0]-=175*d;P.nk[0]-=60*d;pridji(P,.62*d)}],
 ['kukpadb',/(Kukovi|Kuk).*(propada|padaju|pada|tone|padne)|Trup se okreće/i,['bok'],'pelvis',(P,a)=>{P.hp[1]-=.065*a;P.hr[2]+=6*a*Math.sign(P.hr[2]||1);P.sp[2]-=14*a*Math.sign(P.hr[2]||1)}],
 ['mostpad',/Kukovi (padaju|ne idu|propadaju)|Zdjelica (tone|se njiše)/i,['gore'],'pelvis',(P,a)=>{if(P.hr[0]<-88)most(P,1-.5*a);else P.hp[1]-=.30*a*Math.max(0,P.hp[1]-.14)}],
 ['kukgore',/Kukovi (bježe|lete|su previsoko|idu prema stropu|idu gore|se dižu|skaču|ostaju gore|ostaju visoko)|Kukovi su previsoko/i,['dolje'],'pelvis',(P,a)=>{P.hp[1]+=.16*a;P.hr[0]+=19*a;P.nk[0]+=8*a;P.hp[2]+=.035*a;pridji(P,.13*a)}],
 ['ramenaiza',/Ramena (ostaju|idu|se vraćaju).*dlanova|Dlanovi su predaleko|Dlanovi su ispred/i,['dolje'],'chest',(P,a)=>{const f=Math.max(.15,Math.min(1,(P.hp[1]-.2)/.25))*a;P.hp[2]-=.10*f;P.hp[1]-=.03*f;pridji(P,-.09*f)}],
 ['laktovi',/Laktovi.*(u stranu|visini)|Laktovi bježe/i,['dolje'],'faAL',(P,a)=>{for(const s of'LR')P['e'+s]=mi(P['e'+s],[K1(s)*1.6,.15,.25],a)}],
 ['koljena',/(koljen[oa]).*(unutra|ne prat|bježi|uvija)/i,['stoji','pregib'],'shinL',(P,a)=>{for(const s of'LR'){if(P['g'+s][0]>.5)continue;P['k'+s]=mi(P['k'+s],[-K1(s)*.62,0,1],a)}}],
 ['grba',/[Ll]eđa se (zaobl|lome)|Savijanje u leđima|Pokret postaje čučanj|Dizanje rukama/i,['pregib','stoji'],'spB',(P,a)=>{P.sp[0]+=40*a;P.hr[0]-=8*a;P.nk[0]+=14*a}],
 ['grbad',/[Ll]eđa se zaobl/i,['dolje'],'spB',(P,a)=>{P.sp[0]+=26*a;P.hr[0]-=6*a;P.hp[1]+=.03*a}],
 ['luk',/[Ll]eđa se uvijaju|Potisak iz donjih|Rebra se otvaraju|Trup se naginje unatrag/i,['stoji'],'spA',(P,a)=>{P.sp[0]-=30*a;P.hr[0]+=5*a;P.nk[0]+=8*a}],
 ['lukd',/[Ll]eđa se uvijaju|Prejako uvijanje/i,['dolje'],'spA',(P,a)=>{const d=dolje(P,.06)*a;P.sp[0]-=300*d;P.hp[1]-=d;pridji(P,.7*d)}],
 ['lukg',/Donja leđa se (odvajaju|podižu)|[Ll]eđa se uvijaju|Guranje iz|Leđa gube zaoblj|Rebra se otvaraju/i,['gore'],'spA',(P,a)=>{const n=P.hp[1]<.2;P.sp[0]-=(n?20:26)*a;P.hr[0]+=(n?12:26)*a;P.hp[1]+=(n?.012:.02)*a}],
 ['trupnap',/Trup (se lomi|pada|se naginje$|se naginje naprijed)|Prsa (idu|padaju)|Ramena padaju naprijed|Laktovi padaju|Pad u donji|Bučica se odmiče/i,['stoji','pregib'],'chest',(P,a)=>{const d=dub(P);P.hr[0]+=22*a*d;P.sp[0]+=20*a*d;P.nk[0]+=6*a}],
 ['trupnat',/Trup se naginje unatrag|Kukovi zaostaju/i,['stoji'],'chest',(P,a)=>{P.hr[0]-=15*a;P.sp[0]-=8*a}],
 // ruke koje slobodno vise (zadane u prostoru, ne uz trup) idu za ramenima
 ['trupbok',/naginje (na|u)|Naginjanje|Zanošenje|Njihanje|Gubitak ravnoteže/i,['stoji','pregib'],'chest',(P,a)=>{P.hr[2]+=9*a;P.sp[2]+=16*a;for(const s of'LR')if(P['m'+s][0]<.5){P['h'+s][0]-=.145*a;P['h'+s][1]+=(K1(s)*.076-.027)*a}}],
 ['usi',/(Ramena|Rame).*(uš|uh)|Dizanje samo ramenom|Dizanje samo iz vrata/i,['stoji','dolje','pregib','gore','bok'],'neck',(P,a)=>{P.lL[0]+=24*a;P.lR[0]+=24*a;P.nk[0]+=6*a;if(oslonac(P))P.hp[1]-=.075*a}],
 ['glavadolje',/Glava (pada|ide naprijed)|Povlačenje (vrata|glave)|Vrat je napet|Težina je na vratu/i,['stoji','dolje','pregib','gore'],'head',(P,a)=>{P.nk[0]+=34*a}],
 ['glavagore',/Glava je zabač|Vrat je zabač|Zabacivanje glave|Zamah glavom/i,['dolje','gore','stoji'],'head',(P,a)=>{P.nk[0]-=40*a}],
 ['okret',/Kukovi se (okreću|njišu|okrenu)|Zdjelica se okreće|Trup se okreće|Okretanje trupa|Kuk se otvara|Njihanje kukova|Ramena se okreću|Kuk pada|Kuk propada|Miču se kukovi/i,['dolje','pregib'],'pelvis',(P,a)=>{P.hv[0]+=28*a;P.sp[1]-=28*a;pridji(P,.02*a)}],
 ['klek',/Kukovi se (savijaju|lome)/i,['stoji','pregib','gore','dolje'],'pelvis',(P,a)=>{P.hr[0]+=30*a*(P.hr[0]<-45?-.6:1)}],
 ['peta',/Pet[ae] se diž|Koljena su ispred/i,['stoji','pregib'],'footL',(P,a)=>{const d=dub(P);for(const s of'LR'){if(P['g'+s][0]>.5||P['r'+s][0]>12)continue;P['r'+s][0]+=30*a*d}P.hp[2]+=.07*a*d}],
 ['koljsav',/Koljena se (previše|jako) savij/i,['pregib','stoji'],'shinL',(P,a)=>{const d=Math.min(1,Math.max(0,P.hr[0])/50);P.hp[1]-=.17*a*d;P.hr[0]-=16*a*d;P.hp[2]+=.06*a*d}],
 ['pola',/Skraćeni skle|Sklek do pola|Opseg je premali|Dolje samo do/i,['dolje'],'chest',(P,a,q)=>{const G=q.f(0);for(const k of['hp','hr','sp','nk'])P[k]=mi(P[k],G[k],.55*a)}]]
const mem={}
// sve greške vježbe koje se mogu nacrtati: [{t: tekst, k, mj: zglob, f}]
function za(v){if(mem[v.id])return mem[v.id];const q=POKRETI[v.id],o=[];if(!q||!q.f||v.uloga)return mem[v.id]=o;const V=new Set([0,.25,.5,.75].map(x=>vrsta(q.f(x*q.dur))));for(const t of v.greske||[]){const g=L.find(x=>x[1].test(t)&&x[2].some(y=>V.has(y))&&!o.some(z=>z.k==x[0]));if(g&&!(NE[v.id]||[]).includes(g[0]))o.push({t,k:g[0],mj:g[3],f:g[4],v:g[2]})}return mem[v.id]=o}
// ovdje oslonac ne dopušta pomak, pa bi slika lagala
const NE={dragonflag:['klek'],hindu:['usi'],bocniplank:['usi'],burpeesklek:['pola'],navyseal:['pola','kukpad'],climberssklek:['kukgore'],bocnirot:['kukpadb'],archrock:['lukd'],lsit:['usi'],loptadodaj:['lukg']}
const primijeni=(P,g,a,q)=>{if(a>.002){for(const k in P)P[k]=P[k].slice();const w=g.v.includes(vrsta(P))?1:0;if(w)g.f(P,a,q)}return P}
return{za,primijeni,NE,L,vrsta}})()

// ── ritam ponavljanja ──
const Ritam=(()=>{const mem={}
// signal je visina onoga što se najviše diže: prsa, zdjelica, šake ili stopala
function za(id,K,T){if(mem[id]!==undefined)return mem[id];const q=POKRETI[id];if(!q||q.hod||q.dur<1.6||/rock$|^tgu|^halo$|^provlacenje$|^stirpot$|^boks$/.test(id))return mem[id]=null;const n=96,S={prsa:[],kuk:[],sake:[],stopala:[]},y=(X,k)=>X[T.id[k]][1]
 for(let i=0;i<n;i++){const X=K.rijesi(q.f(i/n*q.dur),opcije(q,0)).X;S.prsa.push(y(X,'chest'));S.kuk.push(y(X,'pelvis'));S.sake.push((y(X,'handL')+y(X,'handR'))/2);S.stopala.push((y(X,'footL')+y(X,'footR'))/2)}
 const ras=a=>Math.max(...a)-Math.min(...a),W={prsa:1.25,kuk:1.2,sake:1,stopala:.9},k=Object.keys(S).sort((a,b)=>ras(S[b])*W[b]-ras(S[a])*W[a])[0],s=S[k];if(ras(s)<.07)return mem[id]=null
 const mn=Math.min(...s),r=ras(s),v=s.map((_,i)=>(s[(i+2)%n]-s[(i+n-2)%n])),vm=Math.max(...v.map(Math.abs));let f=v.map(x=>x>.14*vm?1:x<-.14*vm?-1:0)
 // odsječci kraći od 0,18 s pripadaju susjedu
 for(let p=0;p<3;p++){const O=[];let i=0;while(i<n&&f[i]===f[(i+n-1)%n])i++;if(i>=n)return mem[id]=null;for(let c=0;c<n;){let j=0;while(j<n-c&&f[(i+c+j)%n]===f[(i+c)%n])j++;O.push([(i+c)%n,j,f[(i+c)%n]]);c+=j}for(const[a,d]of O)if(d/n*q.dur<.18)for(let j=0;j<d;j++)f[(a+j)%n]=f[(a+n-1)%n]}
 return mem[id]={f,h:s.map(x=>(x-mn)/r),dur:q.dur,n,k}}
const stanje=(R,t)=>{const x=((t/R.dur)%1+1)%1*R.n,i=Math.floor(x)%R.n;return{smjer:R.f[i],h:R.h[i]+(R.h[(i+1)%R.n]-R.h[i])*(x-Math.floor(x))}}
return{za,stanje}})()
