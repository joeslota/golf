/* Keeps Joe's Caddie on the device so it opens with no signal.
   Online: gets the newest version. No signal, or slow: opens the saved one. */
const C="joes-caddie-v1",CORE=["./","./index.html","./apple-touch-icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  const saved=()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==="navigate"?caches.match("./index.html"):undefined));
  const net=fetch(r,{cache:"no-cache"}).then(async x=>{if(x.ok){const c=await caches.open(C);await c.put(r,x.clone())}return x});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await saved();
    if(!old)return net;
    return Promise.race([net.then(x=>x.ok?x:old).catch(()=>old),new Promise(k=>setTimeout(()=>k(old),3000))]);
  })());
});
