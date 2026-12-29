// Telas: tudo que aparece na página é montado aqui.
'use strict';
const TP={mr:'M2 21h20M2 17c4.500 0 4-12 8.500-12S14.500 14 17.500 14 20 11 22 11M6.500 21v-7M10.500 21V5M14.500 21v-9M18 21v-7',si:'M3 4h18v10H3zM7 20l2-4h6l2 4M5 20h14M8 10l3-3 2 2 3-3',dk:'M3 20v-8a9 9 0 0 1 18 0v8M2 20h20M8 16.500h8V13l-3-2H8zM9.500 20v-.01M14.500 20v-.01',bc:'M3 14h18l-3 5H6zM11 14V3l7 8h-7M2 22.500c2-1.500 4-1.500 6.500 0 2.500-1.500 4.500-1.500 7 0 2-1.500 4-1.500 6.500 0',ag:'M12 2.500c4 5 6.500 8 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10.500 8 7.500 12 2.500zM9 14.500a3 3 0 0 0 3 3',ql:'M6 2h12M7.500 2v19M16.500 2v19M5 21h14M12 6v9M9 12l3 3.500 3-3.500',gg:'M12 2v2M3 10l9-6 9 6zM5.500 10v9M18.500 10v9M12 10v9M3 20h18',al:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12 12v.01',tr:'M4 17v-7h8V4h7v13M3 17h19M12 10h7M6 10V6M7 21v-.01M12 21v-.01M18 21v-.01',cr:'M3 17v-4l2.500-5c.3-.7 1-1 1.500-1h10c.6 0 1.200.3 1.500 1l2.500 5v4zM6 17v2.500M18 17v2.500M3.500 13h17',sh:'M3 3h18M4 3v17M20 3v17M4 3c0 5 2 7 5 8M20 3c0 5-2 7-5 8M2 21h20M12 12v5',ci:'M3 9h18v11H3zM3 9l1-5 17 1.500V9M8 4.500 7 9M13 5l-1 4M18 5.300 17 9',pe:'M3 8h4l1.500-3h7L17 8h4v12H3zM12 17.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',an:'M12 12.500c2.500 0 5 2.700 5 5.300 0 2-1.500 2.700-3 2.200-1.300-.4-2.700-.4-4 0-1.500.5-3-.2-3-2.200 0-2.600 2.500-5.300 5-5.300zM5.500 12v.01M9 7v.01M15 7v.01M18.500 12v.01',tl:'M12 22V3M12 4h6l3 2.500L18 9h-6M12 11H6l-3 2.500L6 16h6',ij:'M7.500 7h9a5.500 5.500 0 0 1 5.500 5.500c0 5-4 7-6.500 3.500h-7C6 19.500 2 17.500 2 12.500A5.500 5.500 0 0 1 7.500 7zM8 10.500v4M6 12.500h4M16 11v.01M18 14v.01',
garfo:'M4 3v5a3 3 0 0 0 6 0V3M7 3v18M18 21V3c-3 2-4 5-4 10h4',filas:'M4 6h16M4 12h16M4 18h9M18 15.500v5M15.500 18h5',mapa:'M9 4 3 6.500V20l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20',rota:'M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9v3a4 4 0 0 1-4 4h-1M6 15v-3a4 4 0 0 1 4-4h1',hoje:'M4 6h16v15H4zM4 10.500h16M8.500 3v4.500M15.500 3v4.500M12 13l.9 1.900 2.100.3-1.500 1.500.3 2.100-1.800-1-1.800 1 .3-2.100L9 15.200l2.100-.3z',sino:'M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21.500h4'};
const sv=(t,x='tp')=>`<svg class="${x}" viewBox="0 0 24 24" aria-hidden="true"><path d="${TP[t]}"/></svg>`;
const MENINO='<svg viewBox="0 0 12 14" fill="currentColor" aria-hidden="true"><circle cx="6" cy="2.600" r="2.600"/><path d="M6 6c2.200 0 3.600 1 4 3.200l-1.600.5L8 14H4l-.4-4.300L2 9.200C2.400 7 3.800 6 6 6z"/></svg>';
const GUI=`<span class="gt">${MENINO}<span>Com o Gui</span></span>`;
const barras=n=>`<svg class="nv n${n}" viewBox="0 0 15 13" role="img" aria-label="${NIVEL[n]}">${[4,7,10,13].map((h,i)=>`<rect class="${i<n?'a':''}" x="${i*4}" y="${13-h}" width="3" height="${h}" rx="1"/>`).join('')}</svg>`;
// Áreas do Epic têm céu e letra próprios; nos outros parques o céu puxa para a cor da área.
const EPICA={cel:['Federo',['#0a1f5c','#1f55b8','#7fb2f0']],dark:['"Grenze Gotisch"',['#120c1c','#3a2a52','#8a5a7a']],berk:['Metamorphous',['#063844','#0f7d80','#8fd6c0']],nin:['"Lilita One"',['#0b56a8','#2f8fe0','#a8e0ff']],hp:['Limelight',['#1a0d0a','#5a2f1c','#c98a4a']]};
const cor=(k,a)=>PARQUES[k].areas[a]?.[2]||PARQUES[k].c;
const svg512=p=>`<svg viewBox="0 0 512 512" aria-hidden="true"><path fill="url(#ouro)" d="${p||''}"/></svg>`;
const ic=(k,id)=>k==='epic'?`<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">${ICON[id.slice(0,8)]||ICON[id==='_'?'all':id]||S(24,24,16)}</svg>`:svg512(DD[k]?.i[id.length>7?DD[k].ic[id.slice(0,8)]:DD[k].ia[id]]);
const md=(k,id,a=id,x='')=>`<span class="md_ ${k==='epic'?'ep ':''}${x}" style="--k:${cor(k,a)}">${ic(k,id)}</span>`;
const mg=(g,c,x='')=>`<span class="md_ ${x}" style="--k:${c}">${svg512(GI[g])}</span>`;
const cena=(k,p='xMaxYMax slice')=>`<svg viewBox="0 0 390 150" preserveAspectRatio="${p}" aria-hidden="true">${SCENE[k]||''}</svg>`;
const escuro=()=>matchMedia('(prefers-color-scheme:dark)').matches;
const ff=f=>f.replace(/"/g,"'");
// Faixa da área: fundo claro e letra escura na cor da área (no modo noturno, o contrário).
const faixa=(k,a)=>{const c=cor(k,a);return escuro()?`--a1:${tom(c,'#120d2c',.6)};--a2:${tom(c,'#ffffff',.74)}`:`--a1:${tom(c,'#ffffff',.86)};--a2:${tom(c,'#12082a',.34)}`};
const NF=n=>n.toLocaleString('pt-BR');
let caiu=false,aba='filas',area='_',tudo=false,O=[],seg=ls.get('seg','dicas'),ordem=ls.get('aba','best'),comeu=ls.get('comeu',0);
const fil={gui:ls.get('fgui',false),alm:false,e:0,t:''};if(!['best','min','land','perto'].includes(ordem))ordem='best';
const fechado=()=>{const o=expediente();if(o)return Date.now()<o[0]&&!O.some(x=>x.on&&x.w!==null)||Date.now()>o[1];return O.length>0&&!O.some(x=>x.on)};

/* cores do parque */
function pinta(){
  const P=PARQUES[K],e=K==='epic'&&EPICA[area],c=area==='_'?P.c:cor(K,area),ceu=e?e[1]:area==='_'?P.ceu:[tom(tom(c,P.ceu[0],.5),'#000000',.35),c,tom(c,P.ceu[2],.6)],st=document.documentElement.style;
  const v={'--c':c,'--cD':tom(c,'#ffffff',.58),'--c1':ceu[0],'--c2':ceu[1],'--c3':ceu[2],'--veu':ceu[0]+'c4','--f':e?e[0]:P.f,'--bgL':tom(c,'#ffffff',.9),'--lineL':tom(c,'#ffffff',.78),'--bgD':tom(ceu[0],'#05040c',.62),'--cardD':tom(ceu[0],'#15131f',.45),'--lineD':tom(tom(ceu[0],c,.4),'#ffffff',.14)};
  for(const k in v)st.setProperty(k,v[k]);
  const s=(e?area:K);if($('#cena').dataset.s!==s+area){$('#cena').dataset.s=s+area;$('#cena').innerHTML=cena(s,'xMaxYMax meet')}
  $('meta[name=theme-color]').content=ceu[0];$('#ttl').textContent=area==='_'?P.nome:P.areas[area][0];
  const v2=plano(dia()),o=v2?.ks.length>1&&v2.ks.includes(K)?v2.ks.find(k=>k!==K):null;$('#par').hidden=!o;$('#troca i').hidden=!!o;if(o){$('#par').textContent='⇄ '+PARQUES[o].curto;$('#par').dataset.parque=o}
  cabeTitulo();document.fonts?.load(`25px ${v['--f']}`,P.nome).then(cabeTitulo,()=>{})}
function cabeTitulo(){const h=$('.t h1');let z=innerWidth>760?34:25;h.style.fontSize=z+'px';while(z>15&&h.scrollWidth>h.clientWidth)h.style.fontSize=--z+'px'}
function relogio(){
  const p=[],o=expediente();if(L){const m=Math.floor((Date.now()-L.at)/6e4);p.push(caiu&&m>1?`Sem sinal · filas das ${hm(L.at)}`:m<2?`Filas das ${hm(L.at)}`:m<60?`Filas de ${m} min atrás`:`Filas das ${hm(L.at)}, desatualizadas`)}else p.push('Buscando os tempos…');
  if(o&&L&&Date.now()<o[0]&&!O.some(x=>x.on&&x.w!==null)){const c=chegada(K,dia());if(c)p[0]=`chegue às ${hh(c.h)}`}
  if(o){const n=Date.now();p.push(n<o[0]?`abre às ${hm(o[0])}`:n<o[1]?`${caiu?'':'aberto '}até ${hm(o[1])}`:'fechado agora')}
  if(!caiu&&clima&&Date.now()-clima.at<72e5)p.push(Math.round(clima.t)+'°');$('#quando').textContent=p.join(' · ')}

/* filas */
// Ajusta só o que não cabe: o nome encolhe até 12,6 px e, se ainda faltar espaço, quebra em duas linhas; na faixa, some o desenho, a letra encolhe e, por fim, fica só o desenho.
// Em tela bem pequena, o nome pode usar duas linhas.
const duasLinhas=()=>innerWidth<=340;
const encolhe=()=>{for(const b of $$('#pick b'))for(let z=parseFloat(getComputedStyle(b).fontSize);z>8.7&&(b.scrollWidth>b.clientWidth||b.scrollHeight>b.clientHeight+1);z-=.3)b.style.fontSize=z-.3+'px';
  const r=document.createRange(),larg=e=>(r.selectNodeContents(e),r.getBoundingClientRect().width),cx=e=>e.getBoundingClientRect().width;
  if(!duasLinhas())for(const b of $$('#lista:not(.g) .row b')){const c=b.clientWidth-.5,z=parseFloat(getComputedStyle(b).fontSize),w=larg(b);if(w<=c)continue;const n=Math.floor(z*c/w*10)/10;if(n<12.6){b.classList.add('q2');continue}b.style.fontSize=n+'px';if(larg(b)>c)b.style.fontSize=n-.2+'px'}
  for(const k of $$('#lista:not(.g) .k')){const n=k.querySelector('.tt_'),x=()=>larg(n)>cx(n)+.04;if(!x())continue;k.classList.add('ap');for(let z=11;z>9.8&&x();z-=.3)k.style.fontSize=z-.3+'px';if(x()){k.style.fontSize='';k.classList.replace('ap','so')}}};
const nivelFila=w=>w<=25?1:w<=50?2:w<=80?3:4;
const costuma=r=>{const v=costume(r).slice(3,14).filter(x=>x!==null);return v.length?r5(media(v)):null};
function fila(o){
  if(o.on&&o.w!==null)return`<strong class="w w${nivelFila(o.w)}">${Math.abs(o.tr)>=5?`<em class="${o.tr>0?'s':'d'}" aria-label="${o.tr>0?'subindo':'caindo'}">${o.tr>0?'▲':'▼'}</em>`:''}${o.w}${o.w>99&&Math.abs(o.tr)>=5?'<small class="mm"> min</small>':' <small>min</small>'}</strong>`;
  if(o.on){const p=o.q.t?.find(t=>t>Date.now());return`<strong class="w w1${p?'':' tx'}">${p?hm(p):'Aberto'}</strong>`}
  if(!L||fechado()){const c=costuma(o);return`<span class="w0">${c?`costuma ${c}`:L?'Fechado':'…'}</span>`}
  return`<span class="w0">${o.q.s==='DOWN'?'Parado':o.q.s==='REFURBISHMENT'?'Em reforma':'Fechado'}</span>`}
const visivel=o=>(area==='_'||o.a===area)&&(!fil.gui||comGui(o))&&(!fil.alm||calmo(o))&&(!fil.e||o.e===fil.e)&&(!fil.t||o.t===fil.t);
const ordena={best:(a,b)=>a.nota-b.nota,min:(a,b)=>(a.w??999)-(b.w??999),land:(a,b)=>Object.keys(PARQUES[K].areas).indexOf(a.a)-Object.keys(PARQUES[K].areas).indexOf(b.a)||a.nota-b.nota,perto:(a,b)=>(aPe(a)??99)-(aPe(b)??99)};
const junto=s=>esc(s).replace(/\S+-\S+/g,'<span class="nb">$&</span>'); // palavra com hífen não quebra no meio
function li(o,g,x){const d=feito(o.id),p=aPe(o),ar=`<i class="ar">${esc(PARQUES[K].areas[o.a][1])}</i>`,ck=`<button class="ck" data-did="${o.id}" aria-pressed="${d}" aria-label="Já fui: ${esc(o.n)}">${md(K,o.id,o.a)}${g&&area==='_'?ar:''}</button>`,c=`class="${o.on?'':'off'} ${d?'did':''}" style="${faixa(K,o.a)}"`;
  if(g)return`<li ${c}>${ck}<button class="row" data-more="${o.id}"><span class="n1_"><b>${esc(o.n)}</b>${fila(o)}</span><span class="oq">${junto(o.oq)}</span><span class="k">${sv(o.t)}<span>${TIPOS[o.t][0]}</span>${barras(o.e)}<span>${NIVEL[o.e]}</span>${calmo(o)&&!fil.alm?`<span class="alm" title="Tranquilo depois do almoço">${sv('garfo')}</span>`:''}${comGui(o)?GUI:''}</span><span class="cr">${esc(o.cr)}</span><span class="d_">${x?esc(o.d)+' ':''}${o.tip?`<b>${KIND[o.kind]}.</b> ${o.tip}`:x?'':esc(o.d)}${Math.abs(o.tr)>=5&&o.on?` ${o.tr>0?'Subiu':'Caiu'} ${Math.abs(o.tr)} min em 1 hora.`:''}${p?` Fica a ${p} min a pé.`:''}</span></button></li>`;
  return`<li ${c}>${ck}<button class="row" data-more="${o.id}"><span class="hd"><b>${esc(o.n)}</b><span class="oq">${junto(o.oq)}</span></span><span class="v">${fila(o)}${comGui(o)?GUI:''}</span><span class="pe"><span class="cr">${esc(o.cr)}</span><span class="k">${ar}${sv(o.t)}<span class="tt_">${TIPOS[o.t][0]}</span>${calmo(o)?`<span class="alm" title="Tranquilo depois do almoço">${sv('garfo')}</span>`:''}${barras(o.e)}</span></span></button></li>`}
function proximos(n=3){const a=Date.now();return(L?.sh||[]).map(s=>({...s,t:s.t.filter(t=>t>a+6e4)})).filter(s=>s.t.length).sort((x,y)=>x.t[0]-y.t[0]).slice(0,n)}
function filas(){
  const P=PARQUES[K],op=(v,a,t)=>`<option value="${v}" ${String(a)===String(v)?'selected':''}>${t}</option>`,tipos=[...new Set(D.R.map(r=>r.t))].sort((a,b)=>TIPOS[a][1].localeCompare(TIPOS[b][1]));
  if(document.activeElement?.tagName!=='SELECT')$('#chips').innerHTML=`<button class="ch gui" data-fil="gui" aria-pressed="${fil.gui}">${MENINO}Com o Gui</button><button class="ch alm" data-fil="alm" aria-pressed="${fil.alm}">${sv('garfo','')}Pós-almoço</button><select class="ch" id="s-o" aria-label="Ordenar">${op('best',ordem,'Vale a pena')+op('min',ordem,'Menor fila')+op('land',ordem,'Por área')+(dentro()?op('perto',ordem,'Mais perto'):'')}</select><select class="ch ${fil.t?'tem':''}" id="s-t" aria-label="Tipo de brinquedo">${op('',fil.t,'Tipo')+tipos.map(t=>op(t,fil.t,TIPOS[t][1])).join('')}</select><select class="ch ${fil.e?'tem':''}" id="s-e" aria-label="Emoção">${op(0,fil.e,'Emoção')+[1,2,3,4].map(n=>op(n,fil.e,`${NIVEL[n]} (${NIVELD[n]})`)).join('')}</select>`;
  // áreas, com estrela na que está mais abaixo do normal
  const A=Object.keys(P.areas).map(a=>{const q=O.filter(o=>o.a===a&&o.on&&o.ref&&o.w!==null);return{a,g:q.length>1||(q.length&&O.filter(o=>o.a===a).length===1)?media(q.map(o=>o.w))/media(q.map(o=>o.ref)):9}}).sort((x,y)=>x.g-y.g),boa=A[0]?.g<.97?A[0].a:null;
  $('#areas').innerHTML=['_',...Object.keys(P.areas)].map(a=>`<button data-area="${a}" aria-pressed="${a===area}">${md(K,a,a,a===boa?'boa':'')}${a==='_'?'Tudo':P.areas[a][1]}</button>`).join('');$('#areas').dataset.boa=boa||'';
  // as três que mais valem a pena; com o parque fechado, por onde começar
  const fe=fechado(),V=O.filter(visivel),pk=$('#pick'),pos=o=>LEVES.has(o.t)?o.w<=25&&o.t!=='ij'?1:5:o.w>90?4:o.kind==='later'?3:o.w>=45&&o.g>=1.4?2:0,c=V.filter(o=>o.on&&o.w!==null&&!feito(o.id)).sort((a,b)=>pos(a)-pos(b)||a.nota-b.nota).slice(0,3),cel=(o,z)=>`<button data-more="${o.id}">${md(K,o.id,o.a)}<span><strong>${z}</strong><b>${esc(o.n)}</b></span></button>`;pk.hidden=!L;
  if(c.length)pk.innerHTML=`<em>${fil.alm?'Tranquilos que valem a pena':c[0].kind==='later'?'As melhores opções de agora':c.length>1?'Valem mais a pena agora':'Vale a pena agora'}</em>`+c.map(o=>cel(o,`${o.w} <small>min</small>`)).join('');
  else{const m=fe?abertura().filter(x=>visivel(x.r)).slice(0,3):[];pk.innerHTML=m.length?`<em>${Date.now()<(expediente()?.[0]||0)?'Na abertura, comece por':'Fechado. Na abertura, comece por'}</em>`+m.map(x=>cel(x.r,hh(h5(x.t)))).join(''):`<p>${md(K,area)}${fe?'Parque fechado agora':V.some(o=>o.on)?'Você já foi em tudo que dá!':'Nada aberto com esse filtro'}</p>`}
  // lista
  const el=$('#lista'),g=V.length<=4||(area!=='_'&&K==='epic');
  const AA=Object.keys(P.areas),por=ordem==='land'&&area==='_'&&!g;V.sort((a,b)=>(por?AA.indexOf(a.a)-AA.indexOf(b.a):0)||feito(a.id)-feito(b.id)||b.on-a.on||(fe?b.pop-a.pop:ordena[ordem](a,b))||a.n.localeCompare(b.n));
  const lim=Math.max(16,innerWidth>=760?Math.floor($('#main').clientHeight/125)*4:0),cort=!g&&!por&&!tudo&&V.length>lim+4,X=cort?V.slice(0,lim):V,sh=fil.alm&&area==='_'?proximos(3):[];
  const titA=a=>{const q=O.filter(o=>o.a===a&&o.on&&o.w!==null);return`<li class="ca" style="${faixa(K,a)}"><b>${P.areas[a][0]}</b>${q.length?`<span>fila média de ${r5(media(q.map(o=>o.w)))} min</span>`:''}</li>`};
  el.className=(g?'g':'')+(fe?' fec':'')+(por?' por':'');el.innerHTML=X.map((o,i)=>(por&&o.a!==X[i-1]?.a?titA(o.a):'')+li(o,g,V.length<4)).join('')+(sh.length?`<li class="vz sh"><b>Sentado também vale</b>${sh.map(s=>`<span>${hm(s.t[0])} · ${esc(s.n)}</span>`).join('')}</li>`:'')+(cort?`<li class="mais0"><button class="mais" data-tudo="1">Ver todos os ${V.length}</button></li>`:'')+(V.length?'':'<li class="vz">Nenhum brinquedo com esse filtro.</li>');encolhe()}

/* gráfico: dias anteriores em cinza, hoje na cor do parque */
const teto=m=>[20,30,40,60,80,100,120,160,200,240,300].find(x=>x>=m)||Math.ceil(m/100)*100;
function grafico(id,o){
  const W=360,A=o.alt||168,l=27,r=12,t=16,b=20,x0=Math.max(7,Math.floor(Math.min(o.ini,o.hoje[0]?.[0]??24))),x1=Math.min(28,Math.max(x0+4,Math.ceil(o.fim))),ok=(v,h)=>v!=null&&h+.5>=x0&&h+.5<=x1,vals=[...o.ps.flatMap(p=>p.filter(ok)),...o.md.filter(ok),...o.hoje.map(p=>p[1]),...o.prev.map(p=>p[1])].filter(x=>x!=null),mx=teto(Math.max(10,...vals));
  const X=h=>l+(h-x0)/(x1-x0)*(W-l-r),Y=v=>t+(1-v/mx)*(A-t-b),cam=P=>{let s='',u=0;for(const[h,v]of P){if(v==null){u=0;continue}s+=(u?'L':'M')+X(h).toFixed(1)+' '+Y(v).toFixed(1);u=1}return s},ph=v=>v.map((x,i)=>[i+7.5,ok(x,i+7)?x:null]);
  const u=o.hoje.filter(p=>p[1]!=null).at(-1),pr=u?[u,...o.prev.filter(p=>p[0]>u[0])]:o.prev,pas=x1-x0>11?3:2;
  G[id]={...o,x0,x1,X,Y,l,W,r,mx};
  return`<div class="gr" data-g="${id}"><svg viewBox="0 0 ${W} ${A}" role="img" aria-label="${esc(o.nome)}">${[0,mx/2,mx].map(v=>`<path d="M${l} ${Y(v)}H${W-r}" stroke="var(--line)"/><text x="${l-5}" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('')}${Array.from({length:x1-x0+1},(_,i)=>x0+i).filter(h=>(h-x0)%pas===0).map(h=>`<text x="${X(h)}" y="${A-5}" text-anchor="middle">${h%24}h</text>`).join('')}<g fill="none" stroke-linejoin="round" stroke-linecap="round">${o.ps.map(p=>`<path d="${cam(ph(p))}" stroke="#a49cb8" stroke-width="1.500" opacity=".6"/>`).join('')}<path d="${cam(ph(o.md))}" stroke="var(--soft)" stroke-width="2.200"/><path d="${cam(pr)}" stroke="var(--ac)" stroke-width="2.600" stroke-dasharray=".1 6"/><path d="${cam(o.hoje)}" stroke="var(--ac)" stroke-width="3"/></g>${u?`<circle cx="${X(u[0])}" cy="${Y(u[1])}" r="5" fill="var(--ac)" stroke="var(--card)" stroke-width="2"/><text class="hj" x="${lim(X(u[0]),l+14,W-r-16)}" y="${Y(u[1])-10}" text-anchor="middle">${Math.round(u[1])}</text>`:''}<path class="mira" stroke="var(--ink)" stroke-width="1" opacity="0"/></svg></div><div class="lg">${o.hoje.length?'<span><i></i>hoje</span>':''}${pr.length>1?'<span><i class="q"></i>previsão</span>':''}<span><i class="m"></i>costume</span><span><i class="o"></i>${o.dias}</span></div>`}
const G={};
function mira(ev){const b=ev.target.closest?.('.gr');$$('.tt').forEach(t=>t.parentNode!==b&&t.remove());if(!b)return;const o=G[b.dataset.g],q=b.firstChild.getBoundingClientRect(),x=(ev.clientX-q.x)/q.width*o.W,h=Math.round((lim(o.x0+(x-o.l)/(o.W-o.l-o.r)*(o.x1-o.x0),o.x0,o.x1-.01)-.25)*2)/2,i=Math.floor(h)-7,v=o.ps.map(p=>p[i]).filter(y=>y!=null),pt=(P,y)=>P.filter(p=>Math.abs(p[0]-y)<.3).at(-1)?.[1],a=pt(o.hoje,h),f=pt(o.prev,h);
  let t=b.querySelector('.tt');if(!t){t=document.createElement('div');t.className='tt';b.append(t)}t.innerHTML=`<b>${hh(h)}</b>${a!=null?` · hoje ${Math.round(a)}`:f!=null?` · previsão ${r5(f)}`:''}${o.md[i]!=null?`<br>costume ${Math.round(o.md[i])}`:''}${v.length>1?` (de ${Math.min(...v.map(Math.round))} a ${Math.max(...v.map(Math.round))})`:''}`;
  t.style.left=lim(o.X(h)/o.W*q.width,70,q.width-70)+'px';b.querySelector('.mira').setAttribute('d',`M${o.X(h)} 14V${o.Y(0)}`);b.querySelector('.mira').setAttribute('opacity','.35')}
const nomeDias=()=>{const d=D.ds;if(!d.length)return'';const f=x=>+x.slice(8);return d[0].slice(5,7)===d.at(-1).slice(5,7)?`dias ${f(d[0])} a ${f(d.at(-1))}/${d[0].slice(5,7)}`:`dias ${f(d[0])}/${d[0].slice(5,7)} a ${f(d.at(-1))}/${d.at(-1).slice(5,7)}`};
function curvas(r,o){const F=fecha(),I=abreH(),h=o?.on||L?hora(Date.now()):I,hoje=[];if(!fechado()||Date.now()>(expediente()?.[1]||0))for(let x=I;x<=Math.min(h,F);x+=.5){const v=hojeEm(r.id,x);hoje.push([x,v])}
  const hl=L?hora(L.at):h;if(o?.on&&o.w!==null)hoje.push([Math.min(hl,F),o.w]);const prev=[];for(let x=Math.ceil(Math.max(h,I)*2)/2+(o?.on?0:.5);x<=F;x+=.5){const v=previsto(r,x,o?.on&&o.w!==null?hl:null);if(v!==null)prev.push([x,v])}
  return{ps:r.ps,md:r.md,hoje:hoje.filter((p,i)=>p[1]!==null||hoje[i+1]?.[1]!=null),prev:h<F?prev:[],ini:I,fim:F,dias:nomeDias()}}
function emTabela(o,nota=''){const hs=[];for(let h=Math.floor(o.ini);h<o.fim;h++)hs.push(h);const pt=(P,h)=>P.filter(p=>Math.abs(p[0]-h-.5)<.3).at(-1)?.[1];return`<details class="ab"><summary>Ver em números</summary><table><tr><th>Hora</th><th>Hoje</th><th>Costume</th><th>Previsão</th></tr>${hs.map(h=>`<tr><td>${h%24}h</td><td>${pt(o.hoje,h)!=null?Math.round(pt(o.hoje,h)):'–'}</td><td>${o.md[h-7]!=null?Math.round(o.md[h-7]):'–'}</td><td>${pt(o.prev,h)!=null?r5(pt(o.prev,h)):'–'}</td></tr>`).join('')}</table>${nota?`<p class="sub">${nota}</p>`:''}</details>`}

/* ficha do brinquedo */
const sobreR=r=>`${r.oq?`<p class="oq_">${esc(r.oq)}</p>`:''}<div class="tags">${[sv(r.t)+TIPOS[r.t][1],barras(r.e)+NIVEL[r.e],...(r.cr?r.cr.split(' · ').map(esc):[]),r.h>0?`a partir de ${NF(r.h/100)} m`:r.h===0?'sem altura mínima':'altura: confira na entrada'].map(x=>`<span class="tg">${x}</span>`).join('')}${comGui(r)?`<span class="tg gg">${MENINO}Com o Gui</span>`:''}${calmo(r)?`<span class="tg">${sv('garfo')}Bom depois do almoço</span>`:['si','ql'].includes(r.t)||r.m.includes('g')||r.e>2?'<span class="tg">Evite de barriga cheia</span>':''}</div>`;
function ficha(id){
  const o=O.find(x=>x.id===id);if(!o)return;const d=feito(id),P=PARQUES[K],r=D.by[id],q=o.q,al=avisos[id],alvo=al??(o.w!==null?Math.max(5,r5(o.w*.7)):30),e=K==='epic'&&EPICA[o.a];
  r.rp??=repete(r.ps,r.md);
  const dis=['mk','ep','hs','ak'].includes(K),jt=[o.m.includes('c')?'Coberto':'Ao ar livre',o.m.includes('m')&&'molha',o.m.includes('s')&&'tem escuro ou sustos',q.g&&'tem single rider'].filter(Boolean),ll=[junta(jt)];
  if(q.v?.[0]==='AVAILABLE'&&q.v[1])ll.push(`${dis?'Lightning Lane':'Fila virtual'}: próxima entrada às ${hm(q.v[1])}`);else if(dis&&q.v&&o.on)ll.push('Lightning Lane esgotado por enquanto');if(q.p?.[0]==='AVAILABLE')ll.push(`Lightning Lane avulso${q.p[2]?` por ${esc(q.p[2])}`:''}${q.p[1]?`, às ${hm(q.p[1])}`:''}`);if(q.o)ll.push(`Funciona das ${hm(q.o[0])} às ${hm(q.o[1])}`);const nx=q.t?.filter(t=>t>Date.now()).slice(0,4);if(nx?.length)ll.push('Próximos horários: '+nx.map(hm).join(', '));
  const cv=curvas(r,o),p=aPe(o),tem=r.md.some(x=>x!==null);
  $('#dlg').innerHTML=`<div class="dh"${e?` style="--c1:${e[1][0]};--c2:${e[1][1]};--c3:${e[1][2]};--f:${ff(e[0])}"`:''}>${cena(e?o.a:K)}${md(K,id,o.a)}<h2 tabindex="-1" autofocus>${esc(o.n)}<small>${P.areas[o.a][0]}${p?` · ${p} min a pé`:''}</small></h2><strong>${o.on&&o.w!==null?`${o.w} <small>min</small>`:`<small>${o.on?'Aberto':q.s==='DOWN'?'Parado':'Fechado'}</small>`}</strong></div>
${sobreR(o)}<p class="dp">${esc(o.d)}${o.tip&&o.on?` <b>${KIND[o.kind]}.</b> ${o.tip}${Math.abs(o.tr)>=5?` ${o.tr>0?'Subiu':'Caiu'} ${Math.abs(o.tr)} min em 1 hora.`:''}`:o.desde?` Parado desde ${hm(o.desde)}.`:''}</p>${ll.length?`<p class="sub">${ll.join('. ')}.</p>`:''}
${tem?`<h3 class="gt_">Fila ao longo do dia${r.rp?` <small class="rp r${r.rp.c>=.7?1:r.rp.c>=.5?2:3}">${r.rp.t}</small>`:''}</h3>${grafico('f',{...cv,nome:`Fila de ${o.n} por hora`,alt:148})}${emTabela(cv,r.rp?.e!=null?`Prever 2 a 3 horas antes errou uns ${r.rp.e} min, em média, nesses dias.`:'')}`:''}
<div class="av"><button data-av="-5" aria-label="Diminuir">−</button><button data-av="5" aria-label="Aumentar">+</button><span>Avisar ${o.on?'se ':'quando '}${o.on?`chegar a <b id="alvo">${alvo}</b> min`:'<b id="alvo" hidden>0</b>reabrir'}</span><button class="lg_ ${al!=null&&(o.on||al===0)?'on':''}" data-avisa="${id}">${al!=null&&(o.on||al===0)?'Avisando':'Avisar'}</button></div>
${aba==='roteiro'&&plan?.ja&&!d&&o.on?`<div class="bt"><button data-agora="${id}">${agoraR?.id===id?'Desistimos deste agora':'Vamos neste agora'}</button></div>`:''}<div class="bt"><button class="p" data-did="${id}">${d?'Desmarcar':'Já fui!'}</button><button data-nomapa="${id}">Ver no mapa</button><button data-close>Fechar</button></div>`;
  $('#dlg').dataset.id=id;$('#dlg').scrollTop=0}
