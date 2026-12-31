// Seta que guia: a bússola do celular diz para onde a pessoa está virada, e a seta aponta para onde andar.
'use strict';
const dif=a=>((a%360)+540)%360-180; // diferença entre dois lados, de -180 (esquerda) a 180 (direita)
const Bussola=(()=>{
  const E=window.DeviceOrientationEvent,P=Math.PI/180,pede=typeof E?.requestPermission==='function',ios=!!E&&'webkitCompassHeading'in E.prototype,NORTE=-6.9; // em Orlando a bússola aponta uns 7° a oeste do norte do mapa
  let x=0,y=0,bruto=0,at=0,tem=false,nx=0,ny=0,tn=0,temN=false,atN=0,ua=0,tr=0,ini=0,cor=0,tm=0,dito=null,ouvindo=false,pode=!!E&&!(ios&&pede),negou=false,pediu=false,ruim=false,aoGirar=()=>{};
  const EV=['deviceorientation','deviceorientationabsolute'];
  function norte(e,t){ // no iPhone o giroscópio gira liso, mas começa de um lado qualquer; a bússola diz quanto somar a ele
    const w=e.webkitCompassHeading,p=e.webkitCompassAccuracy,b=Math.abs(e.beta||0);if(!(p>=0)||!isFinite(w)){if(t-atN>(temN?6e4:6e3))ruim=true;return} // precisão negativa quer dizer "sem leitura", e aí o iPhone manda 0, que parece o norte
    atN=t;ruim=p>45;if(Math.abs(dif(e.alpha-ua))>40*(t-tn)/1e3&&temN)tr=t;ua=e.alpha;const s=(w+e.alpha)*P,dt=t-tn;tn=t;
    if((window.orientation||0)!==0||b>(cor>3e3?60:80)||temN&&t-tr<250)return; // em pé ou girando depressa, a bússola se confunde: vale o giroscópio. Nos primeiros 3 s de leitura boa (cor) corrige sempre e depressa, porque o iPhone pode começar com a leitura de antes de bloquear a tela
    const k=temN?1-Math.exp(-Math.min(dt,200)/(cor<3e3?500:3e3)):1;nx+=(Math.sin(s)-nx)*k;ny+=(Math.cos(s)-ny)*k;temN=true;cor+=Math.min(dt,200)}
  function ouve(e){
    const t=performance.now(),i=typeof e.webkitCompassHeading==='number';let g;
    if(i&&e.alpha==null){if(!(e.webkitCompassAccuracy>=0))return;g=e.webkitCompassHeading*P}
    else{if(e.alpha==null||!i&&!e.absolute&&e.type!=='deviceorientationabsolute')return;if(i){norte(e,t);if(!temN)return}
      // o lado direito da tela, projetado no chão e girado 90° para a esquerda: não pula com o celular em pé, deitado ou torto
      const a=e.alpha*P,b=(e.beta||0)*P,c=(e.gamma||0)*P,o=(window.orientation??screen.orientation?.angle??0)*P,sA=Math.sin(a),cA=Math.cos(a),sB=Math.sin(b),sG=Math.sin(c),cG=Math.cos(c),
        l=Math.cos(o)*(cA*cG-sA*sB*sG)+Math.sin(o)*Math.cos(b)*sA,n=Math.cos(o)*(sA*cG+cA*sB*sG)-Math.sin(o)*Math.cos(b)*cA;
      if(Math.hypot(l,n)<.3)return;g=Math.atan2(-n,l)+(i?Math.atan2(nx,ny):0)}
    avanca(t,i);bruto=g+NORTE*P;if(!tem){tem=true;x=Math.sin(bruto);y=Math.cos(bruto)}tm||=setTimeout(avisa,60)}
  const TAU=ios?70:200,avanca=t=>{if(tem){const k=1-Math.exp(-(t-at)/TAU);x+=(Math.sin(bruto)-x)*k;y+=(Math.cos(bruto)-y)*k}at=t},lido=()=>Math.atan2(x,y)/P;
  function avisa(){tm=0;if(!ouvindo||!tem)return;avanca(performance.now());const h=lido();if(dito==null||Math.abs(dif(h-dito))>=1.5){dito=h;aoGirar()}if(Math.abs(dif(bruto/P-h))>1)tm=setTimeout(avisa,60)}
  function ativa(q){q=!!q&&pode;if(q===ouvindo)return;ouvindo=q;clearTimeout(tm);tm=0;tem=temN=ruim=false;dito=null; // a cada vez que liga, o giroscópio recomeça de outro lado: a conta do norte recomeça junto
    for(const n of EV)q?addEventListener(n,ouve):removeEventListener(n,ouve);if(q){cor=0;ini=tn=atN=tr=performance.now();setTimeout(()=>aoGirar(),2600)}}
  return{ativa,ios,
    // no iPhone, só dá para perguntar dentro de um toque; fora dele, isto só descobre se já foi liberado (quieto)
    async liga(quieto){if(!E||pode&&(pediu||ios)||quieto&&!ios)return pode;if(pede)try{const r=await E.requestPermission();pediu=true;pode=r==='granted';negou=r==='denied'}catch{}if(ouvindo&&!tem&&pode){ativa(false);ativa(true)}return pode},
    graus:()=>ouvindo&&tem?lido():null,get ruim(){return ouvindo&&ruim},get negou(){return negou},get procura(){return ouvindo&&!tem&&performance.now()-ini<2500},
    get pedir(){return pede&&!negou&&(ios?!pode:!pediu&&ouvindo&&!tem&&performance.now()-ini>=2500)},set aoGirar(f){aoGirar=f}}})();
/* quem anda mostra o lado certo pelo GPS, mesmo sem bússola */
let passos=[],anda={h:null,u:null,n:0,at:0,ja:false,gps:false},torta=false,tTorta=0,bTorta=0;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lado=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI;
function andando(){ // a cada posição nova
  const t=Date.now(),a=[eu.lo*97900,-eu.la*110574,t],v=eu.v,vel=v!=null&&isFinite(v);let c=null,gps=false;passos=passos.filter(p=>t-p[2]<3e4);const u=passos.at(-1);if(u&&dist(u,a)>6+3*(t-u[2])/1e3)passos=[]; // pulo do GPS não é passo de gente
  if(!passos.length||dist(passos.at(-1),a)>3)passos.push(a);
  if(eu.p<=40){if(vel&&v>=(anda.ja?.7:1)&&eu.h!=null&&isFinite(eu.h)&&eu.h>=0){c=eu.h;gps=true}
    else if(vel?v>=.3:t-passos.at(-1)[2]<5e3){const w=[...passos].reverse().find(p=>dist(p,a)>=(vel?10:18));if(w){c=lado(w,a);const r=[...passos].reverse().find(p=>dist(p,a)>=5);if(Math.abs(dif(lado(r,a)-c))>100){c=null;passos=[r]}}}} // devagar, no meio da multidão, o GPS não dá o lado: vale o rastro dos últimos metros. Deu meia-volta: esquece a ida
  if(c==null){anda.u=null;anda.n=0;anda.ja=false;if(vel&&v<.3)passos=[]}else{anda.n=anda.u!=null&&Math.abs(dif(c-anda.u))<=35?anda.n+1:1;anda.u=c;if(anda.n>1||anda.ja){anda.h=c;anda.at=t;anda.ja=true;anda.gps=gps}}
  const b=Bussola.graus(),z=b==null||!anda.ja?0:Math.abs(dif(b-anda.h)); // andando reto e a bússola teimando em outro lado por mais de 5 s: ferro ou ímã por perto, vale o GPS
  if(z<45){torta=false;tTorta=0}else if(z>65){if(!tTorta||Math.abs(dif(b-bTorta))>35){tTorta=t;bTorta=b;torta=false}else if(t-tTorta>(anda.gps?5e3:2e4))torta=true}}
function frente(){ // para onde a pessoa está virada
  const b=Bussola.graus(),g=anda.ja&&Date.now()-anda.at<6e3?anda.h:null; // parou: sem bússola não dá para saber se a pessoa já virou o corpo
  if(torta&&(g==null||b==null||Math.abs(dif(b-bTorta))>35)){torta=false;tTorta=0}
  return b==null||g!=null&&(torta||Bussola.ruim)?g:b}
/* o próximo trecho do caminho, a partir de onde a pessoa está: [pessoa, ponto da linha mais perto dela, ...] */
function ponto_(L,m){for(let i=1;i<L.length;i++){const l=dist(L[i-1],L[i]);if(l&&m<=l)return[L[i-1][0]+(L[i][0]-L[i-1][0])*m/l,L[i-1][1]+(L[i][1]-L[i-1][1])*m/l];m-=l}return L.at(-1)}
function adiante(p,erro,indo){ // para que lado andar agora: um ponto da linha à frente. Parado na saída, mais longe (26 m), para o erro do GPS não inverter o lado; já andando (indo), mais perto, para virar na hora certa. Longe da linha, a seta leva de volta
  const L=p.slice(1),t=Math.max(8,Math.min(20,erro||0)),w=Math.max(0,Math.min(1,(dist(p[0],p[1])-t)/t)),a=[p[1][0]+(p[0][0]-p[1][0])*w,p[1][1]+(p[0][1]-p[1][1])*w];let b,m=indo?18:26;
  for(;m>=6;m-=2){b=ponto_(L,m);const[x,y]=L[0],l=dist(L[0],b)**2;let torto=0;for(let i=2;i<m;i+=2){const q=ponto_(L,i),k=l?Math.max(0,Math.min(1,((b[0]-x)*(q[0]-x)+(b[1]-y)*(q[1]-y))/l)):0;torto=Math.max(torto,Math.hypot(x+(b[0]-x)*k-q[0],y+(b[1]-y)*k-q[1]))}if(torto<(indo?4:10))break}
  for(let i=2;dist(a,b)<3&&i<60;i+=2)b=ponto_(L,i); // o caminho que vai e volta passa de novo por aqui: vale o primeiro ponto longe o bastante para dar um lado. Nenhum: é a chegada
  return dist(a,b)<3?null:lado(a,b)}
function encontro(p,erro){ // longe da linha, a primeira curva é onde a pessoa chega nela
  const o=dist(p[0],p[1]);if(o<Math.max(8,Math.min(20,erro||0))*1.3)return null;const d=dif(lado(p[1],ponto_(p.slice(1),12))-lado(p[0],p[1]));return Math.abs(d)>40?{m:o,d}:null}
function viradas(p){ // as curvas de verdade do caminho inteiro: em cada ponto, compara os 12 m de antes com os 12 m de depois. m: a quantos metros do começo
  const L=p.slice(1),o=dist(p[0],p[1]),C=[];let c=0,v=null;for(let i=1;i<L.length;i++)c+=dist(L[i-1],L[i]);const G=[];for(let m=0;m<=c;m+=3)G.push(ponto_(L,m));
  for(let i=2;i+3<G.length;i++){const d=dif(lado(G[i],G[Math.min(G.length-1,i+4)])-lado(G[Math.max(0,i-4)],G[i]));if(v&&(Math.abs(d)<=40||d*v.d<0)){C.push(v);v=null}if(Math.abs(d)>40&&(!v||Math.abs(d)>Math.abs(v.d)))v={m:o+i*3,d}}
  if(v)C.push(v);return C}
/* a seta do cartão, o que ela diz, a ponta azul do mapa e o mapa que gira junto */
const FALA=[['Siga em frente',30],['Um pouco à ',60],['Vire à ',140],['É para trás',181]],daMao=d=>d<0?'esquerda':'direita',metro=m=>m<25?Math.max(5,Math.round(m/5)*5):Math.round(m/10)*10;
function viraSeta(){
  const f=frente(),r=emRumo(),e=$('#seta');if(Mapa.d)Mapa.vira(f);
  if(r&&f!=null&&aba==='mapa'){if(!Mapa.guiando)seguir();else if(r.g==null||Math.abs(dif(f-r.g))>4){r.g=f;Mapa.segue({r:-f*Math.PI/180})}}
  if(!r||!e||alvoM!==r.id)return;if(e.hidden!==(r.m==null))e.hidden=r.m==null;if(r.m==null)return;let t,p='',c='pedir',a=null;
  if(r.vt&&eu&&eu.at<r.vt-15e3&&Date.now()-r.vt<3e4)t='Achando vocês…'; // a tela acabou de acender e a posição ainda é a de antes
  else if(r.al==null){t='É aqui';p='Procure a entrada';c='aqui'}
  else if(Bussola.ruim&&!anda.ja){t='Bússola confusa';p='Faça um 8 no ar com o celular'}
  else if(f!=null){a=dif(r.al-f);const z=Math.abs(a),n=r.fl;let i=FALA.findIndex(x=>z<=x[1]);if(n!=null&&i!==n&&z<=FALA[n][1]+9&&z>=(n?FALA[n-1][1]:0)-9)i=n;r.fl=i; // perto do limite, a frase não fica piscando
    t=FALA[i][0]+(i===1||i===2?daMao(a):'');c=i?'':'ok';const w=r.cvs?.find(x=>x.m>r.av+2),v=r.cj||w&&{m:w.m-r.av,d:w.d};
    p=Bussola.ruim||torta?'Bússola confusa: faça um 8 no ar com o celular':eu?.p>30?'GPS fraco aqui: confira as placas':i===3?'Dê meia-volta até a seta ficar verde':i?'Gire até a seta ficar verde':r.m<25?'É logo ali':v?`${v.m<15?'Logo ali':`Em ${metro(v.m)} m`}, ${Math.abs(v.d)>145?'volte pela ':Math.abs(v.d)<60?'um pouco à ':'vire à '}${daMao(v.d)}`:`Siga a linha: faltam ${metro(r.m)} m`}
  else if(Bussola.pedir){t='Ligar a seta';p='Toque aqui e escolha Permitir'}
  else if(Bussola.procura)t='Achando o lado…';
  else{t='Ande uns passos';p='e a seta mostra o lado certo'}
  const k='sc '+c;if(e.className!==k)e.className=k;const T=$('#sg-t'),Q=$('#sg-p');if(T.textContent!==t)T.textContent=t;if(Q.textContent!==p)Q.textContent=p;
  r.gr=a==null?0:(r.gr||0)+dif(a-(r.gr||0));e.firstElementChild.style.transform=`rotate(${r.gr.toFixed(1)}deg)`} // soma sempre a menor volta: de 359° para 1° ela anda 2°, não o círculo inteiro
function seguir(){ // com a bússola ligada, o mapa anda e gira com quem está no caminho, até a pessoa arrastar com o dedo
  const r=emRumo(),a=Mapa.guiando;if(!r||!eu||aba!=='mapa'||mapaK!==K||!noMapa())return false;
  if(!a&&(alvoM!==r.id||Bussola.graus()==null||Mapa.dedo>Math.max(r.ini,r.cola||0)))return false; // só com a bússola lendo, e nunca por cima do dedo
  const[x,y]=Mapa.xy(eu.la,eu.lo),H=$('#mapa').clientHeight,c=innerWidth<760?$('#cartao').offsetHeight+16:16,t=H<330?8:$('#sub').hidden?56:96,q={x,y,oy:t+(H-c-t)*.74-H/2};
  if(!a){r.g=frente();q.r=-r.g*Math.PI/180;q.s=Math.min(4,Math.max(r.cola?1.8:2.2,r.cola?Mapa.v.s:0));$('[data-z=eu]').classList.add('on')}
  Mapa.segue(q);return true}
const bussola=()=>Bussola.ativa(!document.hidden&&!!K&&aba==='mapa'&&deu&&!!eu); // só com o mapa aberto, para poupar bateria
function ligaB(){ // no toque, antes de tudo. A localização só é pedida depois da resposta, para um aviso não cair em cima do outro
  const q=Bussola.pedir;let av=0,foi=0;const p=Bussola.liga().then(s=>{clearTimeout(av);if(foi)$('#aviso').onclick();bussola();viraSeta();if(q&&!s&&Bussola.negou)toast(`Sem a bússola, a seta só acerta o lado enquanto vocês andam. Para liberar, ${Bussola.ios?'feche o app por completo e abra de novo':'permita os sensores de movimento nas configurações do site'}.`,7e3)});
  if(q&&Bussola.ios)av=setTimeout(()=>{foi=1;toast('O celular vai perguntar sobre movimento. Toque em Permitir para a seta funcionar.',12e3)},150);
  return deu?Promise.resolve():Promise.race([p,new Promise(r=>setTimeout(r,12e3))])}
Bussola.aoGirar=viraSeta;setInterval(()=>{if(!document.hidden&&K&&aba==='mapa')viraSeta()},2e3);
