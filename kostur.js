// Kostur: iz poze (kukovi, kralježnica, mete šaka i stopala) računa matrice svih kostiju.
'use strict'
const D2=Math.PI/180
const POZA={hp:[0,.972,0],hr:[0,0,0],sp:[0,0,0],nk:[0,0,0],
  hL:[.30,.80,.06],hR:[-.30,.80,.06],fL:[.05,-1,.12],fR:[-.05,-1,.12],nL:[-1,0,0],nR:[1,0,0],eL:[.35,0,-1],eR:[-.35,0,-1],cL:[.28],cR:[.28],lL:[0,0],lR:[0,0],
  sL:[.115,0,.13],sR:[-.115,0,.13],rL:[0,9,0],rR:[0,-9,0],kL:[.16,0,1],kR:[-.16,0,1],tL:[1],tR:[1],
  // slobodne ruke: smjer nadlaktice i podlaktice u prostoru prsa, m=1 uključuje
  uL:[.22,-.97,.06],uR:[-.22,-.97,.06],wL:[.10,-.93,.34],wR:[-.10,-.93,.34],mL:[0],mR:[0],
  // noga iz kuka: [pregib, odmak, koljeno, gležanj, rotacija] u stupnjevima, g=1 uključuje; b=1: smjer ruke vrijedi u prostoru, ne u prsima
  aL:[0,0,0,0,0],aR:[0,0,0,0,0],gL:[0],gR:[0],bL:[0],bR:[0],
  // zaokret cijelog tijela oko njegove uzdužne osi
  hv:[0]}
const MEKE=Object.keys(POZA)
function zrcali(k){const o={};for(const n in k){const v=k[n];if(n=='t'||n=='_'){o[n]=v;continue}
  if(n=='hv')o.hv=[-v[0]];else if(n=='hp')o.hp=[-v[0],v[1],v[2]];else if(n=='hr'||n=='sp'||n=='nk')o[n]=[v[0],-v[1],-v[2]]
  else{const m=n[0]+(n[1]=='L'?'R':'L');o[m]=/^[hfneskuw]/.test(n)?[-v[0],v[1],v[2]]:n[0]=='r'?[v[0],-v[1],-v[2]]:v.slice()}}return o}
// Kretanje: kroz ključne poze ide periodična putanja s najmanjim trzajem (Flash i Hogan 1985), pa su i ubrzanja glatka.
// Kanali kasne jedan za drugim kao u tijela (trup, glava, nadlaktica, podlaktica, prsti).
const UZ=200
const MEK={hp:.050,hr:.060,sp:.075,nk:.095,h:.040,f:.055,n:.055,e:.060,u:.060,w:.062,m:.050,s:.030,r:.034,k:.060,t:.032,c:.070,l:.065,a:.055,g:.045,b:.05}
const KASNI={sp:.030,nk:.075,u:.018,w:.060,c:.080,l:.025}
const vrstaK=n=>/^(hp|hr|sp|nk)$/.test(n)?n:n[0]
// rješava (tau^6 * D3'D3 + tezine) x = b za periodični niz; vraća funkciju rješavanja
function glatko(W,tau,dur){const n=UZ,dt=dur/n,c=Math.pow(tau/dt,6),A=Array.from({length:n},()=>new Float64Array(n)),d=[-1,3,-3,1]
  for(let i=0;i<n;i++){A[i][i]+=W[i];for(let a=0;a<4;a++)for(let b=0;b<4;b++)A[(i+a)%n][(i+b)%n]+=c*d[a]*d[b]}
  const od=i=>i>=n-3?0:Math.max(0,i-3)
  for(let i=0;i<n;i++)for(let j=od(i);j<=i;j++){let s=A[i][j];for(let k=Math.max(od(i),od(j));k<j;k++)s-=A[i][k]*A[j][k];A[i][j]=i==j?Math.sqrt(Math.max(s,1e-12)):s/A[j][j]}
  return b=>{const y=new Float64Array(n);for(let i=0;i<n;i++){let s=b[i];for(let k=od(i);k<i;k++)s-=A[i][k]*y[k];y[i]=s/A[i][i]}for(let i=n-1;i>=0;i--){let s=y[i];for(let k=i+1;k<n;k=k==i+3&&k<n-3?n-3:k+1)s-=A[k][i]*y[k];y[i]=s/A[i][i]}return y}}
function krivulja(keys,dur,o={}){
  let prev={};for(const n of MEKE)prev[n]=POZA[n];const SVE=keys.map(k=>{const r={};for(const n of MEKE)r[n]=k[n]||prev[n];prev=r;return{t:k.t*dur,r,ima:k._?k:null}})
  // ključ s oznakom _ zadaje samo svoje kanale; ostali kroz taj trenutak prolaze bez zastoja, da se ruke, noge i trup kreću zajedno
  const KZ={},kljucevi=m=>KZ[m]??=SVE.some(k=>k.ima)?SVE.filter(k=>!k.ima||k.ima[m]):SVE
  // kad se smjer ruke okreće za više od 75°, put ide po kugli kroz bočnu ili prednju stranu (bez toga prolazi kroz nulu i šaka preskoči)
  const luk={};for(const m of['uL','uR','wL','wR']){const k=m[1]=='L'?1:-1,D=[],K=kljucevi(m);K.forEach((x,i)=>{const y=K[(i+1)%K.length],a=V3.norm(x.r[m]),b=V3.norm(y.r[m]),c=V3.dot(a,b),raz=y.t-x.t+(i==K.length-1?dur:0);if(c>.26||raz<.02)return
      const kut=Math.acos(Math.max(-1,c)),kom=kut>1.9?3:2;let s=V3.add(a,b);if(V3.len(s)<.75){const st=[.80*k,0,.60],o=V3.norm(V3.sub(a,b)),sv=V3.sub(st,V3.mul(o,V3.dot(st,o)));s=V3.add(s,sv,.9)}s=V3.norm(s);const sl=(p,q,f)=>{const w=Math.acos(Math.max(-1,Math.min(1,V3.dot(p,q))));return w<1e-3?q:V3.norm(V3.add(V3.mul(p,Math.sin((1-f)*w)),q,Math.sin(f*w)))}
      for(let j=1;j<kom;j++){const f=j/kom,u=f*f*f*(f*(f*6-15)+10);D.push([(x.t+raz*f)%dur,raz/kom/2,u<.5?sl(a,s,u*2):sl(s,b,u*2-1)])}});if(D.length)luk[m]=D}
  const T={},dt=dur/UZ,mem={},razmakZa=K=>K.map((k,i)=>{const n=K.length,a=K[(i+n-1)%n].t-(i?0:dur),b=K[(i+1)%n].t+(i==n-1?dur:0);return Math.min(.30,(b-a)/2)/dt})
  const snim=new Set((o.snimke||[]).flatMap(z=>z.kanali))
  for(const m of MEKE){const K=kljucevi(m),n=K.length,razmak=razmakZa(K),L=POZA[m].length,A=T[m]=Array.from({length:UZ},()=>new Float64Array(L));if(snim.has(m))continue
    // oslonac: dok stopalo ili dlan stoji na podu, položaj je čvrst
    const cvrst=/^[shrfntk][LR]$/.test(m),st=K.map((k,i)=>cvrst&&K[(i+1)%n].r[m].every((x,j)=>Math.abs(x-k.r[m][j])<1e-6)),W=new Float64Array(UZ),ud=[]
    const dodaj=(t,w,f)=>{const x=((t/dt)%UZ+UZ)%UZ,i=Math.floor(x),a=x-i;ud.push([i,(1-a)*w,f],[(i+1)%UZ,a*w,f]);W[i]+=(1-a)*w;W[(i+1)%UZ]+=a*w}
    K.forEach((k,i)=>{dodaj(k.t,razmak[i],j=>k.r[m][j]);if(st[i]){const e=K[(i+1)%n].t+(i==n-1?dur:0);for(let t=k.t;t<=e;t+=dt)dodaj(t,25,j=>k.r[m][j])}})
    for(const[t,rz,v]of luk[m]||[])dodaj(t,Math.min(.30,rz)/dt,j=>v[j])
    const tau=(MEK[vrstaK(m)]||.05)*(o.mek||1),kl=tau+(luk[m]?m:'')+[...st].join('')+(K==SVE?'':K.map(k=>k.t.toFixed(3)).join()),rj=mem[kl]??=glatko(W,tau,dur)
    for(let j=0;j<L;j++){const b=new Float64Array(UZ);for(const[i,w,f]of ud)b[i]+=w*f(j);const y=rj(b);for(let q=0;q<UZ;q++)A[q][j]=y[q]}
    // glatka krivulja smije prebaciti pozu samo malo, inače kuk ili koljeno odu preko zadanog kuta
    if(!/^[uwfne]/.test(m)||/^nk/.test(m))for(let j=0;j<L;j++){const V=K.map(k=>k.r[m][j]),g0=Math.min(...V),g1=Math.max(...V),r=(g1-g0)*.07;if(g1-g0<1e-6){for(let q=0;q<UZ;q++)A[q][j]=g0;continue}let i=n-1;const C=new Float64Array(UZ);let rez=false
      for(let q=0;q<UZ;q++){const t=q*dt;i=n-1;for(let k=0;k<n;k++)if(K[k].t<=t+1e-9)i=k;const p=V[(i+n-1)%n],a=V[i],b=V[(i+1)%n],d=V[(i+2)%n];const blA=Math.abs(t-K[i].t)<.06||t<K[0].t,blB=Math.abs(((K[(i+1)%n].t-t)%dur+dur)%dur)<.06,lo=Math.min(a,b,blA?p:a,blB?d:b)-r,hi=Math.max(a,b,blA?p:a,blB?d:b)+r,x=Math.max(lo,Math.min(hi,A[q][j]));if(Math.abs(x-A[q][j])>1e-6)rez=true;C[q]=x}
      if(rez){const sg=Math.max(1,.022/dt),R=Math.ceil(sg*2.5);for(let q=0;q<UZ;q++){let x=0,w=0;for(let k=-R;k<=R;k++){const e=Math.exp(-k*k/(2*sg*sg));x+=C[(q+k+UZ)%UZ]*e;w+=e}A[q][j]=x/w}}}
    // stopalo se odvaja i spušta u kratkom trenutku oko dodira; ostatak puta noga ide iz kuka
    if(m[0]=='g'&&K.some(k=>k.r[m][0]>0)&&K.some(k=>k.r[m][0]<=0))for(let q=0;q<UZ;q++){const t=q*dt;let i=n-1;for(let k=0;k<n;k++)if(K[k].t<=t+1e-9)i=k;const j=(i+1)%n,a=K[i].r[m][0]>0,b=K[j].r[m][0]>0,seg=((K[j].t-K[i].t)%dur+dur)%dur||dur,x0=((t-K[i].t)%dur+dur)%dur,x=x0>dur-1e-6?0:x0,w=Math.min(.24,seg*.45);A[q][0]=a&&b?1:!a&&!b?0:Math.min(1,(a?seg-x:x)/w)}
    if(m[0]=='s'&&o.pod0!==false){const mn=Math.min(...K.map(k=>k.r[m][1]));for(let q=0;q<UZ;q++)A[q][1]=Math.max(mn,A[q][1])}}
  // kanali sa snimke stvarnog čovjeka
  for(const z of o.snimke||[]){const S=SNIMKE[z.ime];for(const m of z.kanali)if(S[m])for(let q=0;q<UZ;q++){const x=((q/UZ*(z.ciklusa||1)+(z.faza||0))%1+1)%1*S.n,i=Math.floor(x),f=x-i,g=k=>S[m][(i+k+S.n)%S.n];for(let j=0;j<T[m][q].length;j++){const a=g(-1)[j],b=g(0)[j],c=g(1)[j],d=g(2)[j];T[m][q][j]=(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))))*(z.jako?.[m]??1)+(z.pomak?.[m]?.[j]||0)}}}
  // zaglađivanje i kašnjenje
  for(const m of MEKE){const v=vrstaK(m),sg=(snim.has(m)?.016:.010)/dur*UZ,lg=(snim.has(m)?0:(KASNI[v]||0)*(o.kasni??1))/dur*UZ,R=Math.max(1,Math.ceil(sg*3)),w=[];let ws=0;for(let k=-R;k<=R;k++){const x=Math.exp(-k*k/(2*sg*sg));w.push(x);ws+=x}
    const A=T[m],L=A[0].length,B=Array.from({length:UZ},()=>new Float64Array(L));for(let q=0;q<UZ;q++)for(let k=-R;k<=R;k++){const p=q+k-lg,i=Math.floor(p),f=p-i,a=A[((i%UZ)+UZ)%UZ],b=A[(((i+1)%UZ)+UZ)%UZ];for(let j=0;j<L;j++)B[q][j]+=(a[j]*(1-f)+b[j]*f)*w[k+R]/ws}T[m]=B}
  // smjerovi ruku: gdje je zbroj smjerova kratak, kut bi se promijenio u trenu; raširi ga na desetinku sekunde
  for(const m of['uL','uR','wL','wR']){const A=T[m];let mn=9;for(const a of A)mn=Math.min(mn,Math.hypot(...a));if(mn>.62)continue
    for(let k=0;k<3;k++){const N_=A.map(a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]}),sg=Math.max(1,.030/dt),R=Math.ceil(sg*2.5);for(let q=0;q<UZ;q++){let x=0,y=0,z=0;for(let j=-R;j<=R;j++){const w=Math.exp(-j*j/(2*sg*sg)),a=N_[(q+j+UZ)%UZ];x+=a[0]*w;y+=a[1]*w;z+=a[2]*w}const l=Math.hypot(x,y,z)||1;A[q][0]=x/l;A[q][1]=y/l;A[q][2]=z/l}}}
  return t=>{const x=((t/dur)%1+1)%1*UZ,i=Math.floor(x),f=x-i,r={};for(const m in T){const A=T[m],a=A[(i+UZ-1)%UZ],b=A[i],c=A[(i+1)%UZ],d=A[(i+2)%UZ],o=[];for(let j=0;j<b.length;j++)o.push(b[j]+.5*f*(c[j]-a[j]+f*(2*a[j]-5*b[j]+4*c[j]-d[j]+f*(3*(b[j]-c[j])+d[j]-a[j]))));r[m]=o}return r}}
// kutovi noge [pregib, odmak, koljeno, gležanj, rotacija] koje noga ima dok stopalo stoji na podu; od njih kreće i u njih se vraća zamah
const NOGA={kuk:.113,l1:.4507,l2:.4590,pe:[.0041,.0898,-.1519]}
function kutNoge(P,s){const{add,sub,norm,dot,cross,mul,len}=V3,k=s=='L'?1:-1,E=v=>Q.euler(v[0]*D2,v[1]*D2,v[2]*D2),hv=(P.hv||[0])[0],B=hv?Q.mul(E(P.hr),Q.axis([0,1,0],hv*D2)):E(P.hr),iB=Q.inv(B),fr=P['r'+s]
  const fq=Q.mul(Q.axis([0,1,0],fr[1]*D2),Q.mul(Q.axis([1,0,0],fr[0]*D2),Q.axis([0,0,1],fr[2]*D2))),H=add(P.hp,Q.rot(B,[k*NOGA.kuk,0,0])),A=add(P['s'+s],Q.rot(fq,[NOGA.pe[0]*k,NOGA.pe[1],NOGA.pe[2]]))
  let d=sub(A,H),L=Math.min(len(d),(NOGA.l1+NOGA.l2)*.995);d=norm(d);const pk=norm(P['k'+s]),p=norm(sub(pk,mul(d,dot(pk,d)))),x=(NOGA.l1**2-NOGA.l2**2+L*L)/(2*L),y=Math.sqrt(Math.max(0,NOGA.l1**2-x*x)),K=add(mul(d,x),p,y),d1=norm(Q.rot(iB,K)),d2=norm(Q.rot(iB,sub(mul(d,L),K)))
  const kn=Math.acos(Math.max(-1,Math.min(1,dot(d1,d2)))),fl=Math.atan2(d1[2],-d1[1]),ab=Math.asin(Math.max(-1,Math.min(1,k*d1[0]))),p0=[0,Math.sin(fl),Math.cos(fl)],q0=norm(sub(p0,mul(d1,dot(p0,d1)))),pp=Q.rot(iB,p),pl=norm(sub(pp,mul(d1,dot(pp,d1)))),ro=-k*Math.atan2(dot(cross(q0,pl),d1),dot(q0,pl))
  const zf=add(mul(pl,Math.cos(kn)),d1,Math.sin(kn)),M=Q.mul(Q.frame(mul(d2,-1),zf),Q.inv(Q.frame([0,1,0],[0,0,1]))),R=Q.mul(Q.inv(Q.mul(B,M)),fq);let gl=2*Math.atan2(R[0],R[3]);if(gl>Math.PI)gl-=2*Math.PI;if(gl<-Math.PI)gl+=2*Math.PI
  return[fl,ab,kn,gl,ro].map(v=>v/D2)}
// živost: disanje, sitno njihanje i razlike od ponavljanja do ponavljanja
const _h=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return(s-Math.floor(s))*2-1}
const sum1=(t,k)=>{const i=Math.floor(t),f=t-i,u=f*f*f*(f*(f*6-15)+10);return _h(i+k*57)*(1-u)+_h(i+1+k*57)*u}
function zivo(q,t){const d=q.dur,j=q.zivost??1,tt=t+d*.016*j*sum1(t/d*.8,1),P=q.f(tt),dah=Math.sin(t*2*Math.PI/(q.dah||Math.max(1.6,d>1.5?d:2.4))+1)
  P.hp[0]+=.0045*j*sum1(t*.9,2);P.hp[1]+=.0030*j*sum1(t*1.1,3);P.hp[2]+=.0045*j*sum1(t*.8,4);P.hr[1]+=.9*j*sum1(t*.7,5);P.hr[2]+=.6*j*sum1(t*.75,6)
  P.sp[0]+=.8*j*sum1(t*.8,7)-.9*dah;P.sp[1]+=1.0*j*sum1(t*.6,8);P.nk[0]+=1.6*j*sum1(t*.7,9)+.5*dah;P.nk[1]+=2.4*j*sum1(t*.45,10);P.nk[2]+=1.0*j*sum1(t*.5,11)
  P.lL[0]+=.9*dah;P.lR[0]+=.9*dah
  for(const[s,k]of[['L',12],['R',16]]){const m=P['m'+s][0];for(let c=0;c<3;c++){P['u'+s][c]+=.018*j*m*sum1(t*.9,k+c);P['w'+s][c]+=.030*j*m*sum1(t*1.1,k+c+20)}P['c'+s][0]+=.05*j*sum1(t*.8,k+40)}
  return P}

function Kostur(T){const{bones:B,J,id}=T,n=B.length,R=Array(n),X=Array(n),mats=new Float32Array(n*12),{add,sub,norm,dot,cross,mix,mul,len}=V3
  const koza=T.parts[0],sd={}
  for(const s of'LR'){const S=J['uaA'+s],E=J['faA'+s],W=J['hand'+s],u=norm(sub(E,S)),f=norm(sub(W,E)),bd=norm(sub(f,mul(u,dot(f,u))))
    const f0=norm(sub(J['f31'+s],W)),c=cross(sub(J['f21'+s],W),sub(J['f51'+s],W));let pn=norm(c);const bn=sub(J['f33'+s],J['f31'+s]);if(dot(bn,pn)<0)pn=mul(pn,-1)
    pn=norm(sub(pn,mul(f0,dot(pn,f0))));let dep=0;const hi=id['hand'+s];for(let i=0;i<koza.P.length/3;i++)if(koza.BI[i*4]==hi&&koza.BW[i*4]>200){const v=dot(sub([koza.P[i*3],koza.P[i*3+1],koza.P[i*3+2]],W),pn);if(v>dep)dep=v}
    const H=J['thA'+s],K=J['shin'+s],A=J['foot'+s],ball=[J['toe'+s][0],T.potplat,J['toe'+s][2]]
    sd[s]={S,E,W,e0:mul(bd,-1),la:len(sub(E,S)),lb:len(sub(W,E)),f0,pn,dep,hq:Q.inv(Q.frame(f0,pn)),H,K,A,ball,l1:len(sub(K,H)),l2:len(sub(A,K)),potp:[ball,[ball[0],T.potplat,ball[2]+.075],[A[0],T.potplat,A[2]-.05]].map(z=>sub(z,A)),uq:Q.inv(Q.frame(u,mul(bd,-1))),fq:Q.inv(Q.frame(f,mul(bd,-1))),
      tq:Q.inv(Q.frame(sub(K,H),[0,0,1])),sq:Q.inv(Q.frame(sub(A,K),[0,0,1])),u,f}}
  const set=(b,q,x)=>{const i=id[b];R[i]=q;X[i]=x},child=(b,q)=>{const i=id[b],p=B[i].p;X[i]=add(X[p],Q.rot(R[p],sub(B[i].h,B[p].h)));R[i]=q}
  const loc=(b,lq)=>child(b,Q.mul(R[B[id[b]].p],lq)),E=v=>Q.euler(v[0]*D2,v[1]*D2,v[2]*D2)
  const ik=(S,T,a,b,pole)=>{let d=sub(T,S),L=len(d);const mx=(a+b)*.9992,over=Math.max(0,L-mx),mk=.035*(a+b),da=mx-mk;if(L>da)L=da+mk*(1-Math.exp(-(L-da)/mk));L=Math.max(Math.abs(a-b)+.01,L);d=norm(d);let p=norm(sub(pole,mul(d,dot(pole,d))));const x=(a*a-b*b+L*L)/(2*L),y=Math.sqrt(Math.max(0,a*a-x*x));return{m:add(add(S,d,x),p,y),e:add(S,d,L),p,over}}
  const twist=(q,ax)=>{const p=dot([q[0],q[1],q[2]],ax),l=Math.hypot(p,q[3])||1;return[ax[0]*p/l,ax[1]*p/l,ax[2]*p/l,q[3]/l]}
  function rijesi(P,o={}){const info={over:0}
    const gy=Q.axis([0,1,0],(o.yaw||0)*D2),gp=o.pos||[0,0,0]
    set('pelvis',P.hv[0]?Q.mul(E(P.hr),Q.axis([0,1,0],P.hv[0]*D2)):E(P.hr),P.hp)
    const s3=E(P.sp.map(x=>x/3));loc('spA',s3);loc('spB',s3);loc('chest',s3)
    loc('neck',E(P.nk.map(x=>x*.5)));loc('head',E(P.nk.map(x=>x*.5)))
    const ch=id.chest
    for(const s of'LR'){const c=sd[s],k=s=='L'?1:-1,cs=o.saka&&o.saka[s]=='tijelo'
      let hp=P['h'+s],hf=norm(P['f'+s]),hn=P['n'+s],el=P['e'+s]
      if(cs){hp=add(X[ch],Q.rot(R[ch],sub(hp,J.chest)));hf=Q.rot(R[ch],hf);hn=Q.rot(R[ch],hn);el=Q.rot(R[ch],el)}
      if(o.pod&&o.pod[s])hp=add(hp,norm(hn),-c.dep)
      const mf=Math.max(0,Math.min(1,P['m'+s][0])),bm=P['b'+s][0],uS=v=>bm>0?norm(mix(Q.rot(R[ch],norm(v)),norm(v),Math.min(1,bm))):Q.rot(R[ch],norm(v)),uF=uS(P['u'+s]),wF=uS(P['w'+s]),uC=bm>0?Q.rot(Q.inv(R[ch]),uF):norm(P['u'+s])
      // ključna kost prati ruku
      const i=id['clav'+s],S1=add(X[ch],Q.rot(R[ch],sub(c.S,J.chest))),dl=norm(mix(Q.rot(Q.inv(R[ch]),norm(sub(hp,S1))),uC,mf)),el0=Math.acos(Math.max(-1,Math.min(1,-dl[1])))/D2,e1_=Math.max(0,Math.min(1,(el0-70)/105)),up=34*e1_*e1_*(3-2*e1_),fw=(dl[2]*13+dl[0]*k*-6)*(1-.7*e1_)
      loc('clav'+s,Q.mul(Q.axis([0,1,0],-k*(fw+P['l'+s][1])*D2),Q.axis([0,0,1],k*(up+P['l'+s][0])*D2)))
      child('uaA'+s,Q.id());const S=X[id['uaA'+s]]=add(X[id['uaA'+s]],Q.rot(R[ch],[-k*.026*e1_,.010*e1_,0]));if(mf>0){const m1=add(S,uF,c.la),e1=add(m1,wF,c.lb),d1=norm(sub(e1,S)),q1=sub(sub(m1,S),mul(d1,dot(sub(m1,S),d1))),sv=len(q1),pl=norm(add(mul(norm(q1),Math.min(1,sv*14)),norm(el),Math.max(0,1-sv*14)+.02));hp=mix(hp,e1,mf);el=norm(mix(norm(el),pl,mf))
        const sk=norm(add(wF,uF,.10)),hn0=norm(sub(hn,mul(sk,dot(hn,sk))));hf=norm(mix(hf,sk,mf));hn=norm(sub(hn,mul(hf,dot(hn,hf))))}
      const r=ik(S,hp,c.la,c.lb,el);info.over=Math.max(info.over,r.over)
      const qu=Q.mul(Q.frame(sub(r.m,S),r.p),c.uq),sw=Q.mul(Q.fromTo(Q.rot(R[i],c.u),sub(r.m,S)),R[i]);R[id['uaA'+s]]=Q.slerp(sw,qu,.45);R[id['lop'+s]]=Q.slerp(R[i],R[id['uaA'+s]],.5);X[id['lop'+s]]=S;child('uaB'+s,qu);X[id['uaB'+s]]=add(S,Q.rot(qu,sub(J['uaB'+s],c.S)))
      const qf=Q.mul(Q.frame(sub(r.e,r.m),r.p),c.fq);R[id['faA'+s]]=qf;X[id['faA'+s]]=r.m
      let qh=Q.mul(Q.frame(hf,hn),c.hq);if(o.tlo!==false&&r.e[1]<.3&&r.e[1]>-.02){const cz=Math.max(0,Math.min(1,P['c'+s][0])),vr=Q.rot(qh,add(mul(c.f0,.185-.095*cz),c.pn,.012+.055*Math.min(1,cz/.28))),dl=(cz>0?.006:.020)-(r.e[1]+vr[1]);if(dl>0){const l=len(vr),x=norm(cross(vr,[0,1,0]));qh=Q.mul(Q.axis(x,Math.min(1.2,Math.asin(Math.min(1,Math.max(-1,(vr[1]+dl)/l)))-Math.asin(Math.max(-1,vr[1]/l)))),qh)}}
      const tw=twist(Q.mul(Q.inv(qf),qh),c.f);const tt=tw[3]<0?tw.map(x=>-x):tw
      R[id['faA'+s]]=Q.mul(qf,Q.slerp(Q.id(),tt,.22));child('faB'+s,Q.mul(qf,Q.slerp(Q.id(),tt,.68)));X[id['faB'+s]]=add(r.m,Q.rot(qf,sub(J['faB'+s],c.E)))
      R[id['hand'+s]]=qh;X[id['hand'+s]]=r.e
      const cu=P['c'+s][0],ax=norm(cross(c.f0,c.pn))
      for(let f=1;f<6;f++)for(let q=1;q<4;q++){if(f==1){const tx=norm(cross(norm(sub(J['f13'+s],J['f11'+s])),add(c.pn,norm(sub(J['f51'+s],J['f21'+s])),.8)));loc(`f1${q}${s}`,Q.axis(tx,cu*[.5,.55,.7][q-1]))}
        else loc(`f${f}${q}${s}`,Q.axis(ax,(cu<0?cu*[.35,.1,0][q-1]:cu*[1.15,1.45,.95][q-1])+(cu>0&&cu<.6?(f-2)*.06*cu:0)))}
      // noga
      loc('thA'+s,Q.id());const Hh=X[id['thA'+s]],fr=P['r'+s],yq=Q.axis([0,1,0],fr[1]*D2),fq0=Q.mul(yq,Q.mul(Q.axis([1,0,0],fr[0]*D2),Q.axis([0,0,1],fr[2]*D2)));let fq=fq0,an=add(P['s'+s],Q.rot(fq,sub(c.A,c.ball))),kp=P['k'+s]
      const g0_=Math.max(0,Math.min(1,P['g'+s][0])),gm=g0_*g0_*(3-2*g0_);if(gm>0){const[fl,ab,kn,gl,ro]=P['a'+s].map(x=>x*D2),d1=[k*Math.sin(ab),-Math.cos(ab)*Math.cos(fl),Math.cos(ab)*Math.sin(fl)],p0=[0,Math.sin(fl),Math.cos(fl)],pl=Q.rot(Q.axis(d1,-k*ro),norm(sub(p0,mul(d1,dot(p0,d1))))),d2=sub(mul(d1,Math.cos(kn)),mul(pl,Math.sin(kn))),zf=add(mul(pl,Math.cos(kn)),d1,Math.sin(kn)),B0=R[0]
        const a1=add(add(Hh,Q.rot(B0,d1),c.l1),Q.rot(B0,d2),c.l2),q1=Q.mul(B0,Q.mul(Q.mul(Q.frame(mul(d2,-1),zf),Q.inv(Q.frame([0,1,0],[0,0,1]))),Q.axis([1,0,0],gl)));const raz=Math.hypot(a1[0]-an[0],a1[2]-an[2]);an=mix(an,a1,gm);an[1]+=.36*gm*(1-gm)*Math.min(1,raz/.6);fq=Q.slerp(fq0,q1,gm);kp=mix(kp,Q.rot(B0,pl),gm)}
      if(o.tlo!==false&&gm>.02){const pr=Q.slerp(fq,yq,Math.max(0,Math.min(1,P['t'+s][0]))),pl=Q.rot(fq,c.potp[0]);let d=0;for(const z of[pl,add(pl,Q.rot(pr,[0,0,.095])),Q.rot(fq,c.potp[2])])d=Math.max(d,-(an[1]+z[1]));if(d>0){const u=Math.min(1,gm*2);an=[an[0],an[1]+d*u*u*(3-2*u),an[2]]}}
      const g=ik(Hh,an,c.l1,c.l2,kp);info.over=Math.max(info.over,g.over)
      const qt=Q.mul(Q.frame(sub(g.m,Hh),g.p),c.tq),pq=R[0],sw2=Q.mul(Q.fromTo(Q.rot(pq,sub(c.K,c.H)),sub(g.m,Hh)),pq)
      R[id['thA'+s]]=Q.slerp(sw2,qt,.5);R[id['thB'+s]]=qt;X[id['thB'+s]]=add(Hh,Q.rot(qt,sub(J['thB'+s],c.H)))
      R[id['shin'+s]]=Q.mul(Q.frame(sub(g.e,g.m),g.p),c.sq);X[id['shin'+s]]=g.m;R[id['foot'+s]]=fq;X[id['foot'+s]]=g.e
      child('toe'+s,Q.slerp(fq,yq,P['t'+s][0]))}
    for(let i=0;i<n;i++){const q=Q.mul(gy,R[i]),x=add(Q.rot(gy,X[i]),gp),h=B[i].h,a=Q.rot(q,[1,0,0]),b=Q.rot(q,[0,1,0]),c=Q.rot(q,[0,0,1]);X[i]=x;R[i]=q
      const t=[x[0]-(a[0]*h[0]+b[0]*h[1]+c[0]*h[2]),x[1]-(a[1]*h[0]+b[1]*h[1]+c[1]*h[2]),x[2]-(a[2]*h[0]+b[2]*h[1]+c[2]*h[2])]
      for(let r=0;r<3;r++){mats[i*12+r*4]=a[r];mats[i*12+r*4+1]=b[r];mats[i*12+r*4+2]=c[r];mats[i*12+r*4+3]=t[r]}}
    info.X=X;info.R=R;return info}
  return{rijesi,mats,n,sd,id}}
