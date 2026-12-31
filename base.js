// Dados, previsão e roteiro. Tudo roda no celular de quem abre: sem servidor e sem cadastro.
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],TZ='America/New_York',API='https://api.themeparks.wiki/v1/entity/';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>`&#${x.charCodeAt(0)};`);
// tempo de fila como a família lê: 45 min, 1h, 1h15 (tn sem a unidade, tg com o min pequeno, uns no meio de frase)
const tn=m=>{m=Math.round(m);return m<60?`${m}`:`${Math.floor(m/60)}h${m%60?String(m%60).padStart(2,'0'):''}`},tm=m=>tn(m)+(Math.round(m)<60?' min':''),tg=m=>tn(m)+(Math.round(m)<60?' <small>min</small>':''),uns=m=>Math.round(m)<60?`uns ${tm(m)}`:`cerca de ${tn(m)}`;
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const fmt=(o,l='pt-BR')=>{const f=new Intl.DateTimeFormat(l,{timeZone:TZ,...o});return d=>f.format(d)};
const hm0=fmt({hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),hm=t=>hm0(t).replace(/^0(?=\d:)/,''),iso=fmt({year:'numeric',month:'2-digit',day:'2-digit'},'sv-SE');
const HR=36e5,dia=(t=Date.now())=>iso(t-4*HR); // o dia do parque só vira às 4h da manhã
const hora=t=>{const[a,b]=hm(t).split(':'),h=+a+b/60;return h<4?h+24:h};
const crase=s=>(/^1:/.test(s)?'à ':'às ')+s;
const hh=x=>{const m=Math.round(x*60);return`${Math.floor(m/60)%24}:${String(m%60).padStart(2,'0')}`};
const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),r5=x=>Math.round(x/5)*5,media=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const med=a=>{a=a.filter(x=>x!=null).sort((x,y)=>x-y);const n=a.length;return n?n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2:null};
const junta=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);
const tom=(a,b,t)=>{const f=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));a=f(a);b=f(b);return'#'+a.map((x,i)=>Math.round(x+(b[i]-x)*t).toString(16).padStart(2,'0')).join('')};
const B62='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

const TIPOS={mr:['Montanha-russa','Montanha-russa'],si:['Simulador','Simulador'],dk:['Passeio','Passeio temático'],bc:['Barco','Passeio de barco'],ag:['Água','Aventura na água'],ql:['Queda livre','Queda livre'],gg:['Gira-gira','Gira-gira'],al:['Tiro ao alvo','Tiro ao alvo'],tr:['Trem','Trem'],cr:['Carros','Carros'],sh:['Show','Show'],ci:['Cinema','Cinema'],pe:['Personagens','Encontro com personagens'],an:['Safári','Safári'],tl:['Trilha','Trilha a pé'],ij:['Jogo','Jogo interativo']};
const NIVEL=['','Conto de Fadas','Passeio Mágico','Aventura','Coração na Boca'],NIVELD=['','bem suave','leve','médio','radical'],NOTAS=['','1 e 2','3 e 4','5 a 7','8 a 10']; // nota de radical de cada nível
const LEVES=new Set(['sh','ci','tl','tr','pe','ij']); // passeiam bem, mas não são o que se corre para fazer
const DURA={mr:6,si:9,dk:9,bc:13,ag:10,ql:6,gg:5,al:9,tr:15,cr:7,sh:22,ci:16,pe:7,an:22,tl:22,ij:10};

let K=null,D=null,L=null;           // parque aberto, ficha dele e leitura ao vivo
const DD={},LL={},HH={},SS={},hAt={};
let fui=new Set(ls.get('jafui',[])),fuiDia=ls.get('fuidia',{}),avisos=ls.get('avdia','')===dia()?ls.get('avisos',{}):{},gui=ls.get('gui',129),eu=null,clima=ls.get('clima',null);
const feito=id=>fui.has(id)&&(!fuiDia[id]||fuiDia[id]===dia()); // já foi hoje? A marca de outro dia não conta na segunda visita
const naoQ=new Set(ls.get('naoquero',[])),quer=id=>!naoQ.has(id); // o que a pessoa tirou do cronograma com "Não quero ir"
const comGui=r=>r.h>=0&&r.h<=gui,calmo=r=>r.m.includes('b');

/* ficha do parque */
function prepara(j,k){
  j.k=k;j.R=j.r.map((x,i)=>({i,k,id:x[0],n:x[1],a:x[2],t:x[3],e:x[4],h:x[5],m:x[6],d:x[7],la:x[8],lo:x[9],o:x[10],oq:x[11]||'',cr:x[12]||'',es:x[13]||3,ra:x[14]||0,kmh:Math.abs(x[15]||0),uns:x[15]<0,mo:x[3]==='ag'&&x[6].includes('m')?/encharc|molha muito/.test(x[12]||'')?2:1:0})); // mo: 1 molha, 2 encharca; kmh: velocidade máxima; uns: só há estimativa
  j.by=Object.fromEntries(j.R.map(r=>[r.id,r]));j.C=j.c.map(x=>({id:x[0],n:x[1],a:x[2],t:x[3],d:x[4],la:x[5],lo:x[6]}));
  j.G=(j.g||[]).map((x,i)=>({id:'*'+x[0]+i,g:x[0],c:x[1],n:x[2],a:x[3],la:x[4],lo:x[5],d:x[6],pe:x[7],pr:x[8],ate:x[9],onde:x[10],talvez:x[11]&1,perto:x[11]&2})); // pretzel doce (p) e chocolate quente (c)
  const n=j.R.length;j.anda=(a,b)=>{if(a===b)return 0;if(a>b)[a,b]=[b,a];return j.w[a*n-a*(a+1)/2+b-a-1]*10};
  passado(j);return j}
// Cada dia abre e fecha numa hora. Para comparar, a manhã (até as 14h) e a noite (depois das 17h) do dia antigo esticam até a hora do dia escolhido.
// Testado com os dias 23 a 28/12: o erro da manhã caiu de 20 para 19 min no Epic, de 16 para 15 no Hollywood e de 14 para 13 no SeaWorld.
const horario=(j,d)=>{const o=SS[j.k]?.[d]?.o;return o?[hora(o[0]),hora(o[1]-6e4)+1/60]:j.ab?.[d]||null};
const casa=(x,a,b)=>x<a[0]?b[0]+x-a[0]:x<14?14-(14-x)*(14-b[0])/(14-a[0]):x>17&&a[1]>17.2?17+(x-17)*(b[1]-17)/(a[1]-17):x;
const le=(p,x)=>{const i=x-7.5,a=Math.floor(i),t=i-a,u=p[a]??null,v=p[a+1]??null;return u!==null&&v!==null?u+(v-u)*t:t<.5?u:v};
function passado(j,alvo=dia()){ // junta os dias que vêm no app com os que este celular já buscou
  const T={},x=ls.get('dias:'+j.k,{}),h=dia();j.dias.forEach((d,i)=>T[d]=id=>j.h[id]?.[i]);for(const d in x)T[d]=id=>x[d][id];
  j.ds=Object.keys(T).filter(d=>d<h||d===h&&alvo>h).sort().slice(-7);const al=horario(j,alvo),hs=j.ds.map(d=>{const b=horario(j,d);return al&&b&&(Math.abs(al[0]-b[0])>.1||Math.abs(al[1]-b[1])>.6)?b:null});
  for(const r of j.R){r.ps=j.ds.map((d,n)=>{const s=T[d](r.id);if(!s)return Array(17).fill(null);const p=[...s].map(c=>c==='-'?null:B62.indexOf(c)*5);return hs[n]?p.map((_,i)=>le(p,casa(i+7.5,al,hs[n]))):p});
    r.md=Array.from({length:17},(_,i)=>{const v=r.ps.map(p=>p[i]).filter(x=>x!==null);return v.length>=Math.min(3,j.ds.length)?med(v):null});r.pop=Math.max(0,...r.md);r.rp=undefined;
    const a=r.md.findIndex(v=>v!==null),z=r.md.findLastIndex(v=>v!==null),I=al?al[0]:9,F=al?al[1]:22;r.de=a<0?0:a+7<=I+.6?Math.min(a+7,I):a+7;r.ate=z<0||z+8>=F-.9?99:z+7.7}}
const inicioDia=d=>{const z=Date.parse(d+'T12:00:00Z');return Date.parse(d+'T07:00:00Z')+(12-hora(z))*HR}; // 7h em Orlando
function compacta(ent,d){ // histórico de um dia vira 17 letras por brinquedo (7h às 23h)
  const t0=inicioDia(d),o={};
  for(const e of ent){const H=(e.history||[]).map(r=>[Date.parse(r.time),r.status==='OPERATING'&&Number.isFinite(r.queue?.STANDBY?.waitTime)?r.queue.STANDBY.waitTime:null]);if(!H.some(x=>x[1]!==null))continue;
    let j=-1,s='',v=[];for(let i=0;i<102;i++){const t=t0+6e5*i+3e5;while(j+1<H.length&&H[j+1][0]<=t)j++;if(j>=0&&H[j][1]!==null)v.push(H[j][1]);if(i%6===5){s+=v.length>2?B62[Math.min(61,Math.round(media(v)/5))]:'-';v=[]}}o[e.id]=s}
  return o}

/* internet */
async function busca(u,ms=2e4){const r=await fetch(u,{signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error(r.status);return r.json()}
function leLive(j,d){
  const q={},sh=[],co={},n=v=>Number.isFinite(v)?v:null;
  for(const e of j.liveData||[]){const f=e.queue||{},st=(e.showtimes||[]).filter(s=>s.startTime).map(s=>[Date.parse(s.startTime),s.endTime?Date.parse(s.endTime):null,s.type]),op=st.filter(s=>s[2]==='Operating');
    if(d.by[e.id]){const x=q[e.id]={s:e.status||'',w:e.status==='OPERATING'?n(f.STANDBY?.waitTime):null};
      if(e.forecast?.length>3){x.f=Array(17).fill(null);for(const p of e.forecast){const h=Math.floor(hora(Date.parse(p.time)))-7;if(h>=0&&h<17)x.f[h]=n(p.waitTime)}}
      if(f.RETURN_TIME)x.v=[f.RETURN_TIME.state,f.RETURN_TIME.returnStart?Date.parse(f.RETURN_TIME.returnStart):null];
      if(f.PAID_RETURN_TIME)x.p=[f.PAID_RETURN_TIME.state,f.PAID_RETURN_TIME.returnStart?Date.parse(f.PAID_RETURN_TIME.returnStart):null,f.PAID_RETURN_TIME.price?.formatted||''];
      const oh=(e.operatingHours||[]).filter(z=>z.type==='Operating'&&z.startTime&&z.endTime);if(oh.length)x.hr=[Date.parse(oh[0].startTime),Date.parse(oh.at(-1).endTime)];if(f.SINGLE_RIDER)x.g=1;if(op.length)x.o=[op[0][0],op.at(-1)[1]];else if(st.length)x.t=st.map(s=>s[0]).sort((a,b)=>a-b)}
    else if(e.entityType==='SHOW'&&st.length)sh.push({id:e.id,n:e.name.replace(/[™®]/g,''),t:st.filter(s=>s[2]!=='Operating').map(s=>s[0]).sort((a,b)=>a-b),o:op[0]?[op[0][0],op.at(-1)[1]]:null});
    else if(e.entityType==='RESTAURANT'){const m=(e.diningAvailability||[]).map(x=>n(x.waitTime)).filter(x=>x!==null);co[e.id]=[e.status||'',m.length?Math.min(...m):null]}}
  return{at:Date.now(),q,sh,co}}
let lei=null;const leituras=()=>lei??=ls.get('leituras',{});
function guarda(){ // anota as leituras de hoje neste celular
  const t=Math.round(L.at/6e4),h=dia();let s=leituras();if(s.day!==h)s={day:h,r:{}};
  for(const i in L.q){const q=L.q[i],w=q.s==='OPERATING'?q.w:-1;if(w===null)continue;const a=s.r[i]||=[],u=a.at(-1);if(!u||u[1]!==w||t-u[0]>=10)a.push([t,w])}
  lei=s;ls.set('leituras',s)}
async function vivo(k){
  const d=DD[k],t0=Date.now(),j=await busca(API+PARQUES[k].id+'/live');if(Date.now()-t0>3e4)throw Error('velho'); // o celular dormiu no meio do pedido: estas filas são de antes
  const x=leLive(j,d);if(!Object.keys(x.q).length)throw Error('vazio');
  LL[k]=x;ls.set('vivo:'+k,x);if(k===K){L=x;guarda()}return x}
async function historico(k){ // o que aconteceu hoje, desde cedo
  if(Date.now()-(hAt[k]||0)<18e5)return;hAt[k]=Date.now();
  try{const j=await busca(API+PARQUES[k].id+'/history'+(iso(Date.now())!==dia()?'?date='+dia():'')),o={};for(const e of j.entities||[])if(DD[k].by[e.id])o[e.id]=(e.history||[]).map(r=>[Math.round(Date.parse(r.time)/6e4),r.status==='OPERATING'?r.queue?.STANDBY?.waitTime??null:-1]).filter(r=>r[1]!==null);HH[k]=o;return true}
  catch{hAt[k]=Date.now()-15e5}}
async function agenda(k){ // horários de abrir e fechar
  if(SS[k])return SS[k];const g=ls.get('hor:'+k,null);if(g?.dia===dia())return SS[k]=g.d;
  try{const j=await busca(API+PARQUES[k].id+'/schedule'),o={};for(const x of j.schedule||[]){const d=o[x.date]||={};const a=[Date.parse(x.openingTime),Date.parse(x.closingTime)];
    if(x.type==='OPERATING')d.o=d.o?[Math.min(d.o[0],a[0]),Math.max(d.o[1],a[1])]:a;else if(x.type==='EXTRA_HOURS'||/early/i.test(x.description||''))d.e=a}
    ls.set('hor:'+k,{dia:dia(),d:o});SS[k]=o;if(DD[k])passado(DD[k]);return o}catch{if(g?.d)SS[k]=g.d;return g?.d||{}}}
const espDias={};
async function diasQueFaltam(k){if(Date.now()-(espDias[k]||0)<18e5)return 0; // dias novos, um por vez, até uma semana atrás
  const j=DD[k],x=ls.get('dias:'+k,{}),tem=new Set([...j.dias,...Object.keys(x)]);let novo=0,mal=0;espDias[k]=Date.now();
  for(let i=1;i<=6;i++){const d=dia(Date.now()-i*24*HR);if(tem.has(d))continue;
    try{const r=await busca(`${API}${PARQUES[k].id}/history?date=${d}`,4e4);x[d]=compacta(r.entities||[],d);novo++}catch{mal=1;break}}
  if(!mal)espDias[k]=0;
  if(novo){for(const d of Object.keys(x).sort().slice(0,-7))delete x[d];ls.set('dias:'+k,x);passado(j)}return novo}
async function tempo(){
  if(clima&&Date.now()-clima.at<18e5)return;
  try{const j=await busca('https://api.open-meteo.com/v1/forecast?latitude=28.44&longitude=-81.49&current=temperature_2m,apparent_temperature,weather_code&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America%2FNew_York&forecast_days=14',12e3);
    clima={at:Date.now(),t:j.current.temperature_2m,s:j.current.apparent_temperature,c:j.current.weather_code,h:{},d:{}};
    const h=j.hourly,d=j.daily;h.time.slice(0,48).forEach((t,i)=>clima.h[t.slice(0,13)]=[Math.round(h.temperature_2m[i]),h.precipitation_probability[i],h.weather_code[i]]);d.time.forEach((t,i)=>clima.d[t]=[d.weather_code[i],Math.round(d.temperature_2m_max[i]),Math.round(d.temperature_2m_min[i]),d.precipitation_probability_max[i]]);ls.set('clima',clima);return true}catch{}}

/* horário e previsão */
const expediente=(k=K,d=dia())=>k==='uni'?horasJ(d):SS[k]?.[d]?.o||null;
const fecha=(k=K)=>{const o=expediente(k);return o?hora(o[1]-6e4)+1/60:22},abreH=(k=K)=>{const o=expediente(k);return o?hora(o[0]):9};
function ponto(v,x){const i=x-7.5,a=Math.floor(i),t=i-a,p=v[a]??null,q=v[a+1]??null;if(p!==null&&q!==null)return p+(q-p)*t;if(p!==null)return p;if(q!==null)return q;for(let d=1;d<18;d++){const m=v[a-d]??v[a+1+d];if(m!=null)return m}return null}
const costume=r=>L?.q[r.id]?.f||r.md; // previsão do próprio parque quando existe; senão, os dias anteriores
function previsto(r,x,t){ // mistura a fila de agora com o costume do horário (testado com os dias 23 a 28/12)
  const q=L?.q[r.id],v=costume(r),b=ponto(v,x);if(!q||q.w===null||t==null)return b;if(b===null)return q.w;
  const d=Math.max(0,x-t);let l=d<=1?1-.4*d:d<=2?.6-.2*(d-1):d<=3?.4-.2*(d-2):.2;if(r.k==='ak')l=Math.max(l,.5);
  const b0=ponto(v,t),f=b0===null?1:1+(lim(q.w/Math.max(5,b0),.5,2)-1)*.75;return Math.max(0,l*q.w+(1-l)*b*f)}
function serie(id){const s=leituras(),m=s.day===dia()?s.r?.[id]||[]:[],z=(inicioDia(dia())-2*HR)/6e4;return[...(HH[D?.by[id]?.k||K]?.[id]||[]),...m.map(x=>[...x,1])].filter(x=>x[0]>=z).sort((a,b)=>a[0]-b[0])}
// O histórico pode vir até 1h atrasado: mudança vista só neste celular só vale com leitura anterior recente.
const certo=(s,i)=>!s[i][2]||(i>0&&s[i-1][2]===1&&s[i][0]-s[i-1][0]<=20);
function estuda(r){
  const q=L?.q[r.id]||{s:'',w:null},T=L?.at||Date.now(),t=T/6e4,h=hora(T),s=serie(r.id).filter(x=>x[0]<=t+1),o={...r,q,w:q.w,on:q.s==='OPERATING',tr:0,g:null,tip:''};
  if(!o.on){let i=s.length-1;while(i>0&&s[i][1]===-1&&s[i-1][1]===-1)i--;if(i>=0&&s[i]?.[1]===-1&&certo(s,i))o.desde=s[i][0]*6e4;o.kind='off';o.nota=99;return o}
  const u=s.findLastIndex(x=>x[1]===-1),v=u>=0?s[u+1]:null;if(v&&u>0&&t-v[0]<=40&&certo(s,u+1)&&s.slice(0,u).some(x=>x[1]>=0))o.volta=v[0]*6e4;
  if(o.w===0&&!r.pop)o.w=null;if(o.w===null){o.kind='ok';o.nota=5;return o}
  const a=s.filter(x=>x[0]<=t-60).at(-1);if(a&&a[1]>=0&&(!a[2]||t-a[0]<=90))o.tr=o.w-a[1];
  const ref=ponto(costume(r),h);o.ref=ref===null?null:r5(ref);if(ref)o.g=o.w/Math.max(5,ref);
  const F=Math.min(fecha(r.k),fechaR(r));let b=null;for(let x=Math.floor(h)+1.5;x<=F-.75;x++){const p=previsto(r,x,h);if(p!==null&&(b===null||p<b[0]-3))b=[p,x]}
  if(b){o.low=[r5(b[0]),Math.floor(b[1])]}
  const ec=b?o.w-b[0]:0;
  const com=q.f?`previsto para este horário (${tm(o.ref)})`:`normal deste horário (${tm(o.ref)})`;
  if(o.ref===null){o.kind='ok';o.tip='Ainda sem histórico para comparar.'}
  else if((!b||ec<=lim(o.w*.2,8,12))&&(o.g<1.25||o.w<=15)){o.kind='now';o.tip='Até fechar, não deve ficar bem menor que isso.'}
  else if(o.g<=.85){o.kind='now';o.tip=`Abaixo do ${com}.`+(ec>=20?` Perto das ${o.low[1]}h pode cair para ${uns(o.low[0])}.`:'')}
  else if(ec>=20&&b[0]<=o.w*.65){o.kind='later';o.tip=`Perto das ${o.low[1]}h deve cair para ${uns(o.low[0])}.`}
  else{o.kind='ok';o.tip=o.g>=1.25?`Acima do ${com}.`:q.f?`Dentro do ${com}.`:`Normal para este horário (${tm(o.ref)}).`}
  // vale a pena: o quanto é imperdível, menos o tempo de fila e o que se ganha esperando; shows e personagens vêm depois
  const p=aPe(r);o.nota=o.w*.02+Math.max(0,o.w-60)*.005+(o.low?Math.max(0,o.w-o.low[0])*.014:0)+lim(o.tr/200,-.1,.1)-MERITO(r)+(LEVES.has(r.t)?.8:0)+(p===null?0:Math.min(.5,p/30))+(K==='uni'?idaJ(r.k):0)+(gela(r)?1.6:0);return o}
const KIND={now:'Vá agora',ok:'Pode ir',later:'Melhor depois'};

/* distância */
const metros=(a,b)=>{const y=(a.la-b.la)*111320,x=(a.lo-b.lo)*111320*Math.cos(a.la*Math.PI/180);return Math.hypot(x,y)};
const dentro=()=>eu&&D&&[...D.R,...D.C].some(r=>metros(eu,r)<350);
const MEIO={epic:[28.4405,-81.4478],usf:[28.4779,-81.4682],ioa:[28.4713,-81.4712],mk:[28.4189,-81.5815],ep:[28.3715,-81.55],hs:[28.3568,-81.5606],ak:[28.3574,-81.5899],sw:[28.4099,-81.4614]}; // o meio de cada parque
const perto=k=>DD[k]?Math.min(...[...DD[k].R,...DD[k].C].filter(r=>r.la).map(r=>metros(eu,r))):1/0;
async function parqueDaqui(){const c=Object.keys(MEIO).filter(k=>metros(eu,{la:MEIO[k][0],lo:MEIO[k][1]})<900);if(!c.some(k=>k!==K))return null;await Promise.all(c.map(carrega));const m=c.map(k=>[perto(k),k]).sort((a,b)=>a[0]-b[0])[0];return m&&m[1]!==K&&m[0]<350&&m[0]+Math.max(40,Math.min(150,eu.p))<perto(K)?m[1]:null} // em qual dos parques a pessoa está
const aPe=x=>{const m=dentro()?metros(eu,x):1/0;return m<2e3?Math.max(1,Math.round(m*1.35/65)):null}; // minutos; do outro lado da cidade não é a pé

/* o padrão se repete? compara cada dia com a mediana dos outros */
function repete(ps,md){
  if(ps.length<3)return null;const cs=[],er=[];
  ps.forEach((p,i)=>{const o=ps.filter((_,j)=>j!==i),m=md.map((_,h)=>med(o.map(x=>x[h]))),X=[],Y=[];for(let h=0;h<17;h++)if(p[h]!==null&&m[h]!==null){X.push(p[h]);Y.push(m[h])}
    if(X.length<6)return;const a=media(X),b=media(Y);let sxy=0,sx=0,sy=0;X.forEach((x,j)=>{sxy+=(x-a)*(Y[j]-b);sx+=(x-a)**2;sy+=(Y[j]-b)**2});if(sx>0&&sy>0)cs.push(sxy/Math.sqrt(sx*sy));
    for(let h=2;h<12;h++)for(const d of[2,3])if(p[h]!==null&&m[h]!==null&&p[h+d]!=null&&m[h+d]!=null){const l=d===2?.4:.2,f=lim(p[h]/Math.max(5,m[h]),.5,2);er.push(Math.abs(l*p[h]+(1-l)*m[h+d]*(1+(f-1)*.75)-p[h+d]))}});
  if(!cs.length)return null;const c=med(cs);return{c,e:er.length?Math.round(media(er)):null,t:c>=.7?'Repete bem':c>=.5?'Repete mais ou menos':'Muda muito'}}
function parqueDias(Q=D.R){ // curva média do parque (ou de um grupo) em cada dia, descontando brinquedo parado
  const G0=Q.filter(r=>r.pop>=10),R=G0.length?G0:Q.filter(r=>r.pop>0),b=Array.from({length:17},(_,h)=>{const v=R.filter(r=>r.md[h]!==null);return v.length>=R.length*.5?media(v.map(r=>r.md[h])):null});
  const cur=f=>b.map((x,h)=>{if(x===null)return null;let a=0,c=0,n=0;for(const r of R){const w=f(r,h);if(w!=null&&r.md[h]!==null){a+=w;c+=r.md[h];n++}}return c&&n>=R.length*.5?x*a/c:null});
  return{b,ps:D.ds.map((_,i)=>cur((r,h)=>r.ps[i][h])),cur,R}}
function hojeEm(id,x,s=serie(id)){const t=(inicioDia(dia())+(x-7)*HR)/6e4;let v=null;for(const p of s){if(p[0]>t)break;v=p[1]}return v===-1?null:v}

/* comer: quanto tempo a mais se perde no restaurante em cada hora de um dia cheio (minutos) */
const DIG=1.5,ALM=12.5,LOTA=[[10.5,5],[11,8],[11.5,15],[12,25],[12.5,30],[13,30],[13.5,22],[14,14],[14.5,8],[15,5],[17,8],[17.5,15],[18,24],[18.5,28],[19,26],[19.5,18],[20,10],[21,5]];
const lota=h=>{const n=LOTA.findIndex(x=>x[0]>h);if(n<1)return n?LOTA.at(-1)[1]:LOTA[0][1];const[a,b]=[LOTA[n-1],LOTA[n]];return a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0])};

/* frio: sair molhado num dia de 15 graus não é passeio */
const grau=d=>clima?.d?.[d]?.[1]??null, // a máxima prevista do dia
  gelado=(r,d)=>{const g=grau(d);return!!r.mo&&g!==null&&g<(r.mo>1?20:15)}, // nem na hora mais quente
  solR=(r,d)=>{const g=grau(d);return r.mo&&g!==null&&g<25?[11,16.5]:null}, // em dia fresco, só no meio do dia
  friaR=(r,d,ja)=>gelado(r,d)||!!ja&&!!solR(r,d)&&hora(Date.now())>16.5,
  gela=r=>!!r.mo&&!!clima&&Date.now()-clima.at<3*HR&&Math.min(clima.t,clima.s)<(r.mo>1?18:13); // agora mesmo

/* cronograma: testa muitas ordens e fica com a que rende mais */
// ids: {id: 1 normal, 2 não abro mão, 3 só entra na digestão}
// o: ini, fim, folga (h depois de fechar), vivo, come ([[hora, nome]]), leve (até que horas só vale calmo), de (de onde sai)
let jaVai=new Set; // o que já está no plano de um dia anterior da viagem
const VALOR=[0,.3,.6,1.05,1.8,2.9],REP=[0,.2,.25,.35,.5,.6],rep=r=>fui.has(r.id)?REP[r.es]:1,VALE0=r=>(VALOR[r.es]+r.pop/250)*rep(r),MERITO=r=>([0,.35,.65,1.05,1.7,2.4][r.es]+r.pop/250)*rep(r),VALE=r=>VALE0(r)*(jaVai.has(r.id)&&!fui.has(r.id)?REP[r.es]+.1:1), // imperdível vale quase dez vezes um de criança pequena; repetir vale menos
  CANSA=.15,RESPIRO=5/60; // 5 min por brinquedo para sair, juntar todo mundo e pegar a mochila
const abreR=r=>{const q=L?.q[r.id],h=q?.hr?hora(q.hr[0]):r.de||0;return q?.s==='OPERATING'?Math.min(h,hora(L.at)):h}, // já ligado antes da hora: é a entrada antecipada
  fechaR=r=>{const q=L?.q[r.id]?.hr;return q?hora(q[1]-6e4)+1/60:r.ate??99}; // hora do próprio brinquedo: oficial hoje; nos outros dias, a que se viu
const abertoAs=(r,x)=>x>=abreR(r)-.02&&x<=fechaR(r)-.05;
function planeja(ids,o){
  const vale=o.vale||VALE,come=o.come||[],N=Object.keys(ids).map(id=>D.by[id]).filter(Boolean),J=N.map(r=>o.sol?.(r)||null),t0=o.vivo?(L?hora(L.at):o.ini):null,L0=o.feixe||(N.length>12?120:200),mem={},custo=w=>w*.009+Math.max(0,w-40)*.012,obj=e=>e.v-e.z-(e.t-o.ini)*CANSA; // ficar mais tarde só para esperar também cansa
  const esp=(r,x)=>{const c=r.i+'|'+Math.round(x*12);return mem[c]??=(()=>{const p=previsto(r,x,t0);return p===null?15:Math.max(3,p)})()};
  const e0={t:o.ini,u:o.de,v:0,x:0n,p:0,l:o.leve||0,f:0,z:0,q:0};
  // meia hora de folga, quando tudo está cheio
  const pausa=e=>o.prim&&!e.x||e.q>2||e.n?.livre||e.t+1.2>=o.fim||e.p<come.length&&e.t+.4>=come[e.p][0]?null:{...e,t:e.t+.75,z:e.z+(e.n?.34:.9),q:e.q+1,a:e,n:{livre:1,t:e.t,i:-1}};
  // acabou tudo cedo: tempo livre até a hora do almoço, para o dia não terminar de manhã (espera: 1 pode, 2 está tentando)
  const espera=e=>{const c=come[e.p],q=c?c[0]-e.t:0;return o.espera!==2||!c||c[1]!=='Almoço'||!e.x||e.q>2||e.n?.livre||q<.4||q>2.5||c[0]+1>=o.fim?null:{...e,t:c[0],z:e.z+.34+q*.1,q:e.q+1,a:e,n:{livre:1,t:e.t,i:-2}}};
  // do ponto em que se está até sair do próximo brinquedo; a refeição entra sozinha quando chega a hora
  const segue=(e,n)=>{const r=N[n],bit=1n<<BigInt(n),pr=o.prim&&!e.x;if(e.x&bit||pr&&r.id!==o.prim)return null;
    let t=e.t,l=e.l,p=e.p,at=0,z=null;if(!pr&&p<come.length&&t>=come[p][0]-.1){if(come[p][1]==='Almoço')t=Math.max(t,ALM);z={t,nome:come[p][1]};at=Math.max(0,t-come[p][0])*.8;t+=.75+lota(t)/60;l=t+DIG;p++}
    const m=e.u==null?(dentro()?metros(eu,r)*1.35:330):D.anda(e.u,r.i),c0=t+m/65/60,cal=calmo(r);let ch=!pr&&c0<t0+.25&&t0>=abreR(r)&&L?.q[r.id]?.s==='CLOSED'?t0+.25:c0,w=esp(r,ch); // ainda fechado logo depois da hora: conta como quem abre em uns 15 min
    if(!cal&&!pr){for(let y=0;y<2&&ch+w/60<l;y++){ch=l-w/60;w=esp(r,ch)}ch=Math.max(ch,l-w/60)} // a fila também conta como digestão
    if(o.nao&&!pr&&ch<o.nao[1]&&ch+(w+DURA[r.t])/60>o.nao[0]){ch=o.nao[1];w=esp(r,ch)} // a hora dos fogos fica livre
    const mol=J[n]&&!pr&&(ch<J[n][0]||ch>J[n][1]),fr=J[n]&&!pr?Math.max(0,ch-15,12.5-ch)*.35:0;if(mol&&ids[r.id]!==2)return null; // o que encharca, só nas horas mais quentes, e de preferência das 12h30 às 15h
    const emb=ch+w/60,F=pr&&o.ate||o.fim;if(ch>F-.08||emb>F+(o.folga||0)||!abertoAs(r,ch))return null;
    return{t:emb+DURA[r.t]/60+RESPIRO,u:r.i,x:e.x|bit,p,l,q:e.q,f:e.f+w,z:e.z+custo(w)+at+(ch-c0)*.5,v:e.v-Math.min(1.2,fr)+(o.antes===r.id&&!e.x?.15:0)+(pr?9:ids[r.id]===2?5:ids[r.id]===3?ch<l?(.24+VALOR[r.es]*.25)*(fui.has(r.id)||jaVai.has(r.id)?.6:1):-9:vale(r)),a:e,n:{r,i:n,t:ch,w:Math.round(w),m:Math.round(m),c:ch<l,z,emb,l}}};
  // ajuste fino: põe, tira, troca e muda de lugar (um ou dois seguidos) enquanto o dia melhora
  const ordem=e=>{const s=[];for(;e?.n;e=e.a)s.unshift(e.n.i);return s},testa=s=>{let e=e0,b=e0;for(const n of s){e=n<-1?espera(e):n<0?pausa(e):segue(e,n);if(!e)return null;if(obj(e)>obj(b))b=e}return b};
  const afina=m=>{const tenta=q=>{const e=testa(q);if(e&&obj(e)>obj(m)+.01){m=e;return true}return false};
    const passo=()=>{const s=ordem(m),fora=N.map((_,n)=>n).filter(n=>!s.includes(n)),T=s.length;
      for(let i=0;i<=T;i++)for(const n of fora)if(tenta(s.toSpliced(i,0,n))||i<T&&tenta(s.toSpliced(i,1,n)))return true;
      for(let i=0;i<T;i++){if(tenta(s.toSpliced(i,1)))return true;for(const z of[1,2]){if(i+z>T)break;const q=s.toSpliced(i,z);for(let j=0;j<=q.length;j++)if(j!==i&&tenta(q.toSpliced(j,0,...s.slice(i,i+z))))return true}
        for(let j=i+1;j<T;j++){const y=[...s];y[i]=s[j];y[j]=s[i];if(tenta(y))return true}}
      return false};
    for(let k=0;k<40&&passo();k++);return m};
  let melhor=e0;
  for(const taxa of[.015,.026,.04]){let feixe=[e0],bom=e0;
    for(let k=0;k<N.length+3&&feixe.length;k++){const nx=[];
      for(const e of feixe){for(const f of[pausa,espera]){const y=f(e);if(y)nx.push(y)}for(let n=0;n<N.length;n++){const y=segue(e,n);if(y)nx.push(y)}}
      nx.sort((a,b)=>(obj(b)-b.t*60*taxa)-(obj(a)-a.t*60*taxa));const vis=new Set;feixe=[];for(const e of nx){const c=e.u+'|'+e.x+'|'+Math.round(e.t*2)+'|'+e.p;if(vis.has(c))continue;vis.add(c);feixe.push(e);if(feixe.length>=L0)break}
      for(const e of feixe)if(obj(e)>obj(bom))bom=e}
    bom=afina(bom);if(obj(bom)>obj(melhor))melhor=bom}
  while(melhor.n?.livre)melhor=melhor.a;if(o.espera===1&&melhor.x&&!melhor.p&&come[0]?.[1]==='Almoço'&&melhor.t<come[0][0]-.1){const q=planeja(ids,{...o,espera:2});if(q.p&&q.v>obj(melhor))return q}const s=[];for(let e=melhor;e?.n;e=e.a){s.unshift(e.n);if(e.n.z)s.unshift({pausa:1,t:e.n.z.t,nome:e.n.z.nome,l:e.n.l})}const tem=new Set(s.map(x=>x.r?.id));
  return{s,v:obj(melhor),t:melhor.t,f:Math.round(melhor.f),p:melhor.p||0,fora:N.filter(r=>!tem.has(r.id)&&ids[r.id]!==3)}}

/* calendário */
const plano=d=>{const m=ls.get('plano',{});if(m[d])return{n:m[d].length?junta(m[d].map(k=>PARQUES[k].nome)):'Dia livre',ks:m[d].filter(k=>PARQUES[k]),meu:1};const v=VIAGEM[d];return v?{n:v[0],ks:v.slice(1)}:null};
const parqueDeHoje=()=>{const p=ls.get('parque',null),h=dia();if(p?.dia===h&&PARQUES[p.k])return p.k;const v=plano(h);if(v)return v.ks.filter(k=>GRUPO.includes(k)).length>1?'uni':v.ks[0]||null;return PARQUES[p?.k]?p.k:null};
function movimento(Q){ // a média de hoje, a previsão até fechar e os dias anteriores, prontos para o gráfico
  const {R,b,ps}=parqueDias(Q),F=fecha(),I=abreH(),h=hora(Date.now()),fe=fechado(),S=Object.fromEntries(R.map(r=>[r.id,serie(r.id)])),hoje=[],prev=[];
  const j=(f,x)=>{const m0=ponto(b,x);if(m0===null)return null;let a=0,c=0,n=0;for(const r of R){const w=f(r),m=ponto(r.md,x);if(w!=null&&m!==null){a+=w;c+=m;n++}}return c&&n>=R.length*.5?m0*a/c:null};
  if(R.length&&(!fe||Date.now()>(expediente()?.[1]||0))){for(let x=I;x<Math.min(h,F);x+=.5)hoje.push([x,j(r=>hojeEm(r.id,x,S[r.id]),x)]);
    if(h<F&&!fe){const w=Object.fromEntries(O.map(o=>[o.id,o.w])),v=j(r=>w[r.id],h);if(v!==null)hoje.push([h,v]);for(let x=Math.ceil(h*2)/2;x<=F;x+=.5)prev.push([x,j(r=>previsto(r,x,h),x)])}}
  return{R,ps,md:b,hoje:hoje.filter(p=>p[1]!==null),prev:prev.filter(p=>p[1]!==null),ini:I,fim:F,dias:nomeDias()}}
