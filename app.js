// Liga tudo: abre no parque do dia, atualiza sozinho e responde aos toques.
'use strict';
let hojeAberto=dia(),ocupado=false,tToast=0;
function toast(m,ms=4200){const a=$('#aviso');a.textContent=m;a.hidden=false;a.style.animation='none';a.offsetWidth;a.style.animation='';clearTimeout(tToast);tToast=setTimeout(()=>a.hidden=true,ms)}
function desenha(){
  if(!K)return;document.body.className=aba;$$('main>section').forEach(s=>s.classList.toggle('on',s.id==='t-'+aba));
  $('#tabs').innerHTML=[['filas','Filas'],['mapa','Mapa'],['roteiro','Roteiro'],['comer','Comer'],['hoje','Hoje']].map(([v,t])=>`<button data-tab="${v}" aria-pressed="${v===aba}">${sv({roteiro:'rota',comer:'garfo'}[v]||v,'')}${t}</button>`).join('');
  pinta();relogio();if(!D)return;O=D.R.map(estuda);filas();
  if(aba==='mapa')mapaK===K?pinos():mapa();else if(aba==='roteiro'){if(document.activeElement?.tagName!=='SELECT')roteiro()}else if(aba==='comer')comer();else if(aba==='hoje'){const a=$('#t-hoje details')?.open;hojeT();if(a&&$('#t-hoje details'))$('#t-hoje details').open=true}
  if($('#dlg').open&&$('#dlg').dataset.id&&!$('#dlg details')?.open){const y=$('#dlg').scrollTop,al=$('#alvo')?.textContent;ficha($('#dlg').dataset.id);if(al&&$('#alvo'))$('#alvo').textContent=al;$('#dlg').scrollTop=y}}
async function abre(k,meu){
  if(meu)ls.set('parque',{k,dia:dia()});else if(!plano(dia()))ls.set('parque',{k,dia:dia()});
  K=k;area='_';tudo=comT=lotT=false;comido=0;fil.t='';fil.e=0;O=[];D=DD[k]||null;L=LL[k]||null;const g=ls.get('vivo:'+k,null);if(!L&&g&&dia(g.at)===dia())L=g;$('#escolha').hidden=true;if($('#dlg').open)$('#dlg').close();$('#cartao').hidden=true;$('.md').style.bottom='';$('#msg').textContent='';
  $('#lista').innerHTML='';$('#areas').innerHTML='';$('#pick').hidden=true;desenha();
  if(!D){try{const j=prepara(DD[k]||await busca(`dados/${k}.json`),k);DD[k]=j}catch{return $('#msg').textContent='Não consegui abrir este parque. Veja o sinal e toque em atualizar.'}if(K!==k)return;D=DD[k]}
  desenha();atualiza()}
async function atualiza(tap){
  if(ocupado&&!tap)return;const k=K;if(!DD[k])return abre(k);ocupado=true;$('#go').classList.add('gira');agenda(k).then(()=>K===k&&desenha());
  try{await vivo(k);if(K!==k)return;caiu=false;$('#msg').textContent='';desenha();alertas();if(tap)toast('Tempos atualizados.',1800);historico(k).then(x=>x&&K===k&&desenha());tempo().then(x=>x&&desenha());setTimeout(()=>diasQueFaltam(k).then(n=>n&&K===k&&desenha()),2500)}
  catch{caiu=true;if(K===k)relogio();if(K===k)$('#msg').textContent=tap||!L?'Não consegui buscar os tempos. Veja o sinal e tente de novo.':''}
  finally{ocupado=false;if(K===k)$('#go').classList.remove('gira')}}
function alertas(){for(const id in avisos){const o=O.find(o=>o.id===id);if(!o||!o.on||o.w===null)continue;const v=avisos[id];if(v===0||o.w<=v){delete avisos[id];ls.set('avisos',avisos);toast(v===0?`${o.n} reabriu! Fila de ${o.w} min.`:`${o.n} chegou a ${o.w} min. Corre!`,12e3);navigator.vibrate?.([200,100,200]);break}}}
function brilha(b){const q=b.getBoundingClientRect();if(!q.width||matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<10;i++){const s=document.createElement('span'),a=i*Math.PI/5;s.className='sp';s.textContent='★';s.style.cssText=`left:${q.x+q.width/2-8}px;top:${q.y+q.height/2-12}px;--x:${Math.cos(a)*56}px;--y:${Math.sin(a)*56}px`;document.body.append(s);setTimeout(()=>s.remove(),750)}}
function carimba(id,b){if(fui.has(id)){fui.delete(id);delete fuiDia[id]}else{brilha(b);fui.add(id);fuiDia[id]=dia();ls.set('ult:'+K,{id,dia:dia()});if(avisos[id]!=null){delete avisos[id];ls.set('avisos',avisos)}}ls.set('jafui',[...fui]);ls.set('fuidia',fuiDia)}
async function manda(t){try{if(navigator.share)return await navigator.share({text:t})}catch(e){if(e?.name==='AbortError')return}try{await navigator.clipboard.writeText(t);toast('Copiado! Agora é só colar no grupo da família.')}catch{open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')}}
const topoM=()=>{$('main').scrollTop=0};
function vai(a){if(a!==aba){aba=a;tudo=comT=lotT=montando=false;comido=0;desenha();topoM()}else topoM();if(a==='mapa')posso().then(s=>s&&localiza(true));if(a==='comer'||a==='roteiro')posso().then(s=>s&&!eu&&localiza(true));if(a==='hoje'&&seg==='viagem')horarios()}
async function horarios(){const ks=[...new Set(Object.keys({...VIAGEM,...ls.get('plano',{})}).flatMap(d=>plano(d).ks))].filter(k=>!SS[k]);if(ks.length){await Promise.all(ks.map(agenda));if(aba==='hoje'&&seg==='viagem')desenha();if(K)reescolhe()}}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(e.target.id==='dlg')return $('#dlg').close();if(!b)return;const s=b.dataset,tem=x=>x in s,dlg=$('#dlg');
  if(b.id==='go')return atualiza(true);if(b.id==='troca'){escolha();return Promise.all(Object.keys(PARQUES).map(agenda)).then(()=>reescolhe())}
  if(tem('dirce'))return dirce(s.dirce);if(tem('piada'))return piada();if(tem('foto'))return fotoDirce();if(tem('trocad'))return escolha();
  if(tem('parque'))return abre(s.parque,true);if(tem('fecha'))return $('#escolha').hidden=true;if(tem('close'))return dlg.close();
  if(tem('area')){area=s.area;tudo=false;desenha();topoM();return $(`#areas [data-area="${area}"]`)?.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}
  if(tem('tab'))return vai(s.tab);if(tem('seg')){seg=s.seg;ls.set('seg',seg);desenha();topoM();if(seg==='viagem')horarios();return}
  if(tem('fil')){fil[s.fil]=!fil[s.fil];if(s.fil==='gui')ls.set('fgui',fil.gui);tudo=false;return desenha()}if(tem('tudo')){tudo=true;return filas()}if(tem('comt')){comT=true;return comer()}if(tem('lot')){lotT=true;return hojeT()}
  if(tem('did')){const dentroDlg=dlg.contains(b);carimba(s.did,b);if(dentroDlg)dlg.close();desenha();if(s.rot&&fui.has(s.did))toast('Boa! Roteiro refeito a partir daqui.',2500);else if(!dentroDlg&&aba==='filas')$(`.ck[data-did="${s.did}"]`)?.focus({preventScroll:true});return}
  if(tem('nomapa')){dlg.close();const c=D.C.find(c=>c.id===s.nomapa);cam=new Set([...cam,c?'c':D.by[s.nomapa]?'b':'s']);if(aba!=='mapa'){aba='mapa';desenha();await mapa()}else mapa();return cartao(s.nomapa)}
  if(tem('more')){if(!s.more)return;ficha(s.more);if(!dlg.open)dlg.showModal();return}
  if(tem('dia')){fichaDia(s.dia);dlg.showModal();const k=plano(s.dia).ks[0];if(k&&!SS[k])agenda(k).then(()=>dlg.open&&!dlg.dataset.id&&$('#p-d')?.dataset.d===s.dia&&fichaDia(s.dia));return}
  if(tem('av')){const a=$('#alvo');if(!a.hidden)a.textContent=lim(+a.textContent+ +s.av,5,240);return}
  if(tem('avisa')){if(avisos[s.avisa]!=null)delete avisos[s.avisa];else{avisos[s.avisa]=+$('#alvo').textContent;toast('Combinado! O aviso funciona com o app aberto na tela.')}ls.set('avisos',avisos);return desenha()}
  if(tem('cam')){cam.has(s.cam)?cam.delete(s.cam):cam.add(s.cam);ls.set('camadas',[...cam]);b.setAttribute('aria-pressed',cam.has(s.cam));return pinos()}
  if(tem('z')){if(s.z==='mais')Mapa.zoom(1.6);else if(s.z==='menos')Mapa.zoom(.625);else if(s.z==='tudo')Mapa.tudo(500,FOLGA);else{b.classList.add('on');if(await localiza()){if(dentro()){const[x,y]=Mapa.xy(eu.la,eu.lo);Mapa.voa(x,y,Math.max(1.8,Mapa.v.s),600)}else toast('Você está fora deste parque agora.')}else b.classList.remove('on')}return}
  if(tem('pino'))return cartao(s.pino);if(tem('cartao'))return cartao(null);if(tem('rota'))return caminho(s.rota);
  if(tem('sel')){const r=rotDados(),v=r.sel[s.sel]||0;if(v===2)delete r.sel[s.sel];else r.sel[s.sel]=v+1;delete r.auto;ls.set(rotK(),r);montando=true;return roteiro()}
  if(tem('limpa')){const r=rotDados();r.sel={};delete r.auto;ls.set(rotK(),r);montando=true;return roteiro()}if(tem('monta')){montando=false;roteiro();return topoM()}if(tem('escolhe')){montando=true;roteiro();return topoM()}
  if(tem('pausa')){const r=rotDados();r.pausa=r.pausa?0:1;ls.set(rotK(),r);return roteiro()}if(tem('comi')){comeu=comeu&&Date.now()-comeu<DIG*HR?0:Date.now();ls.set('comeu',comeu);return roteiro()}if(tem('manda'))return manda(textoRoteiro());
  if(tem('matheus'))return matheus();if(tem('com')){fcom=s.com;comT=false;comido=0;return comer()}if(tem('perto')){if(await localiza()){if(!dentro())toast('Você está fora deste parque agora.');comer()}return}
  if(tem('wc')){cam=new Set(['w']);aba='mapa';desenha();await mapa();if(await localiza()&&dentro()){const[x,y]=Mapa.xy(eu.la,eu.lo),m=Mapa.d.wc.map((p,i)=>[Math.hypot(p[0]-x,p[1]-y),i]).sort((a,b)=>a[0]-b[0])[0];if(m){cartao('wc'+m[1],1);caminho('wc'+m[1])}}return}
  if(tem('gui')){gui=lim(gui+ +s.gui,80,200);ls.set('gui',gui);$('#g-h').textContent=NF(gui/100)+' m';return desenha()}
  if(tem('sobre')){sobre();return dlg.showModal()}if(tem('app'))return manda(`Filas ao vivo dos parques de Orlando, com mapa e roteiro: ${location.origin+location.pathname}`);
  if(tem('par'))return});
document.addEventListener('change',e=>{const t=e.target,r=()=>rotDados();
  if(t.id==='s-o'){ordem=t.value;ls.set('aba',ordem)}else if(t.id==='s-t')fil.t=t.value;else if(t.id==='s-e')fil.e=+t.value;else if(t.id==='r-i'||t.id==='r-f'){const x=r();x[t.id==='r-i'?'ini':'fim']=t.id==='r-i'?t.value:+t.value;ls.set(rotK(),x)}
  else if(t.id==='p-d'){const p=ls.get('plano',{}),d=t.dataset.d;if(!t.value)delete p[d];else p[d]=t.value==='livre'?[]:t.value.split(',');ls.set('plano',p);if(d===dia())ls.set('parque',null);fichaDia(d);desenha();horarios();return}else return;
  tudo=false;t.blur();desenha()});
document.addEventListener('pointerdown',mira);document.addEventListener('pointermove',e=>e.target.closest?.('.gr')&&mira(e));
$('#dlg').addEventListener('close',()=>{$('#dlg').dataset.id=''});
function comeca(){hojeAberto=dia();const h=location.hash.slice(1);if(PARQUES[h]){history.replaceState(null,'',location.pathname+location.search);return abre(h,true)}const k=parqueDeHoje();if(k)return abre(k);escolha(true);tempo();Promise.all(Object.keys(PARQUES).map(agenda)).then(()=>!K&&escolha(true))}
const passou=()=>{if(dia()!==hojeAberto){aba='filas';for(const k in LL)delete LL[k];for(const k in HH)delete HH[k];for(const k in SS)delete SS[k];for(const k in DD)passado(DD[k]);K=null;comeca();return true}};
setInterval(()=>{if(document.hidden||passou()||!K)return;relogio();if(!L||Date.now()-L.at>9e4)atualiza()},15e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!passou()&&K&&(!L||Date.now()-L.at>45e3))atualiza()});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{Mapa.d&&Mapa.noite(escuro());desenha()});
let tR=0;addEventListener('resize',()=>{clearTimeout(tR);tR=setTimeout(desenha,150)});document.fonts?.ready.then(()=>desenha());
comeca();if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
