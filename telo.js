// Tijelo: učitava model.bin, zaglađuje kavez, oblikuje mišiće i računa kostur.
'use strict'
const V3={add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
const Q={id:()=>[0,0,0,1],
  mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
  axis:(v,a)=>{const s=Math.sin(a/2);v=V3.norm(v);return[v[0]*s,v[1]*s,v[2]*s,Math.cos(a/2)]},inv:a=>[-a[0],-a[1],-a[2],a[3]],
  rot:(q,v)=>{const u=[q[0],q[1],q[2]],t=V3.mul(V3.cross(u,v),2);return V3.add(V3.add(v,t,q[3]),V3.cross(u,t))},
  euler:(x,y,z)=>Q.mul(Q.mul(Q.axis([0,1,0],y),Q.axis([1,0,0],x)),Q.axis([0,0,1],z)),
  slerp:(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=1;if(d<0){d=-d;s=-1}let k0=1-t,k1=t;if(d<.9995){const h=Math.acos(d),n=Math.sin(h);k0=Math.sin((1-t)*h)/n;k1=Math.sin(t*h)/n}
    const r=[0,1,2,3].map(i=>a[i]*k0+b[i]*k1*s),l=Math.hypot(...r);return r.map(x=>x/l)},
  // stupci x,y,z (ortonormirani) -> kvaternion
  basis:(x,y,z)=>{const m00=x[0],m10=x[1],m20=x[2],m01=y[0],m11=y[1],m21=y[2],m02=z[0],m12=z[1],m22=z[2],t=m00+m11+m22;let q
    if(t>0){const s=.5/Math.sqrt(t+1);q=[(m21-m12)*s,(m02-m20)*s,(m10-m01)*s,.25/s]}
    else if(m00>m11&&m00>m22){const s=2*Math.sqrt(1+m00-m11-m22);q=[.25*s,(m01+m10)/s,(m02+m20)/s,(m21-m12)/s]}
    else if(m11>m22){const s=2*Math.sqrt(1+m11-m00-m22);q=[(m01+m10)/s,.25*s,(m12+m21)/s,(m02-m20)/s]}
    else{const s=2*Math.sqrt(1+m22-m00-m11);q=[(m02+m20)/s,(m12+m21)/s,.25*s,(m10-m01)/s]}return q},
  frame:(d,n)=>{const y=V3.norm(d),x=V3.norm(V3.cross(y,n)),z=V3.cross(x,y);return Q.basis(x,y,z)}, // y duž kosti, z ~ n
  fromTo:(a,b)=>{a=V3.norm(a);b=V3.norm(b);const c=V3.cross(a,b),d=V3.dot(a,b);if(d<-.9999)return Q.axis(V3.cross(a,[0,0,1]),Math.PI);const q=[c[0],c[1],c[2],1+d],l=Math.hypot(...q);return q.map(x=>x/l)}}
const sst=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}

// skupine mišića za kartu
const GRUPE=['Prsa','Ramena','Triceps','Biceps','Podlaktice','Gornja leđa','Široki leđni','Donja leđa','Trbuh','Kosi trbušni','Stražnjica','Kvadriceps','Stražnja loža','Listovi']
const GI=Object.fromEntries(GRUPE.map((n,i)=>[n,i]))

function ucitaj(buf){
  const n=new DataView(buf).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n
  for(const p of H.parts){const q=new Int16Array(buf,o+p.p,p.nv*3);p.P=Float32Array.from(q,x=>x/16000);p.BI=new Uint8Array(buf,o+p.bi,p.nv*4);p.BW=new Uint8Array(buf,o+p.bw,p.nv*4);p.F=Array.from(new Uint16Array(buf,o+p.f,p.nf*4));p.FU=p.u<0?null:Float32Array.from(new Uint16Array(buf,o+p.u,p.nf*8),x=>x/65535)}
  return H}

// jedan korak Catmull-Clark s težinama
function podijeli(m){const{P,BI,BW,F,FU}=m,nv=P.length/3,nf=F.length/4,E=new Map,ek=(a,b)=>a<b?a*65536*4+b:b*65536*4+a
  const FP=new Float32Array(nf*3);for(let f=0;f<nf;f++)for(let c=0;c<3;c++)FP[f*3+c]=(P[F[f*4]*3+c]+P[F[f*4+1]*3+c]+P[F[f*4+2]*3+c]+P[F[f*4+3]*3+c])/4
  const el=[];for(let f=0;f<nf;f++)for(let k=0;k<4;k++){const a=F[f*4+k],b=F[f*4+(k+1)%4];if(a==b)continue;const key=ek(a,b);let e=E.get(key);if(!e){e={i:el.length,a,b,f:[]};E.set(key,e);el.push(e)}e.f.push(f)}
  const ne=el.length,N=nv+nf+ne,R=new Float32Array(N*3),val=new Uint16Array(nv),fs=new Float32Array(nv*3),es=new Float32Array(nv*3),fn=new Uint16Array(nv),bs=new Float32Array(nv*3),bn=new Uint8Array(nv)
  for(let f=0;f<nf;f++)for(let k=0;k<4;k++){const a=F[f*4+k];fn[a]++;for(let c=0;c<3;c++)fs[a*3+c]+=FP[f*3+c]}
  for(const e of el){val[e.a]++;val[e.b]++;const bd=e.f.length<2;if(bd){bn[e.a]++;bn[e.b]++}
    for(let c=0;c<3;c++){const m=(P[e.a*3+c]+P[e.b*3+c])/2;es[e.a*3+c]+=m;es[e.b*3+c]+=m;if(bd){bs[e.a*3+c]+=P[e.b*3+c];bs[e.b*3+c]+=P[e.a*3+c]}
      R[(nv+nf+e.i)*3+c]=bd?m:(m*2+FP[e.f[0]*3+c]+FP[e.f[1]*3+c])/4}}
  for(let v=0;v<nv;v++)for(let c=0;c<3;c++){const p=P[v*3+c];R[v*3+c]=bn[v]?(p*6+bs[v*3+c])/(6+bn[v]):(fs[v*3+c]/fn[v]+2*es[v*3+c]/val[v]+(val[v]-3)*p)/val[v]}
  R.set(FP,nv*3)
  const bi=new Uint8Array(N*4),bw=new Uint8Array(N*4);bi.set(BI);bw.set(BW)
  const avg=(d,vs)=>{const t={};for(const v of vs)for(let k=0;k<4;k++){const w=BW[v*4+k];if(w)t[BI[v*4+k]]=(t[BI[v*4+k]]||0)+w}
    const l=Object.entries(t).sort((a,b)=>b[1]-a[1]).slice(0,4);let s=0;for(const x of l)s+=x[1];l.forEach((x,k)=>{bi[d*4+k]=+x[0];bw[d*4+k]=Math.round(x[1]/s*255)})}
  {const nb=Array.from({length:nv},()=>[]);for(const e of el){nb[e.a].push(e.b);nb[e.b].push(e.a)}for(let v=0;v<nv;v++){const l=[];for(const x of nb[v])l.push(x,v,v,v);avg(v,l)}}
  for(let f=0;f<nf;f++)avg(nv+f,F.slice(f*4,f*4+4));for(const e of el)avg(nv+nf+e.i,[e.a,e.b])
  const G=[];for(let f=0;f<nf;f++)for(let k=0;k<4;k++){const a=F[f*4+k],b=F[f*4+(k+1)%4],z=F[f*4+(k+3)%4];if(a==b)continue;const e1=nv+nf+E.get(ek(a,b)).i,e0=a==z?e1:nv+nf+E.get(ek(z,a)).i;G.push(a,e1,nv+f,e0)}
  let U=null;if(FU){U=[];for(let f=0;f<nf;f++){const u=k=>[FU[f*8+k*2],FU[f*8+k*2+1]],md=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],c=md(md(u(0),u(1)),md(u(2),u(3)));for(let k=0;k<4;k++){if(F[f*4+k]==F[f*4+(k+1)%4])continue;const a=u(k),e=md(a,u((k+1)%4)),g=md(a,u((k+3)%4));U.push(a[0],a[1],e[0],e[1],c[0],c[1],g[0],g[1])}}}
  return{P:R,BI:bi,BW:bw,F:G,FU:U}}
// razdvoji točke na šavovima teksture
function razdvoji(p){const nf=p.F.length,mp=new Map,ix=[],uv=[],F=new Array(nf);for(let i=0;i<nf;i++){const v=p.F[i],a=p.FU?p.FU[i*2]:0,b=p.FU?p.FU[i*2+1]:0,k=v+'_'+Math.round(a*4096)+'_'+Math.round(b*4096);let n=mp.get(k);if(n===undefined){n=ix.length;mp.set(k,n);ix.push(v);uv.push(a,b)}F[i]=n}
  const g=(A,c)=>{if(!A)return A;const R=new A.constructor(ix.length*c);ix.forEach((v,i)=>{for(let k=0;k<c;k++)R[i*c+k]=A[v*c+k]});return R}
  return{...p,F,Fp:null,UV:new Float32Array(uv),P:g(p.P,3),N:g(p.N,3),BI:g(p.BI,4),BW:g(p.BW,4),O:g(p.O,1),S:g(p.S,1),G:g(p.G,1),Gw:g(p.Gw,1)}}

// izbaci nekorištene točke
function sazmi(m){const mp=new Int32Array(m.P.length/3).fill(-1);let n=0;for(const a of m.F)if(mp[a]<0)mp[a]=n++;const P=new Float32Array(n*3),BI=new Uint8Array(n*4),BW=new Uint8Array(n*4);mp.forEach((b,a)=>{if(b<0)return;for(let c=0;c<3;c++)P[b*3+c]=m.P[a*3+c];for(let c=0;c<4;c++){BI[b*4+c]=m.BI[a*4+c];BW[b*4+c]=m.BW[a*4+c]}});return{P,BI,BW,F:m.F.map(a=>mp[a])}}
function normale(P,F){const N=new Float32Array(P.length);for(let f=0;f<F.length;f+=4){const a=F[f]*3,b=F[f+1]*3,c=F[f+2]*3,d=F[f+3]*3
    const ux=P[c]-P[a],uy=P[c+1]-P[a+1],uz=P[c+2]-P[a+2],vx=P[d]-P[b],vy=P[d+1]-P[b+1],vz=P[d+2]-P[b+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
    for(const i of[a,b,c,d]){N[i]+=x;N[i+1]+=y;N[i+2]+=z}}
  for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}

// mišići: skupina, od, do, polumjer, visina, smjer van (lijeva strana, zrcali se)
function misici(J){const L=n=>J[n],S=L('uaAL'),E=L('faAL'),W=L('handL'),{add,sub,norm,dot,cross,mix,mul}=V3
  const u=norm(sub(E,S)),f=norm(sub(W,E)),bd=norm(sub(f,mul(u,dot(f,u)))),lat=norm(cross(u,bd)),at=(t,o=[0,0,0])=>add(mix(S,E,t),o),fa=t=>mix(E,W,t),out=lat[0]>0?lat:mul(lat,-1)
  const K=L('shinL'),H=L('thAL'),A=L('footL'),th=t=>mix([H[0]+.012,H[1]-.02,H[2]],K,t),sh=t=>mix(K,A,t),o=(p,x,y=0,z=0)=>[p[0]+x,p[1]+y,p[2]+z]
  return[
  ['Kosi trbušni',[.125,1.15,0],[.108,1.035,.03],.048,.0075,[.8,0,.6]],['Kosi trbušni',[0,1.285,.06],[0,1.262,.085],.015,.005,[1,0,.45]],['Kosi trbušni',[0,1.247,.062],[0,1.224,.088],.015,.005,[1,0,.45]],['Kosi trbušni',[0,1.209,.064],[0,1.186,.09],.015,.0045,[1,0,.45]],
  ['Gornja leđa',[.095,1.375,0],[.15,1.41,0],.036,.010,[.2,0,-1]],
  ['Donja leđa',[.030,1.095,0],[.032,1.215,0],.027,.009,[0,0,-1]],
  ['Ramena',add(S,out,.0),at(.40),.040,.013,out],['Ramena',o(S,-.012,.004),at(.34),.032,.011,norm(add(bd,out,.35))],['Ramena',o(S,-.008,0),at(.34),.032,.010,norm(add(mul(bd,-1),out,.45))],
  ['Biceps',at(.34),at(.90),.037,.015,bd],['Triceps',at(.26),at(.70),.030,.014,norm(add(mul(bd,-1),out,.75))],['Triceps',at(.30),at(.84),.032,.012,norm(add(mul(bd,-1),out,-.8))],['Biceps',at(.55),at(.95),.022,.006,out],
  ['Podlaktice',add(fa(-.06),out,.02),fa(.55),.030,.010,norm(add(out,bd,.5))],['Podlaktice',fa(.02),fa(.55),.030,.009,mul(out,-1)],['Podlaktice',fa(.06),fa(.6),.026,.007,norm(add(mul(bd,-1),out,.2))],
  ['Kvadriceps',o(th(.18),0),o(th(.80),-.004),.044,.012,[.1,0,1]],['Kvadriceps',o(th(.22),.03),o(th(.84),.02),.044,.012,[.85,0,.5]],['Kvadriceps',o(th(.62),-.02),o(th(.93),-.028),.034,.013,[-.65,0,.75]],
  ['Stražnja loža',o(th(.25),.03),o(th(.90),.03),.036,.011,[.45,0,-.9]],['Stražnja loža',o(th(.25),-.03),o(th(.90),-.03),.036,.011,[-.45,0,-.9]],
  ['Stražnjica',[.075,.965,0],[.10,.905,0],.085,.012,[.25,0,-1]],
  ['Listovi',o(sh(.12),-.025),o(sh(.50),-.02),.034,.014,[-.55,0,-.85]],['Listovi',o(sh(.10),.03),o(sh(.44),.026),.034,.012,[.55,0,-.85]],['Listovi',o(sh(.10),.018),o(sh(.62),.004),.024,.006,[.5,0,.9]]]}

// plošni mišići: obris u ravnini x-y, širina prijelaza, visina, smjer
const PLOHE=[['Prsa',[[.013,1.428],[.065,1.455],[.135,1.455],[.188,1.428],[.176,1.385],[.152,1.335],[.108,1.302],[.056,1.297],[.019,1.316],[.011,1.36]],.050,.017,[.12,0,1]],
  ...[[1.208,1.264,.064],[1.149,1.204,.061],[1.089,1.145,.057],[.985,1.085,.050]].map(([a,b,w],i)=>['Trbuh',[[.005,a],[w-.004,a+.003],[w,b-.002],[.005,b-.004*(i==0)]],.020,.0085,[0,0,1]]),
  ['Gornja leđa',[[.005,1.60],[.035,1.575],[.085,1.512],[.175,1.482],[.160,1.452],[.085,1.425],[.040,1.34],[.005,1.255]],.034,.010,[0,.12,-1]],
  ['Široki leđni',[[.044,1.105],[.032,1.19],[.048,1.285],[.115,1.335],[.185,1.368],[.190,1.29],[.155,1.18],[.105,1.10]],.044,.013,[.35,0,-1]]].map(([g,q,r,h,n])=>({g,q,r,h,n:V3.norm(n)}))
function unutra(q,x,y){let d=9,c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const[ax,ay]=q[j],[bx,by]=q[i],ex=bx-ax,ey=by-ay,t=Math.max(0,Math.min(1,((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey)));d=Math.min(d,Math.hypot(x-ax-ex*t,y-ay-ey*t));if((ay>y)!=(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)c=!c}return c?d:-d}
function oblikuj(m,J,snaga=1){const{P,F}=m,N=normale(P,F),nv=P.length/3,M=misici(J).map(([g,a,b,r,h,n,pw])=>({g:GI[g],a,b,r,h,n:V3.norm(n),pw:pw||.8,d:V3.sub(b,a)}))
  const G=new Uint8Array(nv).fill(255),Gw=new Float32Array(nv),D=new Float32Array(nv)
  for(let i=0;i<nv;i++){const s=P[i*3]<0?-1:1,p=[P[i*3]*s,P[i*3+1],P[i*3+2]],n=[N[i*3]*s,N[i*3+1],N[i*3+2]];let best=0,bg=255,bw=0
    for(const k of M){const fc=V3.dot(n,k.n);if(fc<.08)continue
      const dn=V3.dot(k.d,k.n),dd=V3.add(k.d,k.n,-dn);let q=V3.sub(p,k.a);q=V3.add(q,k.n,-V3.dot(q,k.n));const l2=V3.dot(dd,dd)||1e-9,t0=V3.dot(q,dd)/l2,t=Math.max(0,Math.min(1,t0))
      if(Math.abs(V3.dot(V3.sub(p,V3.mix(k.a,k.b,t)),k.n))>.17)continue
      const c=V3.len(V3.add(q,dd,-t)),r=k.r*(1-.28*Math.pow(Math.abs(2*t-1),2.2)),x=c/r;if(x>=1)continue
      const v=Math.pow(1-x*x,k.pw)*sst(.08,.55,fc);if(v*k.h>best)best=v*k.h;if(v>bw){bw=v;bg=k.g}}
    if(p[1]>.95&&p[1]<1.62&&p[0]<.2)for(const k of PLOHE){const fc=V3.dot(n,k.n);if(fc<.1)continue;let v;if(k.g=='Trbuh'){const[a,b]=k.q,c=k.q[2],e=k.q[3],hx=(c[0]-a[0])/2,hy=(c[1]-a[1])/2,X=Math.abs(p[0]-a[0]-hx)/hx,Y=Math.abs(p[1]-(a[1]+c[1])/2)/hy,u=Math.pow(X,3)+Math.pow(Y,3);if(u>=1)continue;v=Math.pow(1-u,.8)*sst(.1,.5,fc)}else{const d=unutra(k.q,p[0],p[1]);if(d<=0)continue;const u=1-Math.min(1,d/k.r);v=(1-u*u)*sst(.1,.5,fc)}if(v*k.h>best)best=v*k.h;if(v>bw){bw=v;bg=GI[k.g]}}
    D[i]=best*snaga;G[i]=bg;Gw[i]=bw}
  const cn=new Uint16Array(nv);for(const a of F)cn[a]+=2
  for(const A of[D,Gw])for(let r=0;r<(A==D?3:1);r++){const T=new Float32Array(nv);for(let f=0;f<F.length;f+=4)for(let k=0;k<4;k++){T[F[f+k]]+=A[F[f+(k+1)%4]]+A[F[f+(k+3)%4]]}for(let i=0;i<nv;i++)A[i]=A[i]*.45+.55*T[i]/(cn[i]||1)}
  for(let i=0;i<nv*3;i++)P[i]+=N[i]*D[i/3|0]*1.12
  m.G=G;m.Gw=Gw;return m}

// udubljenost: srednja zakrivljenost, zaglađena
function udubine(P,F,N){const nv=P.length/3,A=new Float32Array(nv*3),c=new Uint16Array(nv),O=new Float32Array(nv);const e=(a,b)=>{for(let k=0;k<3;k++)A[a*3+k]+=P[b*3+k];c[a]++}
  for(let f=0;f<F.length;f+=4)for(let k=0;k<4;k++){const a=F[f+k],b=F[f+(k+1)%4];if(a!=b)e(a,b)}
  for(let i=0;i<nv;i++){const k=c[i]||1;O[i]=((A[i*3]/k-P[i*3])*N[i*3]+(A[i*3+1]/k-P[i*3+1])*N[i*3+1]+(A[i*3+2]/k-P[i*3+2])*N[i*3+2])*1000}
  for(let r=0;r<2;r++){const T=new Float32Array(nv);for(let f=0;f<F.length;f+=4)for(let k=0;k<4;k++){const a=F[f+k],b=F[f+(k+1)%4];if(a!=b)T[a]+=O[b]}for(let i=0;i<nv;i++)O[i]=O[i]*.5+.5*T[i]/(c[i]||1)}return O}

// šira udubljenost: razlika prema jako zaglađenoj plohi
function siroko(P,F,N){const nv=P.length/3,c=new Uint16Array(nv);for(const a of F)c[a]+=2;let A=P.slice();for(let r=0;r<22;r++){const T=new Float32Array(nv*3);for(let f=0;f<F.length;f+=4)for(let k=0;k<4;k++){const a=F[f+k]*3,b=F[f+(k+1)%4]*3,d=F[f+(k+3)%4]*3;T[a]+=A[b]+A[d];T[a+1]+=A[b+1]+A[d+1];T[a+2]+=A[b+2]+A[d+2]}for(let i=0;i<nv;i++)for(let k=0;k<3;k++)A[i*3+k]=c[i]?T[i*3+k]/c[i]:P[i*3+k]}
  const O=new Float32Array(nv);for(let i=0;i<nv;i++)O[i]=((A[i*3]-P[i*3])*N[i*3]+(A[i*3+1]-P[i*3+1])*N[i*3+1]+(A[i*3+2]-P[i*3+2])*N[i*3+2])*1000;return O}

// struk ide sa zdjelicom: noga ne smije povlačiti pojas (kost zdjelice se ne savija); provjereno u Blenderu
function strukUzZdjelicu(m,id,koza){const L=new Set(['thAL','thBL','thAR','thBR'].map(n=>id[n])),{P,BI,BW}=m;for(let i=0;i<P.length/3;i++){const y=P[i*3+1],k=sst(1.0,1.05,y);if(k<=0)continue
    let noga=0;for(let j=0;j<4;j++)if(L.has(BI[i*4+j])){const w=BW[i*4+j],n=Math.round(w*(1-k));noga+=w-n;BW[i*4+j]=n}if(!noga)continue
    let c=-1,min=-1;for(let j=0;j<4;j++){if(BI[i*4+j]==id.pelvis&&BW[i*4+j])c=j;if(min<0||BW[i*4+j]<BW[i*4+min])min=j}if(c<0){c=min;noga+=BW[i*4+c];BI[i*4+c]=id.pelvis;BW[i*4+c]=0}BW[i*4+c]+=noga}return m}
function napraviTelo(buf){const H=ucitaj(buf),J=Object.fromEntries(H.bones.map(b=>[b.n,b.h])),id=Object.fromEntries(H.bones.map((b,i)=>[b.n,i]))
  const out=[];let T2=null
  for(const p of H.parts){let m={P:p.P,BI:p.BI,BW:p.BW,F:p.F,FU:p.FU}
    const kon=/koza/.test(p.name)
    if(p.name=='hlace'){const E={};for(let f=0;f<m.F.length;f+=4)for(let k=0;k<4;k++)E[m.F[f+k]+'_'+m.F[f+(k+1)%4]]=1
      const set=p.name=='hlace'?[1.066,.70]:[.098,-1];for(const e in E){const[a,b]=e.split('_');if(a!=b&&!E[b+'_'+a])for(const v of[a,b]){const y=m.P[v*3+1];m.P[v*3+1]=p.name=='hlace'?(y>.85?set[0]:set[1]):set[0]-.35*Math.max(0,m.P[v*3+2]-.0)*0+(m.P[v*3+2]<-.03?.012:0)}}
      if(p.name=='hlace')for(let i=1;i<m.P.length;i+=3)if(m.P[i]>1.045&&m.P[i]!=Math.fround(1.066))m.P[i]=Math.min(m.P[i],1.045)}
    if(p.name=='hlace'){ // širenje prema rubu
      const N=normale(m.P,m.F);for(let i=0;i<m.P.length;i+=3){const y=m.P[i+1],k=.0145+.011*sst(.95,.70,y)-.009*sst(.99,1.06,y);for(let c=0;c<3;c++)if(c!=1)m.P[i+c]+=N[i+c]*k}
      m=strukUzZdjelicu(podijeli(podijeli(podijeli(m))),id)
      for(let i=0;i<m.P.length;i+=3){const x=Math.abs(m.P[i]),y=m.P[i+1];if(x<.05&&y>.80&&y<.93)m.P[i+1]+=.070*(1-sst(.004,.058,x))*(1-sst(.850,.925,y));}}
    else if(p.name=='cipele'){}
    else if(kon){m=strukUzZdjelicu(podijeli(m),id);oblikuj(m,J,globalThis.SNAGA??.16);{const n=normale(m.P,m.F);for(let i=0;i<m.P.length;i+=3){const y=m.P[i+1],k=kosa(Math.abs(m.P[i]),y,m.P[i+2])*(.001+.0055*sst(1.735,1.80,y))-(Math.abs(m.P[i])<.21&&y>1.0?.005*sst(1.115,1.055,y):0);for(let c=0;c<3;c++)m.P[i+c]+=n[i+c]*k}}
      m.FU0=m.FU;const F=[],FU=[];for(let f=0;f<m.F.length;f+=4){let hide=true;for(let k=0;k<4;k++){const i=m.F[f+k],x=Math.abs(m.P[i*3]),y=m.P[i*3+1];if(!(y<.062||(y>.745&&y<1.004&&x<.3&&!jeRuka(m,i,H.bones))))hide=false}if(!hide){F.push(m.F[f],m.F[f+1],m.F[f+2],m.F[f+3]);for(let k=0;k<8;k++)FU.push(m.FU[f*2+k])}}m.FU=FU
      m.Fp=m.F;m.F=F;
      {const F=[],FU=[],q=m.Fp;for(let f=0;f<q.length;f+=4){let h=true;for(let k=0;k<4;k++)if(m.P[q[f+k]*3+1]>=.062)h=false;if(!h){for(let k=0;k<4;k++)F.push(q[f+k]);for(let k=0;k<8;k++)FU.push(m.FU0[f*2+k])}}m.cijelo={F,FU}}}
    const N=normale(m.P,m.Fp||m.F);const dio={...m,name:p.name,N,O:udubine(m.P,m.Fp||m.F,N),S:kon?siroko(m.P,m.Fp||m.F,N):null};out.push(razdvoji(dio));if(kon)T2=razdvoji({...dio,F:m.cijelo.F,FU:m.cijelo.FU})}
  return{kartaKoza:T2,bones:H.bones,J,id,potplat:H.potplat,parts:out,tonKoze,tonOka:(x,y,z,nx,ny,nz)=>nz>.93?.92:.02}}
// kosa, obrve i kratka brada: ton kože na glavi (|x|, y, z u mirnom položaju)
const KOSA=[[-.06,1.648],[.025,1.655],[.034,1.715],[.062,1.722],[.070,1.690],[.080,1.700],[.088,1.753],[.104,1.768],[.118,1.770],[.2,1.776]]
function rubKose(z){for(let i=1;i<KOSA.length;i++)if(z<KOSA[i][0]){const a=KOSA[i-1],b=KOSA[i];return a[1]+(b[1]-a[1])*Math.max(0,(z-a[0])/(b[0]-a[0]))}return 1.776}
const kosa=(x,y,z)=>y<1.63?0:(1-sst(.069,.074,x)*sst(1.730,1.722,y)*sst(.024,.032,z)*sst(.072,.066,z))*sst(-.006,.010,y-rubKose(z)-(z>.060?-(.0040+.0045*sst(.050,.066,x)-.0062*sst(.022,.042,x)*(1-sst(.050,.064,x)))*sst(.060,.085,z):0)+.0016*Math.sin(x*410+z*260)+.0010*Math.sin(x*930-z*510))
function tonKoze(x,y,z,nx,ny,nz){if(y<1.55)return 0;let t=kosa(x,y,z)*(.34+.48*sst(1.690,1.765,y+.10*sst(.0,-.05,z)*.2))
  const usta=sst(.030,.020,x)*sst(.0085,.0045,Math.abs(y-1.6385)),br=sst(1.678,1.640,y+.016*sst(.034,.022,x)-.012*sst(.11,.08,z))*sst(1.585,1.606,y)*sst(.040,.072,z)*(1-usta)*(1-sst(.069,.074,x))
  return Math.max(t,br*.24,usta*.22)}
function jeRuka(m,i,B){let s=0;for(let k=0;k<4;k++)if(/^(ua|fa|hand|f\d)/.test(B[m.BI[i*4+k]].n))s+=m.BW[i*4+k];return s>100}
