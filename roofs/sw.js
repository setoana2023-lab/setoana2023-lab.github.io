// يحفظ ملفات التطبيق على الجهاز ليفتح دون إنترنت. لا يحفظ أي بيانات أو صور من الخادم.
const C='roofs-v10';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','style.css','supabase.js','morphdom.js','config.js','lang.js','core.js','field.js','boss.js','report.js','archive.js','actions.js','manifest.json','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('roofs-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),own=u.href.startsWith(self.registration.scope),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(e.request.method!=='GET'||!(own||font))return;
 const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
 e.respondWith(caches.match(e.request,{ignoreSearch:own}).then(hit=>!hit?net:font?(net.catch(()=>{}),hit):Promise.race([net,new Promise(r=>setTimeout(()=>r(hit),3000))]).catch(()=>hit)))});
