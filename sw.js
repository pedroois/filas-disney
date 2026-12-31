// Guarda o app no celular: abre na hora, mesmo com sinal ruim, e troca de versão sozinho e por inteiro.
const V='58',C='filas-orlando-'+V,LETRAS='filas-letras-1',
  CASCA=['./','app.css','parques.js','arte.js','icones.js','mapa.js','seta.js','base.js','telas.js','dirce.js','hora.js','roteiro.js','juntos.js','abas.js','lupa.js','app.js','mapas/liga.json'],
  RESTO=['epic','usf','ioa','mk','ep','hs','ak','sw'].flatMap(k=>[`dados/${k}.json`,`mapas/${k}.json`]),
  FONTES=['figtree','berkshire','caesar','comfortaa','federo','grenze','lilita','limelight','macondo','metamorphous','righteous','sansita'].map(f=>`letras/${f}.woff2`);
const pega=u=>fetch(`${u}?v=${V}`,{cache:'reload'}).then(r=>{if(!r.ok)throw Error(u);return r}); // a versão no endereço fura qualquer cópia velha no caminho
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(CASCA.map(async u=>c.put(u,await pega(u))))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(clients.claim()));
let enchendo;const enche=()=>enchendo??=(async()=>{const c=await caches.open(C),l=await caches.open(LETRAS);let falta=0;
  for(const u of RESTO)if(!await c.match(u))await pega(u).then(r=>c.put(u,r)).catch(()=>{falta=1});
  if(!falta)for(const x of await caches.keys())if(x.startsWith('filas-orlando-')&&x!==C)await caches.delete(x); // a versão anterior só sai quando os dados e mapas novos já estão guardados
  for(const u of FONTES)if(!await l.match(u))await l.add(u).catch(()=>{})})(); // o resto vem depois, sem atrapalhar a abertura
addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url),p=u.pathname;if(q.method!=='GET')return;
  if(u.origin!==location.origin){if(!enchendo)e.waitUntil(enche());return}
  if(p.endsWith('/sw.js'))return;
  const acha=(n,x=q)=>caches.open(n).then(c=>c.match(x,{ignoreSearch:true})),guarda=n=>r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(n).then(c=>c.put(u.origin+p,k)))}return r};
  if(q.mode==='navigate'&&/(\/|\.html)$/.test(p))return e.respondWith(acha(C,'./').then(r=>r||fetch(q)));
  if(/\.(js|css)$/.test(p))return e.respondWith(acha(C).then(r=>r||fetch(q)));
  if(/\/letras\//.test(p))return e.respondWith(acha(LETRAS).then(r=>r||fetch(q).then(guarda(LETRAS))));
  const velho=()=>caches.match(u.origin+p,{ignoreSearch:true}); // o da versão anterior, se o sinal caiu no meio da troca
  const logo=r=>Promise.race([r,new Promise((_,n)=>setTimeout(n,3000))]).catch(()=>acha(C).then(x=>x||velho()).then(x=>x||r)); // 3 s sem resposta: vale o que está guardado, nem que seja o da versão anterior
  if(/\/mapas\//.test(p))return e.respondWith(acha(C).then(r=>r||logo(fetch(q).then(guarda(C)))));
  e.respondWith(logo(fetch(q,{cache:'no-cache'}).then(guarda(C))))});
