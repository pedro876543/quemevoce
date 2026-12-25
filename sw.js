// Guarda o site no aparelho para abrir sem internet
const CACHE="quem-e-voce-6eb4ebdbc5";
const ARQUIVOS=["./","manifest.json","icone.png","figtree-500.woff2","figtree-700.woff2","figtree-900.woff2"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS.map(a=>new Request(a,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("quem-e-voce-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;
  if(r.mode==="navigate"&&(u.pathname==="/"||u.pathname==="/index.html")){
    // com internet, sempre a versão mais nova; sem internet ou rede lenta (3 s), a guardada
    e.respondWith((async()=>{
      const rede=fetch(r).then(x=>{if(!x.ok)throw 0;const c=x.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put("./",c)));return x});
      rede.catch(()=>{});
      try{return await Promise.race([rede,new Promise((_,no)=>setTimeout(no,3000))])}
      catch(_){return await caches.match("./")||rede}
    })());
    return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(x=>x||fetch(r)));
});
