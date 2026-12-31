// Universal e Islands como um lugar só: as filas dos dois numa lista e a troca rápida de um para o outro.
'use strict';
const GRUPO=['usf','ioa'],daUni=k=>k==='uni'||GRUPO.includes(k);
Object.defineProperty(PARQUES,'uni',{value:{nome:'Universal + Islands',curto:'Tudo',f:'Righteous',lema:'Os dois parques numa lista só',ceu:['#150b40','#5a2f9c','#f08a5a'],c:'#5b3fb0',
  areas:Object.fromEntries(GRUPO.map(k=>[k,[PARQUES[k].nome,PARQUES[k].curto,PARQUES[k].c]]))}}); // não entra nas listas de parques: só existe como "Tudo"
{const m=ls.get('plano',{}),v=Object.keys(m).filter(d=>m[d]?.[1]&&m[d].includes?.('epic'));if(v.length){for(const d of v)delete m[d];ls.set('plano',m)}} // o app deixou de juntar o Epic a outro parque: esses dias voltam ao calendário da família
const LOGOJ=`<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="17" cy="28" r="11.500" stroke="#fff6e0" stroke-width="4"/><circle cx="31" cy="28" r="11.500" stroke="#ffd257" stroke-width="4"/><path d="M24 18.900a11.500 11.500 0 0 1 4.300 7.100" stroke="#fff6e0" stroke-width="4"/>${S(24,8.5,7)}</svg>`;
SCENE.uni=`<defs><linearGradient id="jl" x1="1" x2="0"><stop offset="0" stop-color="#fff3b8" stop-opacity=".8"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient><linearGradient id="jb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".7"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient></defs>
<g fill="#fff">${stars(38,8)}</g><path class="hz" fill="url(#jb)" d="M262 150 226-10h40zM300 150l58-168h36z"/>
<path fill="#3a1c74" d="M120 150v-30h16v-16h14v24h12V92h6v-9h12v9h6v36h10V80h5V66l5-12 5 12v14h5v44h12V96h20v24h8V78h7V62h10v16h7v52h10v-26h18v20h12V90h16v36h14v-18h16v42z"/><g fill="#ffd257"><path d="M172 98h3v5h-3zM172 110h3v5h-3zM219 104h3v5h-3zM226 112h3v5h-3zM246 86h3v5h-3zM246 98h3v5h-3zM300 112h3v5h-3zM372 118h3v5h-3zM380 126h3v5h-3z"/></g>
<g transform="translate(88 0)"><path class="hz" fill="url(#jl)" d="M238 57 60 30v48z"/><path fill="#f7ead0" d="M228 122l4-52h16l4 52z"/><path fill="#d1502f" d="M230 98l1-12h18l1 12zM229 118l1-10h20l1 10z"/><path fill="#1c0b44" d="M226 70h28v-5h-28zM230 65V53h20v12z"/><path fill="#fff3b8" class="tw" d="M233 63h14v-9h-14z"/><path fill="#d1502f" d="M227 53q13-17 26 0z"/></g>
<path fill="#0fa3a0" d="M0 150v-16q16-9 32 0t32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0v16z"/><path fill="#0b7a80" d="M0 150v-7q16-9 32 0t32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0v7z"/><path fill="#fff8e2" d="M276 130v-19l14 19zM273 130v-13l-9 13z"/><path fill="#7a3f1c" d="M261 132h32l-6 7h-20z"/>`;

/* todos: a pessoa escolheu "Tudo". O mapa mostra os dois na mesma folha; o cronograma, um deles por vez */
PARQUES.uni.mapa={mar:'#14608f',mar2:'#8fd0ee',fundo:'onda',rota:'#ff3d8b'}; // o mar em volta dos dois; cada parque mantém as suas cores
const LIGA={borda:'#f4d58a',chao:'#efe2c8',verde:'#a5d185',mata:'#70b068',copas:['#4a9d58','#66b35a','#3a8d58'],arvore:['palma','bola','palma'],agua:'#45aee0',praca:'#fff2dc',via:'#fffaf0',viab:'#dfc493',serv:'#e2d6bb',flor:'#ff9ac4',trk:'#ff6a3a',tel:{_:'#c9b4dc'}}; // a passagem entre eles, pelo CityWalk
let UN=null,todos=false,baseJ=null,aquiJ=[],foraJ=[];const LC={}; // baseJ: o parque escolhido nessas abas; aquiJ: onde a família está; foraJ: parques sem leitura recente
const leJ=k=>LL[k]||LC[k]||null,umSo=()=>aba==='roteiro',lidosJ=()=>GRUPO.filter(k=>DD[k]&&leJ(k)&&!foraJ.includes(k));
Object.defineProperty(DD,'uni',{get:()=>UN||une()});
function une(){ // uma ficha só com os dois; a "área" de cada brinquedo passa a ser o parque
  const ks=(lidosJ().length?lidosJ():GRUPO.filter(k=>DD[k])).sort((a,b)=>aquiJ.includes(b)-aquiJ.includes(a));if(!ks.length)return UN=null; // primeiro o parque em que a família está
  const ds=ks.map(k=>DD[k].ds).reduce((a,b)=>a.filter(d=>b.includes(d))),j={k:'uni',ks,ds,R:[],by:{},C:[],G:[],s:{},sk:{}};
  for(const k of ks){const x=DD[k];for(const r of x.R){const q={...r,a:k,a0:r.a,ps:ds.map(d=>r.ps[x.ds.indexOf(d)])};j.R.push(q);j.by[r.id]=q}
    for(const c of x.C)j.C.push({...c,a:k,a0:c.a,k});for(const g of x.G)j.G.push({...g,id:`${g.id}@${k}`,a:k,a0:g.a,k});for(const i in x.s){j.s[i]=x.s[i];j.sk[i]=k}}
  return UN=j}
function leJunto(){const l=lidosJ().map(leJ);return l.length?{at:Math.min(...l.map(x=>x.at)),q:Object.assign({},...l.map(x=>x.q)),co:Object.assign({},...l.map(x=>x.co)),sh:l.flatMap(x=>x.sh)}:null}
async function vivoJ(){
  const t0=Date.now(),z=setTimeout(()=>K==='uni'&&D&&desenha(),1500),r=await Promise.allSettled(GRUPO.map(async k=>{if(!DD[k]&&!await carrega(k))throw Error(k);await vivo(k);if(K==='uni'&&(!(L&&D?.ks.includes(k))||Date.now()-t0>1500))desenha()}));clearTimeout(z);if(!r.some(x=>x.status==='fulfilled'))throw Error('vazio');
  const v=GRUPO.filter(k=>!DD[k]||!LL[k]||Date.now()-LL[k].at>6e5);if(v.length===GRUPO.length)throw Error('velho');foraJ=v;if(K!=='uni')return L; // nenhuma é de agora: o celular dormiu no meio do pedido
  for(const k of GRUPO)if(LL[k]&&Date.now()-LL[k].at<6e4){L=LL[k];guarda()}D=une();return L=leJunto()}
const avisoJ=()=>K==='uni'&&foraJ.length?`Sem as filas do ${junta(foraJ.map(k=>PARQUES[k].curto))} por enquanto.`:'';
const emCada=async f=>{let n=0;for(const k of GRUPO)if(DD[k]&&await f(k))n++;return n>0}; // um de cada vez, sem afogar o sinal
async function abreJ(meu){
  if(meu||!plano(dia()))ls.set('parque',{k:'uni',dia:dia()});
  todos=true;baseJ=null;foraJ=[];K='uni';plan=null;area='_';tudo=comT=lotT=false;comido=0;fil.t='';fil.e=0;O=[];$('#escolha').hidden=true;if($('#dlg').open)$('#dlg').close();$('#cartao').hidden=true;$('#msg').textContent='';$('#lista').innerHTML='';$('#pick').hidden=true;
  for(const k of GRUPO){const g=ls.get('vivo:'+k,null);if(g&&dia(g.at)===dia())LC[k]=g;else delete LC[k]}
  if(GRUPO.every(k=>DD[k]))desenha();else{D=null;L=null;desenha();await Promise.all(GRUPO.map(carrega));if(!todos)return;if(!GRUPO.some(k=>DD[k]))return $('#msg').textContent='Não consegui abrir os parques. Veja o sinal e toque em atualizar.';desenha()}
  atualiza()}
function ajustaK(){ // roda antes de desenhar a tela
  if(!todos)return;if(!umSo())baseJ=null;const q=umSo()?ondeJ():'uni',mudou=q!==K;
  if(mudou){K=q;plan=null;area='_';O=[];alvoM=null;$('#cartao').hidden=true}
  if(q==='uni'){aquiJ=pertoJ();D=GRUPO.some(k=>DD[k])?une():null;L=D&&leJunto()}else if(mudou||!D){D=DD[q]||null;L=leJ(q)}
  if(mudou&&D&&(!L||Date.now()-L.at>9e4))setTimeout(()=>atualiza())}
/* onde a família está: pelo sinal mais novo entre o GPS e o último "Já fui!" de hoje */
function sinalJ(){
  const v=[],u=ls.get('onde',null),c=chegaram();if(c?.at&&!combinou(c.k)&&DD[c.k]&&GRUPO.includes(c.k)&&Date.now()<inicioDia(c.d)+(c.h-4)*HR)v.push([c.at,c.k]); // a chegada marcada também diz o parque, até 3 horas depois dela
  if(u?.dia===dia()&&DD[u.k]&&GRUPO.includes(u.k)&&Date.now()-u.at<3*HR)v.push([u.at,u.k]);
  if(eu&&Date.now()-eu.at<20*6e4){const m=GRUPO.filter(k=>DD[k]).map(k=>[perto(k)-(k===K?60:0),k]).sort((a,b)=>a[0]-b[0])[0];if(m&&m[0]<350)v.push([eu.at,m[1]])}
  return v.sort((a,b)=>b[0]-a[0])[0]?.[1]||null}
const doDiaJ=(d=dia())=>(plano(d)?.ks||[]).filter(k=>GRUPO.includes(k)),pertoJ=()=>{const s=sinalJ();if(s)return[s];const p=doDiaJ();return p.length>1&&hora(Date.now())<14.5?[p[0]]:p}; // sem sinal nenhum, vale o plano do dia: de manhã, o primeiro parque
const aindaJ=k=>{const o=expediente(k);return!o||Date.now()<o[1]},ondeJ=()=>{const v=k=>DD[k]&&GRUPO.includes(k);if(v(baseJ))return baseJ;if(rumo&&v(rumo.k))return rumo.k;const s=sinalJ(),l=doDiaJ().filter(v),a=l.find(aindaJ);return s&&(!a||aindaJ(s))?s:a||l[0]||GRUPO.find(v)||'usf'}; // um parque fecha antes do outro: vale o que ainda está aberto
const idaJ=k=>!aquiJ.length||aquiJ.includes(k)?0:.4; // trocar de parque também custa: uns 10 min a pé
const fechouJ=k=>{const o=expediente(k);return K==='uni'&&!!o&&Date.now()>o[1]&&!fechado()}; // o Universal fecha antes do Islands
const daqui=o=>K!=='uni'||!fechouJ(o.k),emJ=()=>K==='uni'?` em ${junta(D.ks.map(k=>PARQUES[k].curto))}`:''; // as dicas falam só do parque que ainda está aberto
const umNome=l=>l.filter((o,i)=>l.findIndex(x=>x.n===o.n)===i); // o Hogwarts Express e a Ollivanders existem nos dois parques
const nomeJ=o=>K==='uni'&&D.R.some(r=>r.id!==o.id&&r.n===o.n)?`${o.n} do ${PARQUES[o.k].curto}`:o.n; // dois parques têm um brinquedo com esse nome
const passaH=(a,b)=>a==='epic'||b==='epic'?.75:.25,passaT=(a,b)=>a==='epic'||b==='epic'?'uns 45 min ao todo, no ônibus grátis entre os parques ou de carro':'uns 10 min a pé, ou de Hogwarts Express';
const donoL=x=>GRUPO.map(k=>[Math.min(...(DD[k]?.R||[]).map(r=>metros(r,x))),k]).sort((a,b)=>a[0]-b[0])[0][1]; // em qual dos dois fica esse ponto
const donoJ=id=>id.includes('@')?id.split('@')[1]:D?.by[id]?.k||D?.C.find(c=>c.id===id)?.k||D?.sk?.[id]||ondeJ(); // de qual dos dois é esse lugar
const donoR=id=>K!=='uni'&&D?.by[id]?K:Object.keys(DD).find(k=>DD[k].by[id])||K;
async function vaiPara(k,foram){if(foram){entraram(0,k);cumpriu(k)}if(foram&&GRUPO.includes(k))ls.set('onde',{k,dia:dia(),at:Date.now()});if(!todos||!GRUPO.includes(k))return abre(k,true);baseJ=k;plan=null;desenha();topoM()} // foram: a família passou para lá; sem isso, é só para espiar
function aberturaJ(){ // por onde começar amanhã (ou daqui a pouco), no parque do dia
  const o=expediente('uni'),am=dia(Date.now()+24*HR),d=o&&Date.now()>o[1]&&expediente('uni',am)?am:dia(),p=doDiaJ(d).filter(k=>DD[k]),ks=p.length?p:d!==dia()&&plano(d)?.ks.length?[]:[ondeJ()];if(!ks.length)return[]; // amanhã é dia de outro parque
  return ks.every(k=>DD[k]&&horario(DD[k],d))?cronograma(ks,d,false).P.filter(x=>x.tp==='b'&&D.by[x.r.id]).map(x=>({...x,r:D.by[x.r.id]})):[]}
function pintaJ(){ // a fileira do alto: Tudo, Universal e Islands
  const e=$('#juntos');e.hidden=!daUni(K);if(e.hidden)return;
  const ks=umSo()?GRUPO:['uni',...GRUPO];if(e.children.length!==ks.length)e.innerHTML=ks.map(k=>`<button data-junto="${k}">${PARQUES[k].curto}</button>`).join('');
  for(const b of e.children)b.setAttribute('aria-pressed',b.dataset.junto===(K==='uni'&&aba==='mapa'?zoomJ:K))}
let zoomJ='uni';
function olhaJ(k,ms=600){const l=GRUPO.filter(q=>DD[q]&&(k==='uni'||q===k)).flatMap(q=>DD[q].R);const c=innerWidth<760&&!$('#cartao').hidden?$('#cartao').offsetHeight+10:0,s=$('#sub').hidden?0:40;if(l.length)Mapa.cabe(l.map(r=>Mapa.xy(r.la,r.lo)),ms,k==='uni'?[102+s,50,22+c,22]:emRumo()?[110+s,30,26+c,30]:[136+s,36,40+c,36])} // no mapa dos dois, a fileira do alto aproxima um deles
function vistaJ(v){if(K!=='uni'||aba!=='mapa'||mapaK!=='uni')return;const m=GRUPO.map(k=>[Math.min(...(DD[k]?.R||[]).map(r=>{const[x,y]=Mapa.xy(r.la,r.lo);return Math.hypot(x-v.x,y-v.y)})),k]).sort((a,b)=>a[0]-b[0])[0],z=v.s<.5?'uni':m[1];if(z!==zoomJ){zoomJ=z;pintaJ()}}
const horasJ=d=>{const o=GRUPO.map(k=>SS[k]?.[d]?.o).filter(Boolean);return o.length?[Math.min(...o.map(x=>x[0])),Math.max(...o.map(x=>x[1]))]:null}; // do primeiro que abre ao último que fecha
const placaJ=o=>{const P=PARQUES[o.k];return`<span class="fa" style="--k:${placaCor(o.k,'_')}">${ic(o.k,o.a0)}<span data-c="${esc(P.curto)}">${esc(P.curto)} · ${esc(P.areas[o.a0][1])}</span></span>`}; // parque e parte do parque, no alto do cartão
const cartaoJ=(h,v,am)=>{const P=PARQUES.uni,tem=p=>p?.ks.some(k=>GRUPO.includes(k)),o=horasJ(h),n=Date.now();return`<button data-parque="uni" class="lg3 ${todos?'at':''}" style="background:linear-gradient(${P.ceu.join(',')})">${cena('uni','xMaxYMax slice')}${tem(v)?'<em>Hoje</em>':tem(am)?'<em class="am">Amanhã</em>':''}<span><b style="font-family:${ff(P.f)}">${P.nome}</b>${P.lema}</span></button>`};
