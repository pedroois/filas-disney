// Guarda o app para abrir mesmo com sinal ruim. Sempre tenta a internet primeiro.
const C='filas-orlando-10',BASE=['./','app.css','parques.js','arte.js','icones.js','mapa.js','base.js','telas.js','dirce.js','hora.js','roteiro.js','abas.js','app.js','letras/figtree.woff2'],
  RESTO=[...['epic','usf','ioa','mk','ep','hs','ak','sw'].flatMap(k=>[`dados/${k}.json`,`mapas/${k}.json`]),'letras/berkshire.woff2','letras/caesar.woff2','letras/comfortaa.woff2','letras/federo.woff2','letras/grenze.woff2','letras/lilita.woff2','letras/limelight.woff2','letras/macondo.woff2','letras/metamorphous.woff2','letras/righteous.woff2','letras/sansita.woff2'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(BASE).then(()=>Promise.all(RESTO.map(u=>c.add(u).catch(()=>{}))))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('filas-orlando-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const fixo=/\/(letras|mapas)\//.test(u.pathname),guarda=r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r},velho=()=>caches.match(e.request,{ignoreSearch:true});
  if(fixo)return e.respondWith(velho().then(r=>r||fetch(e.request).then(guarda)));
  const rede=fetch(e.request,{cache:'no-cache'}).then(guarda);
  e.respondWith(Promise.race([rede,new Promise((_,n)=>setTimeout(n,3000))]).catch(()=>velho().then(r=>r||rede)))});
