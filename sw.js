// Aplikacija radi i bez interneta. Oznaku verzije upisuje alati/objavi.sh.
const V='sok-88c5cd1323'
const F=['./','index.html','manifest.webmanifest','fontovi.css','stil.css','fontovi/tekst.woff2','fontovi/tekst-ext.woff2','fontovi/usko.woff2','fontovi/usko-ext.woff2','ikone/logo.js','ikone/pozadina.webp','ikone/znak.webp','ikone/ikona-32.png','ikone/ikona-180.png','ikone/ikona-192.png','ikone/ikona-512.png','teksture.js','model.js','telo.js','kostur.js','crtez.js','misici.js','pokreti.js','prostor.js','vjezbe.js','coach.js','puls.js','app.js']
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())))
// briše samo svoje stare verzije: na istoj adresi živi i druga aplikacija
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sok-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return
  e.respondWith(caches.open(V).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))})
