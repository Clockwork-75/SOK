// Rekviziti i prostor: bučice, girja, lopta, strunjača i vježbaonica s pogledom na marinu.
'use strict'
function Gradi(){const P=[],N=[],C=[],H=[],I=[];const v=(p,n,m,t,h)=>{P.push(...p);N.push(...n);C.push(m,Math.round(t*255),128,0);H.push(h?h[0]:p[0]*.55+p[1]*.83+p[2]*.3,h?h[1]:p[0]*.83-p[1]*.55+p[2]*.4);return P.length/3-1}
  const g={quad(a,b,c,d,m,t){const n=V3.norm(V3.cross(V3.sub(b,a),V3.sub(d,a)));const q=[a,b,c,d].map(p=>v(p,n,m,t));I.push(q[0],q[1],q[2],q[0],q[2],q[3]);return g},
    box(c,s,m,t,ry=0){const[x,y,z]=s.map(a=>a/2),r=Math.cos(ry),k=Math.sin(ry),f=(a,b,d)=>[c[0]+a*r+d*k,c[1]+b,c[2]-a*k+d*r],q=(...a)=>g.quad(...a.map(p=>f(...p)),m,t)
      q([-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]);q([x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]);q([x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]);q([-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]);q([-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]);q([-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]);return g},
    // rotacijsko tijelo oko osi a, profil [[uz os, polumjer],...]
    vrti(o,a,pr,m,t,n=28,ostro=false){a=V3.norm(a);const u=V3.norm(V3.cross(a,Math.abs(a[1])>.9?[1,0,0]:[0,1,0])),w=V3.cross(a,u);const R=(i)=>{const f=i/n*2*Math.PI;return V3.add(V3.mul(u,Math.cos(f)),w,Math.sin(f))}
      for(let k=0;k<pr.length-1;k++){const[h0,r0]=pr[k],[h1,r1]=pr[k+1],dn=V3.norm([h1-h0,r1-r0,0]);for(let i=0;i<n;i++){const A=R(i),B=R(i+1),M=R(i+.5),nn=e=>V3.norm(V3.add(V3.mul(e,dn[0]),a,-dn[1]));const p=(h,r,e)=>V3.add(V3.add(o,a,h),e,r)
        const hh=(h,f)=>[h*1.0+f*.02,h*.4+f*.09];const q=[v(p(h0,r0,A),nn(ostro?M:A),m,t,hh(h0,i)),v(p(h0,r0,B),nn(ostro?M:B),m,t,hh(h0,i+1)),v(p(h1,r1,B),nn(ostro?M:B),m,t,hh(h1,i+1)),v(p(h1,r1,A),nn(ostro?M:A),m,t,hh(h1,i))];I.push(q[0],q[1],q[2],q[0],q[2],q[3])}}return g},
    cijev(pts,r,m,t){for(let i=0;i<pts.length-1;i++){const d=V3.sub(pts[i+1],pts[i]);g.vrti(pts[i],d,[[0,r],[V3.len(d),r]],m,t,10)}return g},
    gotovo(){const n=P.length/3,BI=new Uint8Array(n*4),BW=new Uint8Array(n*4);for(let i=0;i<n;i++)BW[i*4]=255;return{P:new Float32Array(P),N:new Float32Array(N),BI,BW,C:new Uint8Array(C),H:new Float32Array(H),I:new Uint32Array(I)}}};return g}

function rekviziti(){const R={}
  R.bucica=Gradi().vrti([0,0,-.07],[0,0,1],[[0,.0145],[.14,.0145]],5,.12,16).vrti([0,0,.062],[0,0,1],[[0,0],[0,.046],[.008,.055],[.064,.055],[.072,.046],[.072,0]],5,.62,6,true).vrti([0,0,-.062],[0,0,-1],[[0,0],[0,.046],[.008,.055],[.064,.055],[.072,.046],[.072,0]],5,.62,6,true).gotovo()
  {const G=Gradi(),K=[],x=.39,z=1.075,r=.045,h=.008;for(const[sx,sz,f]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=8;i++){const a=(f+i/8)*Math.PI/2;K.push([sx*(x-r)+Math.cos(a)*r,sz*(z-r)+Math.sin(a)*r])}
   K.forEach((p,i)=>{const q=K[(i+1)%K.length];G.quad([p[0],h,p[1]],[q[0],h,q[1]],[0,h,0],[0,h,0],8,.2).quad([q[0],0,q[1]],[p[0],0,p[1]],[p[0],h,p[1]],[q[0],h,q[1]],8,.6)});R.struna=G.gotovo()}
  // girja: ručka u ishodištu, tijelo niz os x (smjer prstiju)
  {const G=Gradi();G.vrti([.075,0,0],[1,0,0],[[0,.03],[.02,.055],[.06,.092],[.11,.100],[.16,.086],[.195,.055],[.20,0]],5,.62,22);const p=[];for(let i=0;i<=14;i++){const f=-.42+i/14*(Math.PI+.84);p.push([.050-Math.sin(f)*.052,0,Math.cos(f)*.062])}G.cijev(p,.0155,5,.5);R.girja=G.gotovo()}
  {const p=[];for(let i=0;i<=20;i++){const f=i/20*Math.PI;p.push([-Math.cos(f)*.325,Math.sin(f)*.325])}const G=Gradi().vrti([0,0,0],[0,1,0],p,5,.10,40);for(const h of[-.2,-.1,0,.1,.2]){const q=Math.sqrt(.325*.325-h*h)+.0012;G.vrti([0,h-.003,0],[0,1,0],[[0,q],[.006,q]],5,.5,40)}R.lopta=G.gotovo()}
  // klupa 43 cm i stepenica 30 cm, obje uz os x
  R.klupa=Gradi().box([0,.40,0],[1.10,.06,.34],5,.30).box([-.42,.185,0],[.06,.37,.28],5,.45).box([.42,.185,0],[.06,.37,.28],5,.45).box([0,.10,0],[.80,.04,.04],5,.45).gotovo()
  R.stepenica=Gradi().box([0,.15,0],[.80,.30,.42],5,.22).box([0,.302,0],[.80,.008,.42],5,.36).gotovo()
  R.zid=Gradi().box([0,1.15,-.03],[1.7,2.3,.05],5,.07).box([0,.05,0],[1.7,.10,.012],5,.18).gotovo()
  R.stol=Gradi().box([0,.80,0],[1.15,.05,.80],5,.22).box([-.53,.39,-.34],[.06,.78,.06],5,.4).box([.53,.39,-.34],[.06,.78,.06],5,.4).box([-.53,.39,.34],[.06,.78,.06],5,.4).box([.53,.39,.34],[.06,.78,.06],5,.4).gotovo()
  R.rucnik=Gradi().box([0,.006,0],[.42,.012,.24],5,.30).gotovo()
  R.oslonac=Gradi().box([0,.17,0],[.70,.07,.07],5,.5).box([-.33,.07,0],[.05,.14,.30],5,.5).box([.33,.07,0],[.05,.14,.30],5,.5).gotovo()
  {const G=Gradi();G.quad([-4,0,4],[4,0,4],[4,0,-4],[-4,0,-4],7,0);for(let i=-13;i<=13;i++)G.quad([-4,.0012,i*.3+.006],[4,.0012,i*.3+.006],[4,.0012,i*.3],[-4,.0012,i*.3],7,.7);R.traka=G.gotovo()}
  const S=Gradi()
  // pod: daske
  S.quad([-4.5,0,4.5],[4.5,0,4.5],[4.5,0,-2.7],[-4.5,0,-2.7],7,0);for(let i=0;i<30;i++){const x=-4.35+i*.3;S.quad([x,.0012,4.5],[x+.006,.0012,4.5],[x+.006,.0012,-2.7],[x,.0012,-2.7],7,.75);const z=-2.5+((i*1.37)%6.4);S.quad([x,.0012,z+.006],[x+.3,.0012,z+.006],[x+.3,.0012,z],[x,.0012,z],7,.75)}
  // stražnji zid i prozor
  const zz=-2.7,w0=-2.15,w1=2.15,y0=.62,y1=2.55;const zid=(a,b,c,d)=>S.quad([a,c,zz],[b,c,zz],[b,d,zz],[a,d,zz],6,.10)
  zid(-4.5,w0,0,6);zid(w1,4.5,0,6);zid(w0,w1,0,y0);zid(w0,w1,y1,6)
  S.box([0,y0-.02,zz+.06],[4.5,.05,.22],6,.05).box([0,y1,zz+.02],[4.44,.09,.10],6,.05);for(const x of[w0,-1.05,1.05,w1])S.box([x,(y0+y1)/2,zz+.02],[.075,y1-y0,.09],6,.05);S.box([0,2.02,zz+.02],[4.3,.035,.05],6,.05)
  S.box([0,.055,zz+.02],[9,.11,.035],6,.04);for(const x of[-3.1,3.1])S.box([x,3,zz+.03],[.14,6,.06],6,.12)
  // marina: more, gat, brodovi
  S.quad([-14,-.6,-9],[14,-.6,-9],[14,.98,-16],[-14,.98,-16],6,.10).box([0,1.02,-15.9],[28,.22,.1],6,.2)
  const brod=(x,z,h,k=1)=>{const b=.35;S.box([x,b+.10,z],[2.1*k,.30,.5],6,.02).box([x-.1*k,b+.32,z],[.9*k,.16,.34],6,.22).cijev([[x+.1*k,b+.2,z],[x+.1*k,b+h,z]],.022,6,.5).cijev([[x+.1*k,b+h,z],[x+1.05*k,b+.25,z]],.007,6,.6).cijev([[x+.1*k,b+h,z],[x-1.02*k,b+.25,z]],.007,6,.6).cijev([[x+.1*k,b+.62,z],[x-.95*k,b+.60,z]],.04,6,.35).cijev([[x-.26*k,b+h*.62,z],[x+.46*k,b+h*.62,z]],.010,6,.5)}
  brod(-3.0,-9.2,3.7);brod(3.1,-9.6,4.1,-1);brod(6.1,-10,3.6,-1);brod(-6.4,-10,4.4)
  // polica s utezima lijevo, lopta i strunjača desno
  S.box([-3.2,.42,-2.36],[1.35,.035,.36],6,.18).box([-3.2,.80,-2.36],[1.35,.035,.36],6,.18).box([-3.85,.42,-2.36],[.04,.84,.36],6,.12).box([-2.55,.42,-2.36],[.04,.84,.36],6,.12)
  const girja=(x,y,z,k=1)=>{S.vrti([x,y,z],[0,1,0],[[0,0],[0,.055*k],[.02*k,.085*k],[.07*k,.105*k],[.13*k,.095*k],[.175*k,.055*k],[.19*k,.03*k]],6,.62,20);const p=[];for(let i=0;i<=12;i++){const f=-.35+i/12*(Math.PI+.7);p.push([x+Math.cos(f)*.062*k,y+.215*k+Math.sin(f)*.062*k,z])}S.cijev(p,.015*k,6,.5)}
  girja(-3.6,.44,-2.36);girja(-3.28,.44,-2.36,.88);girja(-2.98,.44,-2.36,.76);girja(-2.2,0,-2.2,1.2)
  for(const x of[-3.55,-3.1])S.vrti([x,.872,-2.50],[0,0,1],[[0,0],[0,.05],[.07,.05],[.07,.014],[.21,.014],[.21,.05],[.28,.05],[.28,0]],6,.58,14)
  const lop=[];for(let i=0;i<=16;i++){const f=i/16*Math.PI;lop.push([.33-Math.cos(f)*.33,Math.sin(f)*.33])}S.vrti([2.75,0,-2.1],[0,1,0],lop,6,.10,32)
  const sp=[];for(let i=0;i<=60;i++){const f=i/60*Math.PI*8;sp.push([3.45+Math.cos(f)*(.025+i*.0011),.35,-2.3+Math.sin(f)*(.025+i*.0011)])}S.vrti([3.45,0,-2.3],[0,1,0],[[0,0],[0,.095],[.70,.095],[.70,.085],[.70,0]],6,.22,22)
  // uže na zidu
  for(let k=0;k<5;k++){const p=[];for(let i=0;i<=24;i++){const f=i/24*2*Math.PI;p.push([-2.72+Math.sin(f)*(.15+k*.012),1.55-Math.cos(f)*(.24+k*.016),zz+.05+k*.006])}S.cijev(p,.011,6,.12)}
  S.box([-2.72,1.84,zz+.05],[.05,.05,.12],6,.5)
  R.soba=S.gotovo();return R}

// matrica bučice u šaci
function matUteg(K,info,s){const c=K.sd[s],i=K.id['hand'+s],q=info.R[i],f=Q.rot(q,c.f0),n=Q.rot(q,c.pn),o=V3.add(V3.add(info.X[i],f,.082),n,.030),z=V3.norm(V3.cross(f,n)),x=f,y=V3.cross(z,x);return new Float32Array([x[0],y[0],z[0],o[0],x[1],y[1],z[1],o[1],x[2],y[2],z[2],o[2]])}
// girja u jednoj ruci: visi dok je ruka spuštena, a uz podignutu podlakticu tijelo leži na njezinoj vanjskoj strani
function matGirja(K,info,s){const m=matUteg(K,info,s),i=K.id['hand'+s],f=[m[0],m[4],m[8]],n0=[m[1],m[5],m[9]],n=V3.dot(n0,Q.rot(info.R[i],K.sd[s].pn))<0?V3.mul(n0,-1):n0,p=V3.norm(V3.sub(info.X[i],info.X[K.id['faA'+s]]));let w=Math.max(0,Math.min(1,(p[1]+.15)/.75));w=w*w*(3-2*w);if(!w)return m
  const a=w*128*Math.PI/180,x=V3.norm(V3.add(V3.mul(f,Math.cos(a)),n,-Math.sin(a))),z=[m[2],m[6],m[10]],y=V3.cross(z,x),o=V3.add(V3.add([m[3],m[7],m[11]],n,-.052*w),f,-.018*w);return new Float32Array([x[0],y[0],z[0],o[0],x[1],y[1],z[1],o[1],x[2],y[2],z[2],o[2]])}
const matYaw=(yaw,p)=>{const a=yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,s,p[0],0,1,0,p[1],-s,0,c,p[2]])}
const okreni=(yaw,c)=>{const a=yaw*Math.PI/180;return[c[0]*Math.cos(a)+c[2]*Math.sin(a),c[1],-c[0]*Math.sin(a)+c[2]*Math.cos(a)]}

// uteg koji drže obje šake: uz podlaktice ('G' bučica) ili girja
function matObje(K,info,girja){const[a,b]=['L','R'].map(s=>{const c=K.sd[s],i=K.id['hand'+s],q=info.R[i],f=Q.rot(q,c.f0),n=Q.rot(q,c.pn);return{o:V3.add(V3.add(info.X[i],f,.082),n,.030),d:V3.norm(V3.sub(info.X[i],info.X[K.id['faA'+s]])),f}}),o=V3.mul(V3.add(a.o,b.o),.5),d=V3.norm(girja?V3.add(a.f,b.f):V3.add(a.d,b.d)),x0=V3.norm(V3.sub(a.o,b.o))
  if(girja){const z=V3.norm(V3.sub(x0,V3.mul(d,V3.dot(x0,d)))),y=V3.cross(z,d);return new Float32Array([d[0],y[0],z[0],o[0],d[1],y[1],z[1],o[1],d[2],y[2],z[2],o[2]])}
  const x=V3.norm(V3.sub(x0,V3.mul(d,V3.dot(x0,d)))),y=V3.cross(d,x);return new Float32Array([x[0],y[0],d[0],o[0],x[1],y[1],d[1],o[1],x[2],y[2],d[2],o[2]])}
// rekvizit u prostoru lika: mjesto p, zaokret ry i kotrljanje rx u radijanima
function matRek(yaw,c,p,ry=0,rx=0,zr=false){const s=okreni(yaw,c),w=okreni(yaw,[zr?-p[0]:p[0],p[1],p[2]]),q=Q.mul(Q.axis([0,1,0],yaw*D2+(zr?-ry:ry)),Q.axis([1,0,0],rx)),a=Q.rot(q,[1,0,0]),b=Q.rot(q,[0,1,0]),d=Q.rot(q,[0,0,1]);return new Float32Array([a[0],b[0],d[0],w[0]-s[0],a[1],b[1],d[1],w[1],a[2],b[2],d[2],w[2]-s[2]])}
// sva oprema jedne vježbe u danom trenutku
function oprema(K,inf,q,t,zr){const L=[],z=s=>zr?(s=='L'?'R':'L'):s;for(const u of q.uteg||'')L.push(u=='G'?['bucica',matObje(K,inf)]:['bucica',matUteg(K,inf,z(u))]);for(const u of q.girja||'')L.push(u=='G'?['girja',matObje(K,inf,1)]:['girja',matGirja(K,inf,z(u))])
  const R=typeof q.rek=='function'?q.rek(((t/q.dur)%1+1)%1,inf,K):q.rek||[];for(const[ime,p,ry,rx,aps]of R)L.push([ime,aps?matRek(0,[0,0,0],p,ry,rx):matRek(q.yaw,q.c,p,ry,rx,zr)]);return L}
// tlo koje klizi ispod lika u hodu; hodk je smjer hoda u stupnjevima
function trakaMat(q,t,zr){const a=(zr?-1:1)*(q.hodk||0)*D2,s=-(((q.hod*t)%.3+.3)%.3);return matYaw(q.yaw+a/D2,okreni(q.yaw+a/D2,[0,0,s]))}
