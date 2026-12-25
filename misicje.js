// Živa muskulatura: svaki se mišić u pokretu skraćuje i zadeblja ili se izduži i splasne, a lopatice klize po rebrima.
// Iznosi su procjena prema anatomiji (opseg nadlaktice u savijanju raste 3 do 4 cm), a kutovi dolaze iz stvarnog položaja zglobova.
'use strict'
const Misicje=(()=>{
const NG=GRUPE.length,{add,sub,norm,dot,cross,mul,len}=V3
// težine: za svaku točku dvije najjače skupine, s nagibom (za normalu); računa se jednom, u mirnom položaju
function tezine(T,p){if(p.ZI)return p;const nv=p.P.length/3,koza=p.name=='koza'||!p.name,hl=p.name=='hlace';p.ZI=new Uint8Array(nv*2);p.Z1=new Float32Array(nv*4);p.Z2=new Float32Array(nv*4);p.ZL=new Float32Array(nv);if(!koza&&!hl)return p
  // točke na šavovima teksture spojene su natrag
  const mp=new Map,sp=new Int32Array(nv);let n=0;const rep=[];for(let i=0;i<nv;i++){const k=Math.round(p.P[i*3]*5e4)+'_'+Math.round(p.P[i*3+1]*5e4)+'_'+Math.round(p.P[i*3+2]*5e4);let j=mp.get(k);if(j===undefined){mp.set(k,j=n++);rep.push(i)}sp[i]=j}
  const M=misici(T.J).map(([g,a,b,r,h,d])=>({g:GI[g],a,d:sub(b,a),r:r*1.38,n:norm(d)})).filter(m=>!hl||/Stražn|Kvad/.test(GRUPE[m.g])),W=new Float32Array(n*NG),ruka=T.bones.map(b=>/^(ua|fa|hand|f\d)/.test(b.n)),F=p.F
  for(let j=0;j<n;j++){const i=rep[j],s=p.P[i*3]<0?-1:1,q=[p.P[i*3]*s,p.P[i*3+1],p.P[i*3+2]],nn=[p.N[i*3]*s,p.N[i*3+1],p.N[i*3+2]];let wr=0;for(let k=0;k<4;k++)if(ruka[p.BI[i*4+k]])wr+=p.BW[i*4+k]/255
    for(const m of M){const fc=dot(nn,m.n);if(fc<-.15)continue;const arm=/Biceps|Triceps|Podl/.test(GRUPE[m.g]);if(arm&&wr<.3)continue;if(!arm&&m.g!=GI.Ramena&&wr>.6)continue
      const dn=dot(m.d,m.n),dd=add(m.d,m.n,-dn);let u=sub(q,m.a);u=add(u,m.n,-dot(u,m.n));const l2=dot(dd,dd)||1e-9,t=Math.max(0,Math.min(1,dot(u,dd)/l2));if(Math.abs(dot(sub(q,add(m.a,m.d,t)),m.n))>.17)continue
      const x=len(add(u,dd,-t))/m.r;if(x>=1)continue;const tr=1-.55*Math.pow(Math.abs(2*t-1),2),v=(1-x*x)**2*tr*sst(-.15,.6,fc);if(v>W[j*NG+m.g])W[j*NG+m.g]=v}
    if(koza&&q[1]>.95&&q[1]<1.62&&q[0]<.2&&wr<.6)for(const k of PLOHE){const fc=dot(nn,k.n);if(fc<0)continue;let v;if(k.g=='Trbuh'){const[a,,c]=k.q,X=(q[0]-(a[0]+c[0])/2)/((c[0]-a[0])/2+.006),Y=(q[1]-(a[1]+c[1])/2)/((c[1]-a[1])/2+.004);if(Math.abs(X)>=1||Math.abs(Y)>=1)continue;v=(1-X**4)*(1-Y**4)*sst(0,.5,fc)}else{const d=unutra(k.q,q[0],q[1]);if(d<=0)continue;v=sst(0,k.r*1.15,d)*sst(0,.55,fc)}const g=GI[k.g];v*=1-wr;if(v>W[j*NG+g])W[j*NG+g]=v}}
  // zagladi po susjedima, da rubovi mišića ne prave bore
  {const c=new Uint16Array(n);for(const a of F)c[sp[a]]+=2;const G=[...new Set([...M.map(m=>m.g),...(koza?PLOHE.map(k=>GI[k.g]):[])])];for(const g of G)for(let r=0;r<6;r++){const A=new Float32Array(n);for(let f=0;f<F.length;f+=4)for(let k=0;k<4;k++)A[sp[F[f+k]]]+=W[sp[F[f+(k+1)%4]]*NG+g]+W[sp[F[f+(k+3)%4]]*NG+g];for(let j=0;j<n;j++)if(c[j])W[j*NG+g]=W[j*NG+g]*.4+.6*A[j]/c[j]}}
  // nagib težine po plohi
  const pr=new Uint8Array(n*2),D=[new Float32Array(n*3),new Float32Array(n*3)],A=new Float32Array(n);for(let j=0;j<n;j++){let a=0,b=0,x=-1,y=-1;for(let g=0;g<NG;g++){const v=W[j*NG+g];if(v>x){y=x;b=a;x=v;a=g}else if(v>y){y=v;b=g}}pr[j*2]=a;pr[j*2+1]=b}
  const P=i=>{i=rep[i];return[p.P[i*3],p.P[i*3+1],p.P[i*3+2]]};for(let f=0;f<F.length;f+=4){const q=[0,1,2,3].map(k=>sp[F[f+k]]);for(const[a,b,c]of[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){if(a==b||b==c||a==c)continue;const A0=P(a),B0=P(b),C0=P(c),N=cross(sub(B0,A0),sub(C0,A0)),l=len(N);if(l<1e-10)continue;const nn=mul(N,1/l),ga=mul(cross(nn,sub(C0,B0)),1),gb=mul(cross(nn,sub(A0,C0)),1),gc=mul(cross(nn,sub(B0,A0)),1)
      for(const v of[a,b,c]){A[v]+=l;for(let e=0;e<2;e++){const g=pr[v*2+e],wa=W[a*NG+g],wb=W[b*NG+g],wc=W[c*NG+g];for(let x=0;x<3;x++)D[e][v*3+x]+=ga[x]*wa+gb[x]*wb+gc[x]*wc}}}}
  for(let i=0;i<nv;i++){const j=sp[i],s=p.P[i*3]<0?NG:0;for(let e=0;e<2;e++){const g=pr[j*2+e],Z=e?p.Z2:p.Z1;p.ZI[i*2+e]=g+s;for(let x=0;x<3;x++)Z[i*4+x]=A[j]?D[e][j*3+x]/A[j]:0;Z[i*4+3]=W[j*NG+g]}
    if(koza){const x=Math.abs(p.P[i*3]),y=p.P[i*3+1],z=p.P[i*3+2];let wr=0;for(let k=0;k<4;k++)if(ruka[p.BI[i*4+k]])wr+=p.BW[i*4+k]/255;p.ZL[i]=sst(.012,.062,x)*(1-sst(.150,.205,x))*sst(1.165,1.335,y)*(1-sst(1.425,1.515,y))*sst(.05,-.55,p.N[i*3+2])*sst(.01,-.035,z)*(1-wr)}}
  return p}

// amplituda (m) kad je pomak = 1
const st=(a,b,x)=>a<b?sst(a,b,x):1-sst(b,a,x),kut=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(norm(a),norm(b)))))/D2
const Z=new Float32Array(NG*2*4),S=new Float32Array(24);let jacina=1
// inf = K.rijesi(…), P = poza, mi = mišići vježbe (0-5)
function stanje(K,T,inf,P,mi={}){const I=K.id,{X,R}=inf,A=g=>Math.min(1,(mi[g]||0)/5),iP=Q.inv(R[I.pelvis]),iC=Q.inv(R[I.chest])
  const tr=Q.mul(iP,R[I.chest]),z0=tr[3]<0?-1:1,fx=2*Math.atan2(tr[0]*z0,tr[3]*z0)/D2,ty=2*Math.atan2(tr[1]*z0,tr[3]*z0)/D2,tz=2*Math.atan2(tr[2]*z0,tr[3]*z0)/D2
  for(const s of'LR'){const k=s=='L'?1:-1,o=k>0?0:NG,x=n=>X[I[n+s]],Sh=x('uaA'),E=x('faA'),W=x('hand'),fe=kut(sub(E,Sh),sub(W,E)),d=Q.rot(iC,norm(sub(E,Sh))),el=Math.acos(Math.max(-1,Math.min(1,-d[1])))/D2,van=k*d[0],np=d[2]
    const H=x('thA'),Ko=x('shin'),An=x('foot'),th=Q.rot(iP,norm(sub(Ko,H))),hf=Math.acos(Math.max(-1,Math.min(1,-th[1])))/D2*th[2]/Math.max(1e-6,Math.hypot(th[0],th[2])),kf=kut(sub(Ko,H),sub(An,Ko)),ft=Q.mul(Q.inv(R[I['shin'+s]]),R[I['foot'+s]]),pf=2*Math.atan2(ft[0]*Math.sign(ft[3]||1),Math.abs(ft[3]))/D2,cu=Math.max(0,P['c'+s][0])
    // [zadebljanje u metrima, skraćenost 0-1]
    const F={}
    {const c=st(12,125,fe);F.Biceps=[.0170*c*(.65+.35*A('Biceps'))-.0008*(1-c),c]}
    {const e=1-st(8,75,fe),r=A('Triceps');F.Triceps=[.0105*e*r-.0045*st(55,140,fe),e*r]}
    {const c=st(25,115,el),r=A('Ramena');F.Ramena=[.0095*c*(.5+.5*r)+.0025*r*(1-c),c]}
    {const h=np-.7*(van-.22)-.06,c=st(.10,.95,h),r=st(-.05,-.8,h),v=st(105,170,el);F.Prsa=[(.0140*c*(.45+.55*A('Prsa')))*(1-.8*v)-.0070*r-.0060*v,c*(1-v)]}
    {const v=st(65,165,el),b=st(.05,-.75,np),r=A('Široki leđni');F['Široki leđni']=[.0125*(1-v)*r*(.45+.55*b)-.0030*v+.0020*v*r,(1-v)*(.4+.6*b)]}
    {const b=st(.0,-.7,np),v=st(85,165,el),n=st(.55,1,np)*(1-v),r=A('Gornja leđa');F['Gornja leđa']=[.0115*b*(.5+.5*r)+.0055*v-.0035*n+.0015*r,Math.max(b,.6*v)]}
    {const p=st(8,50,fx),u=st(-2,-22,fx),r=A('Donja leđa');F['Donja leđa']=[.0095*r*(1-.65*p)+.0060*u-.0030*p,Math.max(u,r*.6*(1-p))]}
    {const p=st(4,42,fx),u=st(0,-25,fx),r=A('Trbuh');F.Trbuh=[.0085*p*(.5+.5*r)+.0035*r*(1-u)-.0030*u,p]}
    {const c=Math.max(st(5,28,k*-tz),st(8,35,k*-ty)*.8),r=A('Kosi trbušni');F['Kosi trbušni']=[.0080*c*(.5+.5*r)+.0020*r,c]}
    {const c=1-st(-4,48,hf),p=st(35,110,hf),r=A('Stražnjica');F.Stražnjica=[.0170*c*r+.034*st(45,115,hf)*st(.13,.30,H[1])-.0090*p*(1-st(.13,.30,H[1])),c*r]} // savijen kuk: stražnjica ostaje obla, inače se od savijanja stanji u šiljak; u sjedu na podu je spljoštena kao i prije
    {const c=1-st(10,70,kf),r=A('Kvadriceps');F.Kvadriceps=[.0105*c*r+.0045*r*(1-c)-.0025*st(70,135,kf),Math.max(c*r,.5*r)]}
    {const c=st(20,105,kf),n=st(40,95,hf)*(1-st(10,60,kf)),r=A('Stražnja loža');F['Stražnja loža']=[.0125*c*(.45+.55*r)-.0050*n+.0015*r,Math.max(c,.4*n*r)]}
    {const c=st(6,40,pf),r=A('Listovi');F.Listovi=[.0125*c*(.6+.4*r)+.0025*r-.0020*st(-5,-28,pf),c]}
    {const c=st(.35,.9,cu),r=A('Podlaktice');F.Podlaktice=[.0055*c+.0035*r,Math.max(c,r*.6)]}
    for(let g=0;g<NG;g++){const f=F[GRUPE[g]],a=A(GRUPE[g]),i=(g+o)*4;Z[i]=f[0]*jacina;Z[i+2]=st(35,105,hf);Z[i+1]=Math.min(1,a*(.45+.55*f[1])+.22*f[1])}
    // lopatica: na svaka tri stupnja podizanja ruke okrene se za jedan, a naprijed-natrag klizi oko rebara
    const up=60*st(28,175,el),pr=Math.max(-1,Math.min(1,np*1.05-.35*Math.max(0,van-.4)-.05))*(1-.6*st(110,170,el)),hv=P['l'+s],c=[k*.104,1.385,-.075],q=Q.mul(Q.axis([0,1,0],-k*pr*13*D2),Q.axis([0,0,1],k*up*.48*D2)),t=[k*(.030*pr+.010*up/60),.010*up/60+.0007*(hv?.[0]||0),pr>0?.010*pr:-.004*pr],u=sub(add(c,t),Q.rot(q,c)),e=[[1,0,0],[0,1,0],[0,0,1]].map(v=>Q.rot(q,v)),j=k>0?0:12
    for(let r=0;r<3;r++){for(let v=0;v<3;v++)S[j+r*4+v]=e[v][r]-(v==r?1:0);S[j+r*4+3]=u[r]}for(let v=0;v<12;v++)S[j+v]*=jacina}
  return{Z,S}}
return{tezine,stanje,postavi:x=>{jacina=x},N:NG*2}})()
