// Živi puls sa sata ili trake preko standardne Bluetooth usluge za puls (0x180D, 0x2A37).
// Ništa se ne šalje na internet: očitanja ostaju u ovom pregledniku.
'use strict'
const Puls={uredaj:null,bpm:0,kad:0,stanje:'nema',slusaci:[],rucnoPrekinut:false,
  podrzan(){return!!(navigator.bluetooth&&navigator.bluetooth.requestDevice)},
  svjez(){return this.stanje=='spojen'&&this.bpm>0&&performance.now()-this.kad<6000},
  javi(){for(const f of this.slusaci)f()},
  // prvi bajt su zastavice: bit 0 = 16-bitna vrijednost, bitovi 1-2 = dodir s kožom
  citaj(d){const z=d.getUint8(0),b=z&1?d.getUint16(1,true):d.getUint8(1);if((z&6)==4)return 0;return b>=25&&b<=240?b:0},
  async povezi(){this.rucnoPrekinut=false;const u=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]})
    if(this.uredaj!=u){this.uredaj=u;u.addEventListener('gattserverdisconnected',()=>this.pukla(u))}
    try{await this.spoji(u)}catch(e){this.stanje='nema';this.javi();throw e}},
  async spoji(u){this.stanje='spajam';this.javi();const s=await u.gatt.connect(),us=await s.getPrimaryService('heart_rate'),k=await us.getCharacteristic('heart_rate_measurement')
    k.addEventListener('characteristicvaluechanged',e=>{const b=this.citaj(e.target.value);if(b){this.bpm=b;this.kad=performance.now();this.javi()}});await k.startNotifications();this.stanje='spojen';this.javi()},
  async pukla(u){if(this.rucnoPrekinut||u!=this.uredaj||this.stanje=='trazim')return;this.stanje='trazim';this.javi()
    for(const c of[1,2,4,8,15,30,30,30]){await new Promise(r=>setTimeout(r,c*1000));if(this.rucnoPrekinut||u!=this.uredaj)return;try{await this.spoji(u);return}catch{this.stanje='trazim';this.javi()}}
    this.stanje='nema';this.javi()},
  prekini(){this.rucnoPrekinut=true;this.stanje='nema';this.bpm=0;try{this.uredaj?.gatt.disconnect()}catch{}this.uredaj=null;this.javi()}}
