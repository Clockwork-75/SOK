// Trening na televizoru: aplikacija šalje što je na redu i koliko je ostalo, a televizor crta svoju sliku.
'use strict'
const Ekran=(()=>{
const LS=localStorage,adresa=(location.host+location.pathname).replace(/index\.html$/,'').replace(/\/$/,'')+'/tv',kratka=/^clockwork-75\.github\.io\/SOK\/tv$/.test(adresa)?'is.gd/soktv':'' // kratka adresa vodi na objavljenu stranicu
let kljuc=LS.getItem('sok.ekran'),posao=false,cekao=null,zadnji='',kad=0,gleda=true
async function zovi(put,t){const r=await fetch(Racun.API+put,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(t),signal:AbortSignal.timeout(6000)}),d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(d.greska||'Poslužitelj ne odgovara.'),{kod:r.status});return d}
async function povezi(kod){if(!/^\d{4}$/.test(kod))throw Error('Broj ima četiri znamenke.');let d;try{d=await zovi('/ekran/povezi',{kod})}catch(e){throw e.kod?e:Error('Nema veze s poslužiteljem.')}kljuc=d.kljuc;gleda=true;LS.setItem('sok.ekran',kljuc)}
function odspoji(){kljuc=null;LS.removeItem('sok.ekran')}
function prekini(){if(kljuc)zovi('/ekran/prekini',{kljuc}).catch(()=>{});odspoji()}
// šalje odmah kad se nešto promijeni, inače najviše svake dvije sekunde; stari zahtjev nikad ne stiže nakon novog
async function salji(st){if(!kljuc)return;const k=[st.id,st.i,st.stoji,st.kraj,st.s,st.zr,st.meta].join(),n=performance.now();if(k==zadnji&&n-kad<1900)return;zadnji=k;kad=n;cekao=st;if(posao)return;posao=true;try{while(cekao&&kljuc){const x=cekao,t0=performance.now();cekao=null;const r=await zovi('/ekran/stanje',{kljuc,st:x});gleda=r.gleda;if(performance.now()-t0>1500)break}}catch(e){if(e.kod==410)odspoji()}posao=false}
return{povezi,prekini,salji,adresa,kratka,pocni(){zadnji=''},spojen:()=>!!kljuc,opis:()=>kljuc?gleda?'Televizor je spojen':'Spojen, ali stranica na televizoru nije otvorena':'Slika i odbrojavanje na velikom zaslonu'}})()
