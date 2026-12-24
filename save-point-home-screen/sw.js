const SHELL='hq-shell-v1',FILES='hq-files',FONTS='hq-webfonts';
const PAGES=['./','index.html','manifest.json','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(PAGES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
const keep=async(name,req,res)=>{if(res.ok||res.type==='opaque')(await caches.open(name)).put(req,res.clone());return res};
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);if(req.method!=='GET')return;
// your uploaded pictures and fonts
if(url.href.startsWith(new URL('u/',self.registration.scope).href)){e.respondWith(caches.open(FILES).then(c=>c.match(url.href)).then(r=>r||new Response('',{status:404})));return}
if(/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>keep(FONTS,req,res))));return}
// the app itself: newest copy when online, saved copy when not
if(url.origin===location.origin)e.respondWith(fetch(req).then(res=>keep(SHELL,req,res)).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
