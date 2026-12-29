// Guarda o app para abrir mesmo com sinal ruim. Sempre tenta a internet primeiro.
const C='filas-orlando-5',BASE=['./','app.css','parques.js','arte.js','icones.js','mapa.js','base.js','telas.js','abas.js','app.js','letras/figtree.woff2'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('filas-orlando-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const fixo=/\/(letras|mapas)\//.test(u.pathname),guarda=r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r},velho=()=>caches.match(e.request,{ignoreSearch:true});
  if(fixo)return e.respondWith(velho().then(r=>r||fetch(e.request).then(guarda)));
  const rede=fetch(e.request,{cache:'no-cache'}).then(guarda);
  e.respondWith(Promise.race([rede,new Promise((_,n)=>setTimeout(n,4000))]).catch(()=>velho().then(r=>r||rede)))});
