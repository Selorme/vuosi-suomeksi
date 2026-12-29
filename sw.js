/* Keeps the game on the phone. The game itself is stored at once; sounds are stored as you use them, or all together from Settings. */
const V='vs-8fc8e6ca',A='vs-audio-369fd3d6';
const CORE=["./", "index.html", "data.json", "icons.json", "people.json", "ocean.json", "audio/index.json", "manifest.webmanifest", "icon-192.png", "icon-512.png", "js/core.js", "js/extras.js", "js/fin.js", "js/people.js", "js/play.js", "js/sculpt.js", "js/shape.js", "js/three.min.js", "js/town.js", "js/ui.js", "js/world.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vs-')&&x!==V&&x!==A).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  const own=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!own&&!font)return;
  e.respondWith((async()=>{const hit=await caches.match(e.request,{ignoreSearch:own});if(hit)return hit;
    const r=await fetch(e.request);if(r.status===200||r.type==='opaque'){const c=await caches.open(u.pathname.endsWith('.mp3')?A:V);c.put(e.request,r.clone())}return r})())});
