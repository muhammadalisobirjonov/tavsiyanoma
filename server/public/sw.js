// Avval internetdan eng yangi nusxa olinadi, internet yo'q bo'lsa saqlangani ochiladi
const C='horeca-black-app';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','app.js','theme.js','manifest.webmanifest','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||new URL(r.url).pathname.startsWith('/api/'))return; // xodim ma'lumotlari qurilmada saqlanmaydi
  const page=r.mode==='navigate';
  e.respondWith(fetch(page?new Request(r.url,{cache:'no-cache'}):r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(page?'./':r,y)))}return x}).catch(()=>caches.match(page?'./':r).then(x=>x||Response.error())));
});
