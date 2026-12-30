// Liga tudo: abre no parque do dia, atualiza sozinho e responde aos toques.
'use strict';
let toque2=[-1e4,0,0],fecha2=false; // hora e lugar do toque que fechou a ficha (ou tirou um brinquedo): o segundo toque de um toque duplo não aperta o que apareceu embaixo do dedo
document.addEventListener('click',e=>{if(e.isTrusted&&quando(e)-toque2[0]<500&&Math.hypot(e.clientX-toque2[1],e.clientY-toque2[2])<40)return e.stopImmediatePropagation();fecha2=$('#dlg').open||!!e.target.closest?.('[data-naoq]')},true);
const quando=e=>Math.abs(e.timeStamp-performance.now())<3e3?e.timeStamp:performance.now(); // a hora do toque de verdade, não a hora em que o celular conseguiu atender
let hojeAberto=dia(),ocupado=false,nPed=0,tToast=0,mudo=-1e9; // até a hora "mudo", o segundo toque de um toque duplo não faz nada
if(/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)$('meta[name=viewport]').content+=',maximum-scale=1'; // só no iPhone, onde o zoom com os dedos continua funcionando
function toast(m,ms=4200){const a=$('#aviso');a.textContent=m;a.hidden=false;if(a.showPopover){a.popover='manual';if(a.matches(':popover-open'))a.hidePopover();a.showPopover()}a.style.animation='none';a.offsetWidth;a.style.animation='';clearTimeout(tToast);a.onclick=()=>{if(a.popover&&a.matches(':popover-open'))a.hidePopover();a.hidden=true};tToast=setTimeout(a.onclick,ms)} // ele cobre os botões do topo: um toque nele fecha
function desenha(){
  if(!K)return;ajustaK();descansa();document.body.className=aba+(K==='uni'?' uni':'');$$('main>section').forEach(s=>s.classList.toggle('on',s.id==='t-'+aba));
  $('#tabs').innerHTML=[['filas','Filas'],['mapa','Mapa'],['roteiro','Cronograma'],['comer','Comer'],['hoje','Hoje']].map(([v,t])=>`<button data-tab="${v}" aria-pressed="${v===aba}">${sv({roteiro:'rota',comer:'garfo'}[v]||v,'')}${t}</button>`).join('');
  pinta();relogio();if(!D)return;O=D.R.map(estuda);filas();
  if(aba==='mapa'&&deu&&!vigia)localiza(true);if(aba==='mapa'){if(mapaK!==K)mapa();else if(emRumo()&&$('#cartao').hidden)guia();else{pinos();dizGuia()}}else if(aba==='roteiro'){if(document.activeElement?.tagName!=='SELECT')roteiro()}else if(aba==='comer')comer();else if(aba==='hoje'){const a=$('#t-hoje details')?.open;hojeT();if(a&&$('#t-hoje details'))$('#t-hoje details').open=true}
  if($('#dlg').open&&$('#dlg').dataset.id&&!$('#dlg details')?.open){const y=$('#dlg').scrollTop,al=$('#alvo')?.dataset.v;ficha($('#dlg').dataset.id);const z=$('#alvo');if(al&&z&&(al==='0')===z.hidden){z.dataset.v=al;z.textContent=tm(+al)}$('#dlg').scrollTop=y}}
async function abre(k,meu){
  if(k==='uni')return abreJ(meu);todos=false;
  if(meu)ls.set('parque',{k,dia:dia()});else if(!plano(dia()))ls.set('parque',{k,dia:dia()});
  K=k;plan=null;area='_';tudo=comT=lotT=false;comido=0;fil.t='';fil.e=0;O=[];D=DD[k]||null;L=LL[k]||null;const g=ls.get('vivo:'+k,null);if(!L&&g&&dia(g.at)===dia())L=g;$('#escolha').hidden=true;if($('#dlg').open)$('#dlg').close();$('#cartao').hidden=true;$('#msg').textContent='';
  $('#lista').innerHTML='';$('#areas').innerHTML='';$('#pick').hidden=true;desenha();
  if(!D){try{const j=prepara(DD[k]||await busca(`dados/${k}.json`),k);DD[k]=j}catch{return $('#msg').textContent='Não consegui abrir este parque. Veja o sinal e toque em atualizar.'}if(K!==k)return;D=DD[k]}
  desenha();atualiza()}
async function atualiza(tap){
  if(tap&&novaVersao)return renova();
  if(ocupado&&!tap)return;const k=K,j=k==='uni';if(!DD[k])return abre(k);const n=++nPed,t0=Date.now();ocupado=true;$('#go').classList.add('gira');(j?Promise.all(GRUPO.map(agenda)):agenda(k)).then(()=>K===k&&desenha());
  if(deu&&!vigia&&velho())localiza(true);
  try{await(j?vivoJ():vivo(k));if(K!==k)return;caiu=false;$('#msg').textContent=avisoJ();desenha();alertas();for(const ou of Object.keys(DD).filter(x=>x!==k&&!(j&&GRUPO.includes(x))&&Object.keys(avisos).some(i=>DD[x].by[i])))vivo(ou).then(alertas,()=>{});if(tap)toast('Tempos atualizados.',1800);(j?emCada(historico):historico(k)).then(x=>x&&K===k&&desenha());tempo().then(x=>x&&desenha());const pd=x=>plano(x)?.ks||[],hj=pd(dia());emDia([...new Set([...(j?GRUPO:[k]),...(hj.includes(k)?hj:[]),...(fechado()?pd(dia(Date.now()+24*HR)):[])])])}
  catch{if(L?.at>t0||!tap&&(n!==nPed||L&&Date.now()-L.at<3e4))return; // chegaram filas depois deste pedido, ou já saiu outro: a falha deste não diz nada
    caiu=true;if(K===k)relogio();if(K===k)$('#msg').textContent=tap||!L?'Não consegui buscar os tempos. Veja o sinal e tente de novo.':''}
  finally{ocupado=false;if(K===k)$('#go').classList.remove('gira');else if(DD[K])atualiza()}}
const achaR=id=>{const o=O.find(o=>o.id===id);if(o)return o;for(const x in DD)if(x!==K&&DD[x].by[id]&&LL[x]){const q=LL[x].q[id];return q&&{...DD[x].by[id],w:q.w,on:q.s==='OPERATING'}}};
function alertas(){for(const id in avisos){const o=achaR(id);if(!o||!o.on)continue;const v=avisos[id];if(o.w===null&&v!==0)continue;if(v===0||o.w<=v){delete avisos[id];ls.set('avisos',avisos);toast(v===0?`${o.n} reabriu! ${o.w===null?'Ainda sem tempo de fila.':`Fila de ${tm(o.w)}.`}`:`${o.n} chegou a ${tm(o.w)}. Corre!`,12e3);navigator.vibrate?.([200,100,200]);desenha();break}}}
function brilha(b){const q=b.getBoundingClientRect();if(!q.width||matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<10;i++){const s=document.createElement('span'),a=i*Math.PI/5;s.className='sp';s.textContent='★';s.style.cssText=`left:${q.x+q.width/2-8}px;top:${q.y+q.height/2-12}px;--x:${Math.cos(a)*56}px;--y:${Math.sin(a)*56}px`;document.body.append(s);setTimeout(()=>s.remove(),750)}}
const eraNao=new Set,antesDe={},antesFui={}; // para devolver tudo como estava quando a pessoa desfaz
function carimba(id,b){vezC++;const kd=donoR(id);if(feito(id)){if(eraNao.delete(id))naoQuero(id,true);if(id in antesFui){fuiDia[id]=antesFui[id];delete antesFui[id]}else{fui.delete(id);delete fuiDia[id]}if(ls.get('ult:'+kd,{})?.id===id)ls.set('ult:'+kd,null);let o=ls.get('onde',null);while(o?.id&&!feito(o.id))o=o.antes;ls.set('onde',o||null);if(ls.get('inicio',null)?.id===id&&!DD[kd]?.R.some(r=>feito(r.id)))ls.set('inicio',null)}else{if(b)brilha(b);if(agoraR?.id===id)poeAgora(null);if(rumo?.id===id){fimRumo();if(mapaK===K)cartao(null)}if(!quer(id)){eraNao.add(id);naoQuero(id,false)}if(fui.has(id))antesFui[id]=fuiDia[id];fui.add(id);fuiDia[id]=dia();const al=b?.closest('.pp')&&!plano(dia())?.ks.includes(kd);if(!al&&ls.get('inicio',null)?.dia!==dia())ls.set('inicio',{dia:dia(),k:kd,h:hora(Date.now()),id});if(b&&!al){ls.set('ult:'+kd,{id,dia:dia()});if(GRUPO.includes(kd)){const a=ls.get('onde',null);ls.set('onde',{k:kd,dia:dia(),at:Date.now(),id,antes:a?.dia===dia()?a:null})}}if(avisos[id]!=null){delete avisos[id];ls.set('avisos',avisos)}}ls.set('jafui',[...fui]);ls.set('fuidia',fuiDia)}
function naoQuero(id,nao,volta){ // tira do cronograma (ou devolve) e desfaz o que estava combinado com esse brinquedo
  if(nao)antesDe[id]=antesR&&{...antesR};else if(volta&&id in antesDe){antesR=antesDe[id];delete antesDe[id]}
  if(nao){vezC++;naoQ.add(id);if(agoraR?.id===id)poeAgora(null);if(rumo?.id===id){fimRumo();if(mapaK===K)cartao(null)}if(avisos[id]!=null){delete avisos[id];ls.set('avisos',avisos)}}else naoQ.delete(id);ls.set('naoquero',[...naoQ])}
async function manda(t){try{if(navigator.share)return await navigator.share({text:t})}catch(e){if(e?.name==='AbortError')return}try{await navigator.clipboard.writeText(t);toast('Copiado! Agora é só colar no grupo da família.')}catch{open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')}}
const topoM=()=>{$('main').scrollTop=0};
function vai(a){if(a==='roteiro'){diaR=modoR=parteR=parqR='';marcando=null;montando=comendo=false}if(a!==aba){aba=a;tudo=comT=lotT=montando=false;comido=0;desenha();topoM()}else{topoM();if(a==='roteiro')roteiro()}if(a==='mapa')posso().then(s=>s&&localiza(true));if(a==='comer'||a==='roteiro')posso().then(s=>s&&velho()&&localiza(true));if(a==='hoje'&&seg==='viagem')horarios()}
async function horarios(){const ks=[...new Set(Object.keys({...VIAGEM,...ls.get('plano',{})}).filter(d=>d>=dia()).flatMap(d=>plano(d).ks))].filter(k=>!SS[k]||!DD[k]);if(ks.length){await Promise.all(ks.flatMap(k=>[agenda(k),carrega(k)]));if(aba==='hoje'&&seg==='viagem')desenha();if(K)reescolhe()}}
const abreF=()=>{const d=$('#dlg');if(!d.open)d.showModal();d.scrollTop=0}; // toda ficha abre no começo (com ela ainda fechada, o scrollTop=0 não vale)
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(quando(e)<mudo)return;if(e.target.id==='dlg')return $('#dlg').close();if(!b)return;const s=b.dataset,tem=x=>x in s,dlg=$('#dlg');
  if(b.id==='go')return atualiza(true);if(b.id==='troca'){escolha();return Promise.all(Object.keys(PARQUES).map(agenda)).then(()=>reescolhe())}
  if(tem('dirce'))return dirce(s.dirce);if(tem('piada'))return piada();if(tem('foto'))return fotoDirce();if(tem('trocad'))return escolha();
  if(tem('parque'))return abre(s.parque,true);if(tem('passa'))return vaiPara(s.passa,!!plan?.ja);if(tem('junto')){if(aba==='roteiro'){diaR=parteR=parqR='';marcando=null;montando=comendo=false}return s.junto!=='uni'&&todos&&umSo()?vaiPara(s.junto):s.junto===K?topoM():abre(s.junto,true)}if(tem('fecha'))return $('#escolha').hidden=true;if(tem('close'))return dlg.close();
  if(tem('area')){area=s.area;tudo=false;desenha();topoM();return $(`#areas [data-area="${area}"]`)?.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}
  if(tem('tab'))return vai(s.tab);if(tem('seg')){seg=s.seg;ls.set('seg',seg);desenha();topoM();if(seg==='viagem')horarios();return}
  if(tem('fil')){fil[s.fil]=!fil[s.fil];if(s.fil==='gui')ls.set('fgui',fil.gui);tudo=false;return desenha()}if(tem('tudo')){tudo=true;return filas()}if(tem('comt')){comT=true;return comer()}if(tem('lot')){lotT=true;return hojeT()}
  if(tem('did')){const dentroDlg=dlg.contains(b);carimba(s.did,b);if(dentroDlg)dlg.close();desenha();if(s.rot&&feito(s.did))toast('Boa! O resto do dia se ajustou.',2500);else if(!dentroDlg&&aba==='filas')$(`.ck[data-did="${s.did}"]`)?.focus({preventScroll:true});return}
  if(tem('naoq')){const id=s.naoq,nao=quer(id),n=Object.values(DD).map(j=>j.by[id]).find(Boolean)?.n||'O brinquedo';naoQuero(id,nao,!nao);if(dlg.open)dlg.close();desenha();return toast(nao?`${n} fica fora do cronograma.`:`${n} pode entrar no cronograma de novo.`,3e3)}
  if(tem('nomapa')){dlg.close();const c=D.C.find(c=>c.id===s.nomapa);if(K==='uni'){baseJ=donoJ(s.nomapa);s.nomapa=s.nomapa.split('@')[0]}cam=new Set(s.nomapa[0]==='*'?['c',s.nomapa.slice(0,2)]:[...cam,c?'c':D.by[s.nomapa]?'b':'s']);if(aba!=='mapa'){aba='mapa';desenha();await mapa()}else mapa();return cartao(s.nomapa)}
  if(tem('semlugar'))return toast('Não achamos o ponto exato deste quiosque. Procure o nome no mapa oficial do parque.');
  if(tem('gmapa')){if(K==='uni'){const g=gostos(s.gmapa).filter(g=>g.la),o=ondeJ();baseJ=g.some(x=>x.k===o)?o:g[0]?.k||o}cam=new Set(['c','*'+s.gmapa]);aba='mapa';desenha();await mapa();Mapa.mexe();return Mapa.cabe(gostos(s.gmapa).filter(g=>g.la).map(g=>Mapa.xy(g.la,g.lo)),500,folgaG())}
  if(tem('more')){if(!s.more)return;ficha(s.more);abreF();return}
  if(tem('dia')){fichaDia(s.dia);abreF();const ks=plano(s.dia).ks;if(ks.some(k=>!SS[k]||!DD[k]))Promise.all(ks.flatMap(k=>[agenda(k),carrega(k)])).then(()=>dlg.open&&!dlg.dataset.id&&$('#p-d')?.dataset.d===s.dia&&fichaDia(s.dia));return}
  if(tem('diar')){if(dlg.open)dlg.close();diaR=s.diar;modoR='melhor';parteR=parqR='';montando=false;if(aba!=='roteiro'){aba='roteiro';desenha()}else roteiro();topoM();return $(`.dias [data-diar="${diaR}"]`)?.scrollIntoView({inline:'center',block:'nearest'})}
  if(tem('av')){const a=$('#alvo'),id=dlg.dataset.id;if(!a.hidden){const v=a.dataset.v=lim(+a.dataset.v+ +s.av,5,240);a.textContent=tm(v);if(avisos[id]>0){avisos[id]=v;ls.set('avisos',avisos)}}return}
  if(tem('avisa')){if(b.classList.contains('on'))delete avisos[s.avisa];else{avisos[s.avisa]=+$('#alvo').dataset.v;toast('Combinado! O aviso funciona com o app aberto na tela.')}ls.set('avisos',avisos);ls.set('avdia',dia());return desenha()}
  if(tem('cam')){cam.has(s.cam)?cam.delete(s.cam):cam.add(s.cam);if(s.cam==='c'){cam.delete('*p');cam.delete('*c')}ls.set('camadas',[...cam].filter(x=>x[0]!=='*'));b.setAttribute('aria-pressed',cam.has(s.cam));sub();return pinos()}
  if(tem('so')){const x='*'+s.so,on=cam.has(x);cam.delete('*p');cam.delete('*c');if(!on)cam.add(x);if($('#cartao').hidden===false)cartao(null);sub();pinos();if(!on)Mapa.mexe();return on||Mapa.cabe(gostos(s.so).filter(g=>g.la).map(g=>Mapa.xy(g.la,g.lo)),500,folgaG())}
  if(tem('z')){if(s.z!=='eu'&&!(rumo?.cola&&Mapa.dedo<=rumo.cola&&s.z!=='tudo'))Mapa.mexe();if(s.z==='mais')Mapa.zoom(1.6);else if(s.z==='menos')Mapa.zoom(.625);else if(s.z==='tudo')Mapa.tudo(500,FOLGA);else{b.classList.add('on');if(await aqui()){if(dentro()){const[x,y]=Mapa.xy(eu.la,eu.lo);Mapa.voa(x,y,Math.max(1.8,Mapa.v.s),600);if(emRumo())rumo.cola=Date.now()}else toast('Você está fora deste parque agora.')}else b.classList.remove('on')}return}
  if(tem('pino'))return cartao(s.pino);if(tem('cartao')){vezC++;return cartao(null)}if(tem('rota')){mudo=performance.now()+400;return caminho(s.rota)}if(tem('para')){mudo=performance.now()+400;vezC++;fimRumo();return cartao(null)}
  const rb=diaR?plano(diaR).ks[0]:plan?.A||K,rk=()=>parqR||rb,rd=diaR||dia(),ja_=!!plan?.ja&&!diaR,grava=(r,k=rk())=>ls.set(rotK(k,rd,ja_),r);
  if(tem('sel')){const nq=!quer(s.sel);if(nq)naoQuero(s.sel,false);const r=rotDados(rk(),rd,ja_),v=nq?0:r.sel[s.sel]||0;if(v===2)delete r.sel[s.sel];else r.sel[s.sel]=v+1;delete r.auto;grava(r);montando=true;return roteiro()}
  if(tem('limpa')){const r=rotDados(rk(),rd,ja_);r.sel={};delete r.auto;grava(r);montando=true;return roteiro()}if(tem('monta')){montando=false;parqR='';roteiro();return topoM()}if(tem('escolhe')){montando=true;parqR='';roteiro();return topoM()}
  if(tem('qual')){parqR=s.qual;return roteiro()}if(tem('op')){const r=rotDados(rb,rd,ja_);r[s.op]=r[s.op]?0:1;grava(r,rb);return roteiro()}if(tem('entrou')){entrou=dia();ls.set('entrou',entrou);if(aba==='roteiro')modoR='adapta';desenha();return topoM()}if(tem('comendo')){comendo=!comendo;return roteiro()}if(tem('comi')){const n=hora(Date.now());comeu=s.comi==='x'?0:Date.now()-(s.comi==='100'&&n>17&&n<19?(n-13.5)*60:s.comi)*6e4;ls.set('comeu',comeu);comendo=false;return desenha()}
  if(tem('modo')){modoR=s.modo;diaR=parteR=parqR='';marcando=null;montando=comendo=false;roteiro();return topoM()}if(tem('parte')){parteR=s.parte;roteiro();return topoM()}
  if(tem('marcando')){marcando=true;roteiro();return topoM()}if(tem('marca')){marcando=true;carimba(s.marca);O=D.R.map(estuda);return roteiro()}if(tem('refaz')){marcando=false;ls.set('semfeito',dia());desenha();return topoM()}
  if(tem('agora')){if(!quer(s.agora))naoQuero(s.agora,false);poeAgora(agoraR?.id===s.agora?null:{id:s.agora,k:donoR(s.agora),at:Date.now()});dlg.close();if(todos)baseJ=donoR(s.agora);if(aba!=='roteiro')vai('roteiro');modoR='adapta';diaR=parteR='';marcando=false;roteiro();topoM();return toast(agoraR?'Combinado! O resto do dia se ajustou.':'Certo, voltamos ao melhor plano.',2500)}if(tem('mini')){const[k,id]=s.mini.split('|');mini(k,id);return abreF()}
 if(tem('manda'))return manda(textoRoteiro());
  if(tem('matheus'))return matheus();if(tem('com')){fcom=fcom===s.com&&s.com[0]==='*'?'':s.com;comT=false;comido=0;return comer()}if(tem('perto')){if(await aqui()){if(!dentro())toast('Você está fora deste parque agora.');comer()}return}
  if(tem('wc')){cam=new Set(['w']);aba='mapa';desenha();await mapa();if(await aqui()&&dentro()){const[x,y]=Mapa.xy(eu.la,eu.lo),m=Mapa.d.wc.map((p,i)=>[Math.hypot(p[0]-x,p[1]-y),i]).sort((a,b)=>a[0]-b[0])[0];if(m){cartao('wc'+m[1],1);caminho('wc'+m[1])}}return}
  if(tem('gui')){gui=lim(gui+ +s.gui,80,200);ls.set('gui',gui);$('#g-h').textContent=NF(gui/100)+' m';return desenha()}
  if(tem('sobre')){sobre();return abreF()}if(tem('app'))return manda(`Filas ao vivo dos parques de Orlando, com mapa e roteiro: ${location.origin+location.pathname}`);
  if(tem('par'))return});
document.addEventListener('change',e=>{const t=e.target,rk=diaR?plano(diaR).ks[0]:plan?.A||K,rd=diaR||dia(),ja=!!plan?.ja&&!diaR;
  if(t.id==='s-o'){ordem=t.value;ls.set('aba',ordem)}else if(t.id==='s-t')fil.t=t.value;else if(t.id==='s-e')fil.e=+t.value;else if(t.id==='r-i'||t.id==='r-f'){const x=rotDados(rk,rd,ja);x[t.id==='r-i'?'ini':'fim']=t.id==='r-i'?t.value:+t.value;ls.set(rotK(rk,rd,ja),x)}
  else if(t.id==='p-d'){const p=ls.get('plano',{}),d=t.dataset.d;if(!t.value)delete p[d];else p[d]=t.value==='livre'?[]:t.value.split(',');ls.set('plano',p);if(d===dia())ls.set('parque',null);fichaDia(d);desenha();horarios();return}else return;
  tudo=false;t.blur();desenha()});
document.addEventListener('pointerdown',mira);document.addEventListener('pointermove',e=>e.target.closest?.('.gr')&&mira(e));
$('#dlg').addEventListener('close',()=>{$('#dlg').dataset.id=''});
function comeca(){hojeAberto=dia();try{const v=sessionStorage.getItem('volta');sessionStorage.removeItem('volta');if(['mapa','roteiro','comer','hoje'].includes(v))aba=v}catch{}const rg=ls.get('rumo',null);if(rg&&Date.now()-rg.at<30*6e4&&!PARQUES[location.hash.slice(1)]&&(parqueDeHoje()===rg.k||parqueDeHoje()==='uni'&&GRUPO.includes(rg.k))){rumo={...rg,ini:Date.now()};aba='mapa';posso().then(s=>s&&localiza(true))}const h=location.hash.slice(1);if(PARQUES[h]){history.replaceState(null,'',location.pathname+location.search);return abre(h,true)}const k=parqueDeHoje();if(k)return abre(k);escolha(true);tempo();Promise.all(Object.keys(PARQUES).map(agenda)).then(()=>!K&&escolha(true))}
const passou=()=>{if(dia()!==hojeAberto){aba='filas';if($('#dlg').open)$('#dlg').close();avisos={};ls.set('avisos',avisos);for(const k in LL)delete LL[k];for(const k in HH)delete HH[k];for(const k in SS)delete SS[k];for(const k in DD)passado(DD[k]);K=null;ocupado=false;comeca();return true}};
setInterval(()=>{if(document.hidden||passou()||!K)return;relogio();if(!L||Date.now()-L.at>9e4)atualiza()},15e3);
document.addEventListener('visibilitychange',()=>{if(document.hidden||passou())return;if(!K)reescolhe(true);else if(!L||Date.now()-L.at>45e3){ocupado=false;atualiza()}}); // um pedido que ficou pendurado antes de bloquear o celular não segura o novo
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{Mapa.d&&Mapa.noite(escuro());desenha()});
let tR=0;addEventListener('resize',()=>{clearTimeout(tR);tR=setTimeout(desenha,150)});document.fonts?.ready.then(()=>desenha());
comeca();
// versão nova do app: entra logo ao abrir; se a pessoa já estiver usando, espera ela sair e voltar ou tocar em Atualizar
let novaVersao=false,mexeu=false,vigiaSW=null,viSW=Date.now();
const renova=()=>{try{sessionStorage.setItem('volta',aba)}catch{}location.reload()};
addEventListener('pointerdown',()=>{mexeu=true},{once:true,capture:true});
if('serviceWorker'in navigator&&/^https:|\/\/localhost/.test(location.origin)){const sw=navigator.serviceWorker,tinha=!!sw.controller;
  sw.addEventListener('controllerchange',()=>{if(!tinha||novaVersao)return;novaVersao=true;if(!mexeu&&performance.now()<15e3)renova()});
  sw.register('sw.js',{updateViaCache:'none'}).then(r=>{vigiaSW=r}).catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(novaVersao&&!$('#dlg').open&&!rumo)return renova();if(vigiaSW&&Date.now()-viSW>5*6e4){viSW=Date.now();vigiaSW.update().catch(()=>{})}})}
document.addEventListener('click',e=>{if(fecha2&&!$('#dlg').open)toque2=[performance.now(),e.clientX,e.clientY];fecha2=false});
