// Lik za televizor: ista scena kao u aplikaciji, bez okretanja prstom. Ako je prespor i na najmanjoj razlučivosti, odustaje.
'use strict'
function napraviLik(cv,gotov,odustani){(async()=>{
 const T=napraviTelo(Uint8Array.from(atob(MODEL_B64.replace(/\s/g,'')),c=>c.charCodeAt(0)).buffer)
 T.slike=await Promise.all(['reljef','koza','tenisica','obrva'].map(n=>new Promise((y,x)=>{const i=new Image;i.onload=()=>y(i);i.onerror=()=>x(Error(n));i.src=TEKSTURE[n]})));T.rekviziti=rekviziti();await ucitajLik(T)
 const K=Kostur(T),C=Crtac(cv,T),TE=[[{papir:'#fbfaf7',tinta:'#17181c',lik:'#ffffff',crv:'#d92a1a'},{papir:'#2347d6',tinta:'#0a1650',lik:'#ffffff',crv:'#ffffff'}],[{papir:'#15171c',tinta:'#ece8df',lik:'#15171c',crv:'#f0503f'},{papir:'#1b349c',tinta:'#07103c',lik:'#ffffff',crv:'#ffffff'}]]
 let id=null,zr=false,b=TE[0][0],kr=0,t=0,zad=0,kv=.75,spor=0,crt=1,mrt=false
 gotov({pokazi(i,z,od,tam){const n=i+z;if(n!==id+zr){id=i;zr=z;t=0;crt=0}b=TE[tam?1:0][od?1:0];kr=tam&&!od?1:0},
 crtaj(stoji){if(!id||mrt||!POKRETI[id])return;const n=performance.now(),dt=Math.min(.1,(n-zad)/1000||0);if(zad&&n-zad>70)spor++;else spor=Math.max(0,spor-.4);zad=n;if(spor>25){spor=0;if(kv>.4)kv-=.12;else{mrt=true;return odustani()}}
  if(!stoji)t+=dt;crt=Math.min(1,crt+dt/.75);const q=POKRETI[id],v=VJ[id],W=innerWidth,H=innerHeight,w=Math.round(W*kv),h=Math.round(H*kv);let P=zivo(q,t);if(zr)P=zrcali(P);const inf=K.rijesi(P,opcije(q,q.yaw)),s=okreni(q.yaw,q.c);for(let i=0;i<K.n;i++){K.mats[i*12+3]-=s[0];K.mats[i*12+11]-=s[2]}for(const x of inf.X){x[0]-=s[0];x[2]-=s[2]}
  const rek=[...(q.hod?[['traka',trakaMat(q,t,zr)]]:[['soba'],...(q.bezStrune?[]:[['struna',matYaw(q.yaw,[0,0,0])]])]),...oprema(K,inf,q,t,zr)],r={l:W*.42,t:H*.10,w:W*.56,h:H*.70},ppm=Math.min(r.w*.94/v.o[0],r.h*.94/v.o[1]),d=H/(2*Math.tan(12*D2)*ppm)
  C.crtaj({zivo:Misicje.stanje(K,T,inf,P,v.mi),mats:K.mats,rek,w,h,dpr:kv,kam:{oko:[0,q.c[1]+d*Math.sin((q.el||6.6)*D2),d*Math.cos((q.el||6.6)*D2)],cilj:[0,q.c[1],0],fov:24,ox:2*(r.l+r.w/2)/W-1,oy:1-2*(r.t+r.h/2)/H},fokus:[0,q.c[1],0],boje:b,kreda:kr,fade:.72,crt,okvir:[(r.l+r.w/2)/W,1-(r.t+r.h/2)/H,r.w*.60/W,r.h*.66/H]})}})
})().catch(odustani)}
