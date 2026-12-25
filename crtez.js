// Crtež: WebGL2 prikaz koji 3D scenu crta kao olovkom (obris, šrafura, grafit, papir).
'use strict'
const GLSL_N=`
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 nn;layout(location=2)in uvec4 bi;layout(location=3)in vec4 bw;layout(location=4)in vec4 c;layout(location=5)in vec2 h;layout(location=6)in float ht;layout(location=7)in vec2 tu;layout(location=8)in uvec2 zi;layout(location=9)in vec4 z1;layout(location=10)in vec4 z2;layout(location=11)in vec3 p00;out vec3 r0;
uniform vec4 M[180],Z[28],S[6];uniform mat4 VP,LP;uniform vec3 eye;out vec3 wn,wp;out vec4 vc;out vec2 vh;out float vht;out vec4 sp;out vec3 rp;out vec2 uv;out float pk;
vec3 obl(vec3 q){const float C=OBL_C,J=OBL_J;if(C+J==0.||q.y<1.56||abs(q.x)>.12)return q;float X=abs(q.x),s=q.x<0.?-1.:1.;q.y-=C*smoothstep(1.712,1.766,q.y);
 float k=smoothstep(1.572,1.603,q.y)*(1.-smoothstep(1.632,1.668,q.y))*smoothstep(.0,.030,q.z)*(1.-smoothstep(.088,.118,q.z))*smoothstep(.022,.048,X);q.x+=s*J*k;
 float b=(1.-smoothstep(1.606,1.624,q.y))*smoothstep(1.570,1.592,q.y)*smoothstep(.070,.100,q.z);q.x+=s*J*.7*b*smoothstep(.004,.022,X);q.z+=J*.6*b;q.y-=J*.45*b;return q;}
void main(){vec4 w=bw/dot(bw,vec4(1));vec4 a=vec4(0),b=vec4(0),d=vec4(0);for(int k=0;k<4;k++){int i=int(bi[k])*3;a+=M[i]*w[k];b+=M[i+1]*w[k];d+=M[i+2]*w[k];}
 // mišić zadeblja ili splasne duž normale; lopatica povuče kožu za sobom
 vec4 a1=Z[zi.x],a2=Z[zi.y];vec3 n0=nn-a1.x*z1.xyz-a2.x*z2.xyz,p0=obl(p)+nn*(a1.x*z1.w+a2.x*z2.w);if(ht>0.){int l=p.x>0.?0:3;vec4 u=vec4(p0,1);p0+=ht*vec3(dot(S[l],u),dot(S[l+1],u),dot(S[l+2],u));n0+=ht*vec3(dot(S[l].xyz,n0),dot(S[l+1].xyz,n0),dot(S[l+2].xyz,n0));}
 vec4 q=vec4(p0,1);wp=vec3(dot(a,q),dot(b,q),dot(d,q));wn=vec3(dot(a.xyz,n0),dot(b.xyz,n0),dot(d.xyz,n0));vc=c;vh=h;pk=a1.z;vht=clamp(a1.y*z1.w+a2.y*z2.w,0.,1.);rp=p;r0=p00;uv=tu;sp=LP*vec4(wp+normalize(wn)*.008,1);gl_Position=VP*vec4(wp,1);}`
const FS_D=`#version 300 es
precision highp float;void main(){}`
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 wn,wp;in vec4 vc;in vec2 vh,uv;in float vht;in vec4 sp;in vec3 rp,r0;in float pk;uniform vec4 KA[25],KB[25];uniform vec3 eye,L,okoC;uniform float brada,bore,likT;uniform sampler2D TL;uniform sampler2DShadow SM;uniform sampler2D TR,TK,TS,TO,TM;uniform float pxw,karta,kr;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;${GLSL_N}
float sh(float r){vec3 s=sp.xyz/sp.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;float q=0.,a=hs(gl_FragCoord.xy)*6.28;for(int i=0;i<12;i++){float t=sqrt((float(i)+.5)/12.)*r,b=float(i)*2.4+a;q+=texture(SM,vec3(s.xy+vec2(cos(b),sin(b))*t/2048.,s.z-.0016));}return q/12.;}
float ln(float h,float per,float w){float x=h/per,a=fwidth(x),d=abs(fract(x)-.5)*2.;return (1.-smoothstep(w-a*1.6,w+a*1.6,d))*(1.-smoothstep(.35,.75,a));}
// normala iz teksture bez tangenti: okvir iz derivacija
mat3 okv(vec3 n,vec3 p,vec2 u){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(u),d=dFdy(u);vec3 e=cross(b,n),f=cross(n,a),t=e*c.x+f*d.x,g=e*c.y+f*d.y;float k=inversesqrt(max(max(dot(t,t),dot(g,g)),1e-20));return mat3(t*k,g*k,n);}
vec3 bump(vec3 n,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}
// potezi olovke zalijepljeni za kožu: prate oblik i ne plivaju kad se lik kreće
float potezi(vec2 h,float w,float k){float l=log2(1./max(w,1e-6)),i=floor(l),a=exp2(i),b=a*2.;return mix(vn(vec2(h.x*a,h.y*a*k)),vn(vec2(h.x*b,h.y*b*k)+9.),l-i);}
float nabor(vec3 p){float q=atan(p.z,abs(p.x)-.095),y=p.y;float a=vn(vec2(q*2.6+y*7.,y*9.+q)),b=vn(vec2(q*6.-y*19.,y*5.)),c=vn(vec2(q*9.+y*30.,y*14.));float k=exp(-pow((y-.90)/.06,2.));return a*.011+b*.006+c*.0022+k*.006*sin(abs(p.x)*70.+y*50.)*step(0.,p.z)+.0007*sin(q*38.)*smoothstep(1.03,1.04,y);}
// savijen kuk: nabor u preponi (x visina, y sjena) i lepeza nabora koja iz vanjskog kuka ide prema unutarnjoj strani bedra
vec2 prepona(vec3 p){float X=abs(p.x),k=p.y-(.925+.42*(X-.09)),w=vn(vec2(X*26.,p.y*8.))-.5,w2=vn(vec2(X*11.+3.,p.y*5.))-.5;vec2 r=vec2(exp(-pow(k/.030,2.))*.0045*sin((k+.020*w+.012*w2)*190.),.9*exp(-pow((k-.012)/.030,2.)));
 vec2 u=vec2(atan(p.z,X-.095)*.085-.012,p.y-.925);for(int i=0;i<4;i++){float f=float(i),a=-.16-.36*f-.05*f*f,L=.17-.022*f;vec2 d=vec2(cos(a),sin(a)),o=u+vec2(0.,.020*f);float t=dot(o,d),q=o.y*d.x-o.x*d.y+.030*t*sin(t*24.+f*2.1)+.006*w2,m=smoothstep(.004,.040,t)*(1.-smoothstep(L*.45,L,t)),W=.0050+.035*t;r+=m*vec2(-.0042*exp(-q*q/(W*W))+.0030*exp(-pow((q-1.6*W)/(1.2*W),2.)),.62*exp(-q*q/(W*W)));}return r;}
// lice: gdje raste brada, gdje su usne, koliko je u sjeni (mirni položaj, metri)
vec3 crteLica(vec3 p){float X=abs(p.x),y=p.y,u=X/.0285;float gore=1.6388+(.0074-.0016*exp(-pow(X/.0030,2.)))*max(0.,1.-pow(u,1.7)),dolje=1.6388-.0098*max(0.,1.-pow(X/.0250,2.)),naprijed=smoothstep(.10,.13,p.z);
 float usne=smoothstep(gore+.0012,gore-.0010,y)*smoothstep(dolje-.0014,dolje+.0012,y)*smoothstep(.0290,.0255,X)*naprijed;
 float lin=1.6470+.040*smoothstep(.028,.074,X)-.010*smoothstep(.018,.030,X)*(1.-smoothstep(.030,.046,X)),brada=smoothstep(lin+.011,lin-.009,y)*smoothstep(1.578,1.598,y)*smoothstep(-.012,.012,p.z+.35*(y-1.66))*smoothstep(.0775,.0735,X);
 float brk=smoothstep(.0345,.0260,X)*smoothstep(1.6432,1.6464,y+.16*max(0.,X-.014))*smoothstep(1.6635,1.6515,y+.14*X)*naprijed*mix(.72,1.,smoothstep(.0012,.0045,X));
 brada=max(brada*(1.-.55*smoothstep(.004,.012,X)*smoothstep(.030,.018,X)*smoothstep(1.618,1.624,y)*smoothstep(1.6300,1.6260,y)*naprijed),brk)*(1.-usne);
 return vec3(brada,usne,naprijed);}
// dodir s podom: koliko neba iznad točke poda zaklanjaju udovi, prsti i tenisice (kapsule A-B, polumjer u A.w)
float dodir(vec3 p){float o=1.;for(int i=0;i<25;i++){vec3 a=KA[i].xyz,b=KB[i].xyz-a,q=p-a;float t=clamp(dot(q,b)/max(dot(b,b),1e-6),0.,1.),r=KA[i].w;vec3 c=a+b*t-p;float d=max(length(c),r*.8);o*=1.-.92*clamp(max(c.y,r*.35)/d*r*r/(d*d),0.,1.);}return 1.-o;}
void main(){int m=int(vc.x*255.+.5);vec3 n=normalize(wn),v=normalize(eye-wp);if(m==2){if(texture(TO,uv).r<.17)discard;}
 float lice=step(0.,dot(n,v));if(m==11&&lice<.5)discard;if(lice<.5&&m<10)n=-n;float per=pxw*(m==7?7.:6.);
 float nz=vn(vh*vec2(38.,140.)),nz2=vn(rp.xy*9.+rp.z*7.);
 if(m==8){float s=sh(3.),gore=step(.5,n.y);vec2 g=rp.xz;float bl=smoothstep(.0052,.0016,pxw),sr=smoothstep(.011,.004,pxw);
  float reb=.5+.5*cos(g.y*6.2832/.0125),kr2=.5+.5*cos(g.x*6.2832/.0125),tk=reb*kr2;vec2 dm=abs(fract(vec2(g.x+g.y,g.x-g.y)/.085)-.5);float ut=smoothstep(.035,.0,min(dm.x,dm.y));
  vec2 k=abs(g)-vec2(.39-.045,1.075-.045);float rub=.045-(length(max(k,0.))+min(max(k.x,k.y),0.));
  float obr=smoothstep(.020,.022,rub)*smoothstep(.0275,.0255,rub);
  float T=mix(.40,.86+.20*(tk-.45)*bl-.17*ut*sr*smoothstep(.030,.034,rub)+.05*(vn(g*7.)-.5)-.10*smoothstep(.010,.0,rub),gore);float dd=dodir(wp)*gore;T*=mix(.50,1.,s)*(1.-.78*smoothstep(.02,.95,dd));
  o0=vec4(clamp(T,0.,1.),obr*gore,0.,1.);o1=vec4(n.xy*.5+.5,length(eye-wp),9.);return;}
 if(m>=6&&m<10){float s=m==9?1.:sh(3.);float T=.14+.34*(dot(n,L)*.5+.5)+.58*max(dot(n,L),0.)*s;
  float ink=vc.y*(vc.y>.6&&m==7?.8:.55)+mix((1.-s)*.34,s*.13,kr)*step(.5,n.y)+(m==7&&n.y>.5?.62*smoothstep(.02,.95,dodir(wp))*(1.-kr):0.)+ln(vh.x+(vn(wp.xz*1.3+wp.y)-.5)*.03,per*1.1,.16+.3*vc.y)*(.07+.5*vc.y)*step(vc.y,.4);
  o0=vec4(clamp(1.-ink,0.,1.),0.,0.,1.);o1=vec4(n.xy*.5+.5,length(eye-wp),float(m)+1.);return;}
 float lum0=0.,alb0=.8,alb=.8,ao=1.,sjaj=0.,tr=0.;vec3 ng=n;
 if(m==0&&karta<.5&&rp.y>.80&&rp.y<1.057&&abs(rp.x)<.24)discard; // koža ispod pojasa ne smije probiti hlačice
 if(m==0){vec3 t=texture(TR,uv).rgb;vec2 q=(t.xy*255.-128.)/127.;float gl=mix(1.6,.46,smoothstep(1.555,1.625,rp.y))*(1.-.75*smoothstep(1.7130,1.7230,r0.y)*step(.05,rp.z))*(1.-.80*smoothstep(.017,.009,abs(r0.x))*smoothstep(1.700,1.710,r0.y)*step(.05,rp.z))*(1.-.70*smoothstep(1.680,1.688,r0.y)*smoothstep(1.7005,1.6970,r0.y)*step(.10,rp.z)*smoothstep(.050,.040,abs(r0.x)))*(1.+1.7*vht);vec3 k=vec3(q*gl,1.);n=normalize(okv(n,wp,uv)*k);
  float ud=(t.z-.5)*2.;float sr=(1.-smoothstep(.006,.030,abs(rp.x)))*smoothstep(1.02,1.06,rp.y)*(1.-smoothstep(1.50,1.56,rp.y));ao=1.-clamp(ud*(1.5+2.3*vht),0.,.68)*(1.-.55*sr)-clamp((vc.w-.5)*1.5,0.,.35)*(1.-.60*sr);ao+=clamp(-ud,0.,1.)*.12;
  alb=texture(TK,uv).r;alb=mix(alb,alb*alb*1.15,.35);float ko=smoothstep(.12,.7,vc.y);
  float dl=vn(rp.xy*vec2(900.,260.)+rp.z*700.);alb*=1.-ko*(.52+.34*dl);alb*=1.-vc.y*(1.-ko)*mix(1.,.30,smoothstep(1.565,1.600,rp.y))*(.35+.75*step(.45,vn(rp.xy*1500.+rp.z*1300.)));sjaj=1.-ko*.7;
  if(rp.y>1.56){alb0=mix(textureLod(TK,uv,4.5).r,textureLod(TK,uv,1.6).r,.62);alb0=mix(alb0,alb0*alb0*1.15,.35);alb=mix(alb,alb0*(1.-ko*(.52+.34*dl)),(.62*smoothstep(1.575,1.605,rp.y)+.32*smoothstep(1.7120,1.7240,r0.y)*step(.05,rp.z))*(1.-ko));vec3 rq=r0;float yl=r0.y;vec3 cl=crteLica(rq);float az=atan(rp.x,rp.z-.02),dl2=vn(vec2(az*980.,rp.y*1500.))*.6+vn(vec2(az*1500.+5.,rp.y*2300.))*.4;alb*=1.-cl.x*(1.-ko)*brada*(.30+.70*smoothstep(.36,.74,dl2));alb*=1.-cl.y*(rq.y>1.6388?.06:.12);if(bore>0.&&rp.z>.08){float bl=0.;for(int i=0;i<3;i++){float k=float(i),yc=1.7440+.0088*k+.0034*(vn(vec2(r0.x*62.+k*7.3,k*3.1))-.5)-.9*r0.x*r0.x,g=(yl-yc)/.00062;bl+=(exp(-g*g)-.45*exp(-(g+2.2)*(g+2.2)))*smoothstep(.050,.022,abs(r0.x-.006*(k-1.)))*(.35+.9*vn(vec2(r0.x*170.+k*5.,2.+k)));}alb*=1.-bore*.24*bl;}{float po=smoothstep(1.682,1.690,r0.y)*smoothstep(1.7010,1.6970,r0.y)*smoothstep(.048,.036,abs(r0.x))*step(.10,rp.z);ao=mix(ao,max(ao,1.),.65*po);}lum0=cl.y*smoothstep(1.6380,1.6400,rq.y);sjaj*=1.-.55*cl.x+.35*cl.y;
   float ce=smoothstep(1.7230,1.7330,r0.y)*step(.05,rp.z)*(1.-ko);ao=mix(ao,max(ao,.98),.85*ce);float X=abs(r0.x),pr=1.7163+.0016*smoothstep(.014,.030,X)-.0034*smoothstep(.034,.052,X);float ks=exp(-pow((yl-pr)/.0010,2.))*smoothstep(.012,.018,X)*smoothstep(.054,.044,X)*cl.z;ao*=1.-.20*ks;}
  if(karta<.5&&abs(rp.x)<.24){float pj=smoothstep(1.052,1.125,rp.y)+step(rp.y,1.0);pj=min(pj,1.);alb*=mix(.74,1.,pj);ao*=mix(.62,1.,pj);sjaj*=pj;} // sjena uz pojas
  // pripijene hlačice na karti mišića
  if(karta>.5){float hl=smoothstep(.783,.788,rp.y)*(1.-smoothstep(1.046,1.050,rp.y));float pr=smoothstep(.0,.05,rp.z)*(1.-smoothstep(.05,.10,abs(rp.x)));n=normalize(mix(n,ng,hl*max(.35,pr)));alb=mix(alb,.60-.16*smoothstep(1.022,1.026,rp.y)-.16*(1.-smoothstep(.792,.796,rp.y)),hl);ao=mix(ao,1.,hl*pr);sjaj*=1.-hl;}}
 else if(m==1){float fl=pk*smoothstep(-.035,.035,rp.z)*smoothstep(.0,.03,abs(rp.x));vec2 pp=prepona(rp);n=bump(n,wp,nabor(rp)+fl*pp.x);alb=mix(.27,.20,smoothstep(1.0325,1.0345,rp.y));alb*=.94+.10*vn(rp.xy*vec2(1400.,900.)+rp.z*1200.);ao=1.-clamp((vn(vec2(atan(rp.z,abs(rp.x)-.095)*2.6+rp.y*7.,rp.y*9.+atan(rp.z,abs(rp.x)-.095)))-.5)*-.5,0.,.3);ao*=1.-.45*fl*pp.y;
  float a=fwidth(rp.z)+1e-5;tr=(1.-smoothstep(.0125-a,.0125+a,abs(rp.z-.010)))*smoothstep(.55,.62,vc.w)*smoothstep(.085,.10,abs(rp.x))*lice*(1.-smoothstep(1.0325,1.0345,rp.y));}
 else if(m==3){alb=texture(TS,uv).r;alb=pow(alb,.8)*.98+.05;}
 else if(m==2){alb=.10;}
 else if(m==4){float st=rp.x<0.?-1.:1.;vec2 c=vec2(rp.x-st*(okoC.x-.0004),rp.y-(okoC.y-.0014));float d=length(c),k=atan(c.y,c.x);float sar=.16+.42*smoothstep(.0052,.0022,d)*(.45+1.1*vn(vec2(k*11.,d*500.)))+.10*smoothstep(.001,-.004,c.y);
  sar*=1.-.72*smoothstep(.0047,.0058,d);alb=mix(sar,.94-.16*smoothstep(.009,.0150,abs(c.x)),smoothstep(.0055,.0062,d));alb=mix(.015,alb,smoothstep(.0019,.0024,d));
  float kap=smoothstep(.0052,.0012,c.y+.55*c.x*c.x/.012);alb*=mix(.55,1.,kap);ao=.95;sjaj=.25;}
 else if(m>=10){alb=mix(uv.x*(m==10?.80:.62),uv.x*1.35,uv.y);ao=m==10?mix(.50,1.,smoothstep(0.,.55,uv.y)):.9;sjaj=m==10?.16+.38*smoothstep(1.700,1.785,rp.y):.10;}
 else{alb=1.-vc.y*1.05;alb=max(alb,.12);sjaj=.35;}
  float wl=0.,zn=0.,oz=0.;if(likT>.5&&(m==0||m==4)&&rp.y>1.56){vec3 t=texture(TL,vec2((atan(rp.x,rp.z-.03)/1.9198622+1.)*.5,(rp.y-1.555)/.28)).rgb;float vr=smoothstep(1.560,1.567,rp.y)*step(abs(atan(rp.x,rp.z-.03)),1.88);wl=m==4?1.:t.g*vr;zn=t.b*vr;alb=mix(alb,t.r,wl);ao=mix(ao,1.,wl);sjaj=mix(sjaj,.05,wl);n=normalize(mix(n,ng,wl));n=normalize(mix(n,v,wl*mix(.34,.80,smoothstep(1.,.55,length(vec2(rp.x/.036,(rp.y-1.628)/.017))))));lum0*=1.-wl;oz=smoothstep(1.,.78,length(vec2((abs(rp.x)-okoC.x)/.0205,(rp.y-okoC.y)/.0115)))*step(.06,rp.z);n=normalize(mix(n,v,oz));ng=normalize(mix(ng,v,oz));}else if(likT>.5&&m>=10)sjaj*=m==10?.35:.5;
 // svjetlo: jako bočno, meko odozgo, slab odsjaj od poda
 float s=sh(3.4),nl=dot(n,L),kl=smoothstep(-.12,1.,nl)*max(nl*.85+.15,0.);kl*=mix(.26,1.,s);
 vec3 L2=normalize(vec3(.85,.25,.35));float hem=.5+.5*n.y,nv=max(dot(n,v),0.),rub=pow(max(dot(n,L2),0.),2.2);
 vec3 hv=normalize(L+v);float sp1=pow(max(dot(n,hv),0.),26.)*.13+pow(max(dot(n,hv),0.),7.)*.07,sp2=pow(max(dot(n,normalize(L2+v)),0.),16.)*.07;
 float lum=alb*(.12+.33*hem*ao+.27*nv*ao+.16*rub*ao+.80*kl*mix(1.,ao,.7))+sjaj*(sp1*mix(.15,1.,s)+sp2)*ao;
 if(m==0){float lc=smoothstep(1.570,1.620,rp.y);lum=mix(lum,lum*.95+.075*alb,lc)+.055*lum0;}
 if(m==4&&likT<.5){float st=rp.x<0.?-1.:1.;vec2 q=vec2(rp.x-st*(okoC.x-.0004)+.0021,rp.y-okoC.y-.0004);lum=mix(lum,1.25,smoothstep(.00125,.00085,length(q)));lum+=.10*smoothstep(.0012,.0006,length(q+vec2(-.0040,.0040)));}
 lum*=mix(.72,1.,smoothstep(.0,.42,max(dot(ng,v),0.)));
 float val=pow(clamp(lum*1.10,0.,1.2),.84);val=val/(1.+.26*val*val)*1.13;val=mix(val,smoothstep(.02,.97,val),.42);
 {float d=clamp(1.-val,0.,1.),md=4.*d*(1.-d);vec2 hh=m==0?vh:vec2(rp.x+rp.z*.6-rp.y*.5,rp.y+rp.x*.5);float w=pxw*.85,p1=potezi(hh,w,.10),p2=potezi(vec2(hh.y+hh.x*.55,hh.x-hh.y*.3),w*1.1,.12);
  val-=(md+.10)*(p1-.5)*(m==0?.20*(1.-smoothstep(1.50,1.56,rp.y)*(.75-.40*wl*(1.-oz))):m==1?.24:.12)+smoothstep(.40,.80,d)*(p2-.5)*(m==0&&rp.y>1.54?.05+.05*wl*(1.-oz):.15);val=clamp(val,0.,1.);}
 val=mix(val,.80,tr*.8);
 float heat=0.,cr=1.;if(likT>.5){if(zn>.02){heat=.66*zn*smoothstep(.05,.16,alb)*(1.-smoothstep(.46,.60,alb));cr=.25;}}else if(m==4){float st=rp.x<0.?-1.:1.;float d=length(vec2(rp.x-st*(okoC.x-.0004),rp.y-(okoC.y-.0014)));heat=.86*smoothstep(.0060,.0050,d)*smoothstep(.0019,.0028,d)*(1.-smoothstep(.9,1.05,lum));cr=0.;}
 if(karta>.5&&m==0&&zn<.02){vec3 q=texture(TM,uv).rgb;float a=max(q.r,q.g);heat=smoothstep(.16,.42,a)*a;cr=step(q.g,q.r);float rub=smoothstep(.10,.28,a)*(1.-smoothstep(.28,.50,a));val*=1.-.30*rub;val=mix(val,1.,.10*(1.-heat)*(1.-wl));}
 if(kr>.001&&(m==10||m==0)){float kh=m==10?1.:smoothstep(.34,.22,alb)*smoothstep(1.625,1.655,rp.y)*max(smoothstep(1.712,1.722,rp.y),smoothstep(.055,.040,rp.z));val=mix(val,.17+1.05*val,kh*kr);} // kreda: kosa se odvaja od tamne podloge
 o0=vec4(val,heat,1.,cr);o1=vec4(ng.xy*.5+.5,length(eye-wp),float(m>=10?0:oz>.02?0:m)+1.);}`
const VQ=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`
const FC=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D A,B;uniform vec2 rs;uniform float dpr,sd,fade,prov,mpx,crt,kr;uniform vec3 papir,tinta,lik,crv,zel,struna;uniform vec4 okvir;${GLSL_N}
float ed(vec2 u,float r,out float sil){vec2 t=r/rs;vec4 c=texture(B,u);float e=0.,cov=0.;
 for(int i=0;i<8;i++){float a=float(i)*.3927+.1;vec2 q=vec2(cos(a),sin(a))*t;vec4 x=texture(B,u+q),y=texture(B,u-q);
  float zm=min(min(x.z,y.z),c.z);float dz=abs(x.z+y.z-2.*c.z)/max(zm,.1);float dn=length(x.xy-y.xy);
  float f=(x.w>6.5||y.w>6.5)?.5:1.;
  float k=max(smoothstep(.005,.016,dz)*f,smoothstep(.40,.85,dn)*.7*f);if(abs(x.w-y.w)>.5)k=max(k,.85*f);e+=k;
  cov+=step(x.w,6.5)+step(y.w,6.5);}
 cov/=16.;sil=1.-abs(2.*cov-1.);return smoothstep(.12,.62,e/8.);}
float potez(vec2 p,float a){float c=cos(a),s=sin(a);p=mat2(c,-s,s,c)*p;return vn(p*vec2(.16,1.25))*.6+vn(p*vec2(.30,2.6))*.4;}
// udubine i dodiri: koliko je okolina bliža oku od točke
float udub(vec2 u,vec4 b){float R=clamp(.075/mpx,3.,90.),o=0.,a=hs(gl_FragCoord.xy)*3.14;for(int i=0;i<8;i++){float t=sqrt((float(i)+.6)/8.),g=float(i)*2.4+a;vec2 q=vec2(cos(g),sin(g))*R*t*dpr/rs;float x=b.z-texture(B,u+q).z,y=b.z-texture(B,u-q).z;x=abs(x)>.22?0.:x;y=abs(y)>.22?0.:y;o+=smoothstep(.0015,.030,(x+y)*.5);}return o/8.;}
void main(){vec2 px=uv*rs/dpr;vec2 wob=vec2(vn(px*.035+sd),vn(px*.035+sd+37.))-.5;vec4 a0=texture(A,uv);vec2 u=uv+wob*mix(1.8,.5,a0.z)*dpr/rs;
 vec4 a=texture(A,u);float s1,s2;float tk=.7+.75*vn(px*.018+5.);float e=ed(u,.55*dpr,s1),e2=ed(u,.8*dpr*tk,s2);s2=smoothstep(.15,.85,s2);
 float gr=vn(px*1.15)*.5+vn(px*2.7)*.5,st=potez(px,.95),st2=potez(px+50.,-.5);
 float cn=clamp(st*.55+vn(px*.013+3.)*.55,0.,1.),lin=crt>.999?1.:smoothstep(cn*.50,cn*.50+.10,crt),sje=crt>.999?1.:smoothstep(.30+cn*.52,.42+cn*.52,crt),jf=max(clamp(a.z,0.,1.),s2);a.x=mix(1.,a.x,mix(1.,sje,clamp(a.z,0.,1.)));a.y*=sje;e*=mix(1.,lin,jf);s2*=lin;
 vec2 q=(uv-okvir.xy)/okvir.zw;float vg=length(q);float n=vn(px*.012)*.35+vn(px*.05)*.12;float V=1.-smoothstep(.62,1.0,vg+n-.2);
 float fig=clamp(a.z,0.,1.),f=mix(V*fade,1.,max(fig,s2));
 float mw=texture(B,u).w,mat=step(8.5,mw)*step(mw,9.5)*(1.-fig),mo=a.y;a.y*=1.-mat;float uo=(V+mat)*fade+a.z>.02?udub(uv,texture(B,uv)):0.;a.x*=1.-uo*mix(.45,.62,fig);float d=1.-a.x; // gustoća grafita: potezi i zrno papira najjači u srednjim tonovima
 float md=d*(1.-d)*4.;float ek=1.-.80*fig;float ink=d+md*((st-.5)*.26*ek+(gr-.5)*.22)+smoothstep(.45,.8,d)*(st2-.5)*.16*ek;ink=mix(d*(.72+.56*gr),ink,fig);ink=clamp(ink,0.,1.)*f;
 float E=mix(e*.80*(.8+.3*gr),max(e*.30,s2*.62*(.55+.6*vn(px*.03))),max(fig,s2));ink=max(ink,E*f);
 vec3 P=mix(papir,lik,fig);P*=1.-.04*(gr-.5);vec3 c=mix(P,tinta,ink*.97);
 if(kr>.001){float kf=clamp(pow(a.x,1.12)*(.90+.34*(gr-.5)+.16*(st-.5)),0.,1.),kc=mix(ink*.62,max(kf*1.02,E*.42),fig)*f;c=mix(c,mix(papir*mix(1.,.82,fig*f),tinta,clamp(kc,0.,1.)),kr);ink=mix(ink,1.-kf,kr*fig);}
 if(mat>.001){vec3 mb=struna*mix(.30,1.16,a.x)*(1.+.16*(st-.5)+.12*(gr-.5));mb=mix(mb,mix(struna,vec3(1),.62)*mix(.45,1.,a.x),mo*.75);mb=mix(mb,tinta*mix(1.,.35,kr),E*.55);c=mix(c,mb,mat*fade*(1.-smoothstep(1.05,1.45,vg)));}
 float eo=0.;for(int i=0;i<5;i++){vec2 q=i==0?vec2(0):vec2(i<3?float(i)*2.-3.:0.,i<3?0.:float(i)*2.-7.)/rs*dpr;float w=texture(B,u+q).w;eo=max(eo,step(4.5,w)*step(w,5.5));}eo=max(eo,step(.12,a.w)*step(a.w,.40)*step(.01,a.y));vec3 bo=mix(mix(zel,crv,step(.5,a.w)),vec3(.36,.62,.42),eo);float h=a.y*(.86+.28*st);c=mix(c,mix(bo,bo*.35,clamp(ink*.85,0.,1.)),clamp(h,0.,1.)*.86);
 float al=prov>.5?clamp(max(fig*smoothstep(0.,.5,crt),s2*E),0.,1.):1.;o=vec4(c*al,al);}`

function Mat4(){}
const M4={mul:(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];r[i*4+j]=s}return r},
  look:(e,t,u=[0,1,0])=>{const z=V3.norm(V3.sub(e,t)),x=V3.norm(V3.cross(u,z)),y=V3.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V3.dot(x,e),-V3.dot(y,e),-V3.dot(z,e),1])},
  persp:(f,a,n,z,ox=0,oy=0)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,-ox,-oy,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])},
  ortho:(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}

const NULA=new Float32Array(112)
function Crtac(canvas,T){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 nije dostupan')
  gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}return{p,u}}
  const ob=(T.oblik||[0,0]).map(v=>v.toFixed(5)),VSO=VS.replace('OBL_C',ob[0]).replace('OBL_J',ob[1]),pg=prog(VSO,FS),pd=prog(VSO,FS_D),pc=prog(VQ,FC)
  function mesh({P,N,BI,BW,C,H,I,U,ZI,Z1,Z2,ZL,R0}){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const at=(l,d,n,t,norm,int)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);int?gl.vertexAttribIPointer(l,n,t,0,0):gl.vertexAttribPointer(l,n,t,norm,0,0);return b}
    at(0,P,3,gl.FLOAT);at(1,N,3,gl.FLOAT);at(2,BI,4,gl.UNSIGNED_BYTE,false,true);at(3,BW,4,gl.UNSIGNED_BYTE,true);at(4,C,4,gl.UNSIGNED_BYTE,true);at(5,H,2,gl.FLOAT);at(11,R0||P,3,gl.FLOAT);if(U)at(7,U,2,gl.FLOAT);const nv=P.length/3;at(6,ZL||new Float32Array(nv),1,gl.FLOAT);at(8,ZI||new Uint8Array(nv*2),2,gl.UNSIGNED_BYTE,false,true);at(9,Z1||new Float32Array(nv*4),4,gl.FLOAT);at(10,Z2||new Float32Array(nv*4),4,gl.FLOAT)
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:I.length}}
  const body=mesh(spojiTelo(T)),body2=mesh(spojiTelo(T,[T.kartaKoza,...T.parts.filter(p=>/cipele|oko|obrve|kosa|dlake/.test(p.name))],'_k')),props={},ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0]);for(const k in T.rekviziti)props[k]=mesh(T.rekviziti[k])
  // mete
  const SM=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,SM);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)
  const sf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,SM,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
  const slika=(im,mip=true)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);return t}
  const TX=T.slike.map(i=>slika(i)),LIK=T.lik?slika(T.lik):null,ok=T.parts.find(p=>p.name=='oko').P;let oc=[0,0,0];{const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<ok.length;i+=3)for(let c=0;c<3;c++){const x=c?ok[i+c]:Math.abs(ok[i]);lo[c]=Math.min(lo[c],x);hi[c]=Math.max(hi[c],x)}oc=lo.map((x,i)=>(x+hi[i])/2)}
  let W=0,Hh=0,ta,tb,td,fb
  function size(w,h){if(w==W&&h==Hh)return;W=w;Hh=h;canvas.width=w;canvas.height=h;for(const t of[ta,tb])t&&gl.deleteTexture(t);td&&gl.deleteRenderbuffer(td);fb&&gl.deleteFramebuffer(fb)
    const tx=(f,flt)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,flt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,flt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
    ta=tx(gl.RGBA8,gl.LINEAR);tb=tx(gl.RGBA16F,gl.NEAREST);td=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,td);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h)
    fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ta,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,tb,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,td);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])}
  // kapsule za sjenu dodira: [kost, mirna točka] -> svijet
  const KAP=[];{const J=T.J,B=T.id,o=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z],k=(a,A,b,Bt,r)=>KAP.push([B[a],A,B[b],Bt,r]);for(const s of'LR'){for(let f=1;f<6;f++){const q=J['f'+f+'3'+s],w=J['f'+f+'2'+s];k('f'+f+'1'+s,J['f'+f+'1'+s],'f'+f+'3'+s,V3.add(q,V3.sub(q,w),.8),f==1?.010:.0085)}
    k('hand'+s,J['hand'+s],'f31'+s,J['f31'+s],.027);k('faA'+s,J['faA'+s],'hand'+s,J['hand'+s],.036);k('uaA'+s,J['uaA'+s],'faA'+s,J['faA'+s],.048);k('thB'+s,J['thA'+s],'shin'+s,J['shin'+s],.075);k('shin'+s,J['shin'+s],'foot'+s,J['foot'+s],.048);k('foot'+s,[J['foot'+s][0],.036,J['foot'+s][2]-.035],'toe'+s,[J['toe'+s][0],.030,J['toe'+s][2]+.055],.036)}
    k('pelvis',J.thAL.map((x,i)=>i?x:.05),'spB',J.spB,.100);k('spB',J.spB,'chest',J.neck,.112);k('neck',J.neck,'head',o(J.head,0,.09,.02),.088)}
  const KA=new Float32Array(100),KB=new Float32Array(100),tk=(m,i,p,O,j)=>{for(let r=0;r<3;r++)O[j*4+r]=m[i*12+r*4]*p[0]+m[i*12+r*4+1]*p[1]+m[i*12+r*4+2]*p[2]+m[i*12+r*4+3]}
  let TM=null;function misici(cv){if(TM)gl.deleteTexture(TM);TM=slika(cv)}
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
  // s: {mats, w,h,dpr, kam:{oko,cilj,fov,ox,oy}, rek:[[ime,mat12]], soba, karta, boje:{papir,tinta,lik,crv}, sjeme, okvir, prozirno}
  function crtaj(s){size(s.w,s.h);const L=V3.norm(s.svjetlo||[-.78,.86,.50]),c=s.kam,f=s.fokus||[0,.5,0]
    const VP=M4.mul(M4.persp(c.fov*D2,s.w/s.h,.3,40,c.ox||0,c.oy||0),M4.look(c.oko,c.cilj)),LP=M4.mul(M4.ortho(1.75,.1,9),M4.look(V3.add(f,L,4.5),f))
    const draw=(p,sha)=>{gl.uniformMatrix4fv(p.u.VP,false,sha?LP:VP);gl.uniformMatrix4fv(p.u.LP,false,LP);p.u.eye&&gl.uniform3fv(p.u.eye,c.oko)
      if(s.mats){gl.uniform4fv(p.u.M,s.mats);gl.uniform4fv(p.u.Z,s.zivo?s.zivo.Z:NULA);gl.uniform4fv(p.u.S,s.zivo?s.zivo.S:NULA.subarray(0,24));const tb=s.karta?body2:body;gl.bindVertexArray(tb.vao);gl.drawElements(gl.TRIANGLES,tb.n,gl.UNSIGNED_INT,0)}
      for(const[k,m]of s.rek||[]){const q=props[k];if(!q||(sha&&/soba|pod/.test(k)))continue;gl.uniform4fv(p.u.M,m||ID);gl.bindVertexArray(q.vao);gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_INT,0)}}
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,sf);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);gl.useProgram(pd.p);draw(pd,true);gl.disable(gl.POLYGON_OFFSET_FILL)
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,s.w,s.h);gl.clearBufferfv(gl.COLOR,0,[1,0,0,1]);gl.clearBufferfv(gl.COLOR,1,[.5,.5,30,20]);gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(pg.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,SM);gl.uniform1i(pg.u.SM,0);TX.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(pg.u[['TR','TK','TS','TO'][i]],i+1)});if(TM){gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,TM)}gl.uniform1i(pg.u.TM,7);gl.activeTexture(gl.TEXTURE0);gl.uniform3fv(pg.u.okoC,oc);gl.uniform1f(pg.u.brada,T.brada??.35);gl.uniform1f(pg.u.bore,T.bore??0);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,LIK);gl.uniform1i(pg.u.TL,5);gl.uniform1f(pg.u.likT,LIK?1:0);gl.activeTexture(gl.TEXTURE0);gl.uniform3fv(pg.u.L,L);gl.uniform1f(pg.u.karta,s.karta?1:0);gl.uniform1f(pg.u.kr,s.kreda||0);KA.fill(99);KB.fill(99);if(s.mats)KAP.forEach(([a,A,b,Bt,r],j)=>{tk(s.mats,a,A,KA,j);tk(s.mats,b,Bt,KB,j);KA[j*4+3]=r});else for(let j=0;j<25;j++)KA[j*4+3]=.01;gl.uniform4fv(pg.u.KA,KA);gl.uniform4fv(pg.u.KB,KB)
    gl.uniform1f(pg.u.pxw,2*V3.len(V3.sub(c.oko,c.cilj))*Math.tan(c.fov*D2/2)/s.h*s.dpr);draw(pg,false)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,s.w,s.h);gl.disable(gl.DEPTH_TEST);gl.useProgram(pc.p);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ta);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tb)
    gl.uniform1i(pc.u.A,0);gl.uniform1i(pc.u.B,1);gl.uniform2f(pc.u.rs,s.w,s.h);gl.uniform1f(pc.u.dpr,s.dpr);gl.uniform1f(pc.u.sd,s.sjeme||0);gl.uniform1f(pc.u.mpx,2*V3.len(V3.sub(c.oko,c.cilj))*Math.tan(c.fov*D2/2)/s.h*s.dpr);gl.uniform1f(pc.u.fade,s.fade??1);gl.uniform1f(pc.u.prov,s.prozirno?1:0);gl.uniform1f(pc.u.crt,s.crt??1);gl.uniform1f(pc.u.kr,s.kreda||0)
    const b=s.boje;gl.uniform3fv(pc.u.papir,hex(b.papir));gl.uniform3fv(pc.u.tinta,hex(b.tinta));gl.uniform3fv(pc.u.lik,hex(b.lik));gl.uniform3fv(pc.u.crv,hex(b.crv));gl.uniform3fv(pc.u.zel,hex(b.zel||'#1f9d4d'));gl.uniform3fv(pc.u.struna,hex(b.struna||'#5b86a3'));gl.uniform4fv(pc.u.okvir,s.okvir||[.5,.5,.75,.75])
    gl.drawArrays(gl.TRIANGLES,0,3)}
  return{crtaj,misici,canvas,gl}}

let SIR=22,KT=400,KL=170 // jačina udubina: široke, tijelo, lice
// spaja dijelove tijela u jedan mesh s bojama, udubinama i koordinatama šrafure
function spojiTelo(T,parts=T.parts,kljuc='_m'){if(T[kljuc])return T[kljuc];let nv=0,nt=0;for(const p of parts){nv+=p.P.length/3;nt+=p.F.length/4*6}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),BI=new Uint8Array(nv*4),BW=new Uint8Array(nv*4),C=new Uint8Array(nv*4),H=new Float32Array(nv*2),U=new Float32Array(nv*2),I=new Uint32Array(nt),Hg=new Uint8Array(nv).fill(255),Hw=new Float32Array(nv);const R0=new Float32Array(nv*3);let v=0,t=0
  const J=T.J,arm=T.bones.map(b=>/^(ua|fa|hand|f\d)/.test(b.n)?(b.n.endsWith('L')?1:-1):0),ud=V3.norm(V3.sub(J.handL,J.uaAL))
  const ds=V3.norm([-.28,1,.16]),dt=V3.norm([.62,.74,-.25]),a1=V3.norm(V3.add(ud,[0,.3,.35])),a2=V3.norm(V3.add(ud,[.2,.7,-.3]))
  for(const p of parts){const n=p.P.length/3,mat={koza:0,hlace:1,obrve:2,cipele:3,oko:4,kosa:10,dlake:11}[p.name];P.set(p.P,v*3);R0.set(p.P0||p.P,v*3);if(p.UV)U.set(p.UV,v*2);N.set(p.N,v*3);BI.set(p.BI,v*4);BW.set(p.BW,v*4)
    for(let i=0;i<n;i++){const x=p.P[i*3],y=p.P[i*3+1],z=p.P[i*3+2],s=x<0?-1:1;let wa=0;for(let k=0;k<4;k++)wa+=arm[p.BI[i*4+k]]?p.BW[i*4+k]/255:0
      const q=[x,y,z],r=[Math.abs(x)-J.uaAL[0],y-J.uaAL[1],z-J.uaAL[2]],b=V3.dot([0,J.uaAL[1],0],ds)
      H[(v+i)*2]=(1-wa)*V3.dot(q,ds)+wa*(V3.dot(r,a1)+b);H[(v+i)*2+1]=(1-wa)*V3.dot(q,dt)+wa*(V3.dot(r,a2)+b)
      let tint=0,ex=0;const nx=p.N[i*3],ny=p.N[i*3+1],nz=p.N[i*3+2]
      if(mat==0)tint=T.tonKoze?T.tonKoze(Math.abs((p.P0||p.P)[i*3]),(p.P0||p.P)[i*3+1],(p.P0||p.P)[i*3+2],nx*s,ny,nz):0
      if(mat==1){tint=.30;ex=Math.max(0,nx*s)}
      if(mat==4)tint=T.tonOka(Math.abs(x),y,z,nx*s,ny,nz)
      C[(v+i)*4]=mat;C[(v+i)*4+1]=tint*255;C[(v+i)*4+2]=Math.max(0,Math.min(255,127.5+(mat==0||mat==1?p.O[i]*(mat==0?(y>1.585?KL:KT):60):0)));C[(v+i)*4+3]=mat==0?Math.max(0,Math.min(255,127.5+p.S[i]*SIR)):ex*255
      }    for(let f=0;f<p.F.length;f+=4){const a=p.F[f]+v,b=p.F[f+1]+v,c=p.F[f+2]+v,d=p.F[f+3]+v;I[t++]=a;I[t++]=b;I[t++]=c;I[t++]=a;I[t++]=c;I[t++]=d}v+=n}
  const zi=new Uint8Array(nv*2),z1=new Float32Array(nv*4),z2=new Float32Array(nv*4),zl=new Float32Array(nv);if(typeof Misicje!='undefined'){let v=0;for(const p of parts){Misicje.tezine(T,p);zi.set(p.ZI,v*2);z1.set(p.Z1,v*4);z2.set(p.Z2,v*4);zl.set(p.ZL,v);v+=p.P.length/3}}
  return T[kljuc]={P,N,BI,BW,C,H,I,U,ZI:zi,Z1:z1,Z2:z2,ZL:zl,R0}}
