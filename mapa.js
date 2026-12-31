// Mapa ilustrado: desenha o terreno em canvas e deixa os marcadores por cima, em HTML.
const Mapa=(()=>{
const U=5; // 1 m = 5 unidades no arquivo
const PERTO=.52; // zoom a partir do qual todos os brinquedos dos dois parques juntos aparecem com o número
const hex=c=>{c=c.replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))};
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((x,i)=>Math.round(x+(b[i]-x)*t).toString(16).padStart(2,'0')).join('')};
const soma=a=>{const o=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push([x/U,y/U])}return o};
let cv,g,box,pinos,W=0,H=0,R=2,d=null,pal=null,v={x:0,y:0,s:1,r:0},v0=null,base=null,raf=0,ocioso=0,lim=[.3,7],marcas=[],eu=null,rota=null,rotulos=[],aoTocar=()=>{},aoMover=()=>{},aoSoltar=()=>{},noite=false,fonte='serif',dedo=0;

const gira=(X,Y,r=v.r)=>{const c=Math.cos(r),n=Math.sin(r);return[X*c-Y*n,X*n+Y*c]},volta=(X,Y,r=v.r)=>gira(X,Y,-r),ang=a=>Math.atan2(Math.sin(a),Math.cos(a)); // r: quanto o mapa está girado na tela, em radianos; 0 é o norte para cima
function copa(c,tipo){ // árvore pré-desenhada
  const k=document.createElement('canvas');k.width=k.height=48;const x=k.getContext('2d');
  x.fillStyle='rgba(10,20,30,.22)';x.beginPath();x.ellipse(26,40,14,5,0,0,7);x.fill();
  if(tipo==='palma'){x.strokeStyle='#8a5a33';x.lineWidth=4;x.beginPath();x.moveTo(24,40);x.quadraticCurveTo(21,28,25,17);x.stroke();x.lineWidth=5;x.lineCap='round';for(const[a,b,e]of[[6,14,c],[44,14,c],[10,27,mix(c,'#000000',.18)],[41,26,mix(c,'#000000',.18)],[17,5,mix(c,'#ffffff',.18)],[34,5,mix(c,'#ffffff',.18)]]){x.strokeStyle=e;x.beginPath();x.moveTo(25,17);x.quadraticCurveTo((a+25)/2,b-9,a,b);x.stroke()}return k}
  if(tipo==='pinho'){for(const[y,w,e]of[[38,15,mix(c,'#000000',.22)],[29,12,c],[20,9,mix(c,'#ffffff',.14)]]){x.fillStyle=e;x.beginPath();x.moveTo(24,y-19);x.lineTo(24+w,y);x.lineTo(24-w,y);x.fill()}return k}
  x.fillStyle=mix(c,'#000000',.26);x.beginPath();x.arc(24,27,15,0,7);x.fill();x.fillStyle=c;x.beginPath();x.arc(23,23,14,0,7);x.fill();x.fillStyle=mix(c,'#ffffff',.24);x.beginPath();x.arc(19,18,7,0,7);x.fill();return k}

function terreno(x,q,w,h){ // desenha tudo no contexto x, vista q
  const s=q.s,co=Math.cos(q.r),se=Math.sin(q.r),mw=(Math.abs(w*co)+Math.abs(h*se))/2/R/s,mh=(Math.abs(w*se)+Math.abs(h*co))/2/R/s;
  x.setTransform(1,0,0,1,0,0);x.fillStyle=pal.mar;x.fillRect(0,0,w,h);
  // fundo: ondas, estrelas ou nuvens
  x.setTransform(s*R*co,s*R*se,-s*R*se,s*R*co,w/2-(q.x*co-q.y*se)*s*R,h/2-(q.x*se+q.y*co)*s*R);
  const a0=q.x-mw,b0=q.y-mh,a1=q.x+mw,b1=q.y+mh,ps=s<.9?46:s<2.2?26:14;x.strokeStyle=x.fillStyle=pal.mar2;x.lineWidth=1.3/s;x.lineCap='round';
  for(let j=Math.floor(b0/ps);j<b1/ps+1;j++)for(let i=Math.floor(a0/ps);i<a1/ps+1;i++){const r=Math.abs(Math.sin(i*127.1+j*311.7)*43758.5)%1,X=(i+r*.8)*ps,Y=(j+(r*7%1)*.8)*ps;
    if(pal.fundo==='estrela'){x.globalAlpha=.35+r*.6;const z=(r>.86?2.6:1.1)/s;x.beginPath();if(r>.86){x.moveTo(X,Y-z*1.7);x.quadraticCurveTo(X,Y,X+z*1.7,Y);x.quadraticCurveTo(X,Y,X,Y+z*1.7);x.quadraticCurveTo(X,Y,X-z*1.7,Y);x.quadraticCurveTo(X,Y,X,Y-z*1.7)}else x.arc(X,Y,z*.8,0,7);x.fill();x.globalAlpha=1}
    else if((i+j)%2===0){const z=7/s;x.beginPath();x.moveTo(X-z,Y);x.quadraticCurveTo(X-z/2,Y-z*.6,X,Y);x.quadraticCurveTo(X+z/2,Y+z*.6,X+z,Y);x.stroke()}}
  // cada mapa é uma camada; primeiro o relevo de todas, depois o que há em cima, para as bordas se juntarem
  const V=d.C.filter(c=>c.cx[0]+c.ox<a1+40&&c.cx[2]+c.ox>a0-40&&c.cx[1]+c.oy<b1+40&&c.cx[3]+c.oy>b0-40),T=c=>{const X=q.x-c.ox,Y=q.y-c.oy,z=s*R/U,e=w/2-(X*co-Y*se)*s*R,f=h/2-(X*se+Y*co)*s*R;return(dx=0,dy=0)=>x.setTransform(z*co,z*se,-z*se,z*co,e+dx*R,f+dy*R)}; // a altura dos prédios sobe na tela, para qualquer lado que o mapa esteja girado
  for(const c of V)if(c.P.trilho){const t=T(c),k=n=>Math.max(n,2.2/s)*U;x.lineJoin=x.lineCap='round';t(0,Math.max(3,5*s));x.strokeStyle='rgba(0,0,0,.26)';x.lineWidth=k(8);x.stroke(c.P.trilho);t();for(const[z,l]of[['#c9ab7c',8],['#5b4636',3.6]]){x.strokeStyle=z;x.lineWidth=k(l);x.stroke(c.P.trilho)}x.setLineDash([1.4*U,2.6*U]);x.strokeStyle='#e9d3a8';x.lineWidth=k(2);x.stroke(c.P.trilho);x.setLineDash([])} // o trem entre os dois parques
  for(const c of V)relevo(x,s,c,T(c));
  for(const c of V)camada(x,{...q,x:q.x-c.ox,y:q.y-c.oy},w,h,c,T(c),[a0-c.ox,b0-c.oy,a1-c.ox,b1-c.oy]);
  if(noite){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';x.fillStyle='#6f74b8';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}
}
function relevo(x,s,{P,pal},T){ // ilha em relevo
  const al=Math.max(5,Math.min(16,9*s));T(0,al+5);x.fillStyle='rgba(0,0,0,.28)';x.fill(P.ilha);
  for(let i=al;i>0;i-=2){T(0,i);x.fillStyle=mix(pal.borda,'#000000',.18+.3*i/al);x.fill(P.ilha)}
  T();x.lineJoin=x.lineCap='round';x.strokeStyle=pal.borda;x.lineWidth=7*U/Math.max(.6,s);x.stroke(P.ilha)}
function camada(x,q,w,h,c,T,[a0,b0,a1,b1]){
  const{P,pal,pred,arv,copas}=c,s=q.s;T();x.fillStyle=pal.chao;x.fill(P.ilha);
  x.save();x.clip(P.ilha);
  // mancha de cor de cada área
  for(const z of d.manchas){if(z.k&&z.k!==c.k)continue;const m={...z,x:z.x-c.ox,y:z.y-c.oy},r=m.r*U,G=x.createRadialGradient(m.x*U,m.y*U,0,m.x*U,m.y*U,r);G.addColorStop(0,m.c+'5e');G.addColorStop(.55,m.c+'34');G.addColorStop(1,m.c+'00');x.fillStyle=G;x.fillRect(m.x*U-r,m.y*U-r,2*r,2*r)}
  const F=(p,c)=>{if(P[p]){x.fillStyle=c;x.fill(P[p])}},L=(p,c,l)=>{if(P[p]){x.strokeStyle=c;x.lineWidth=l*U;x.stroke(P[p])}},m=k=>Math.max(k,1.1/s);
  F('verde',pal.verde);F('mata',pal.mata);F('areia',pal.areia||'#f3deb0');F('rocha',pal.rocha||'#c9b8a0');
  L('serv',pal.serv,m(3.4));
  if(P.agua){x.strokeStyle=mix(pal.agua,'#ffffff',.6);x.lineWidth=2.6*U;x.stroke(P.agua);F('agua',pal.agua);x.save();x.clip(P.agua);T(0,Math.min(5,2.2*s+1));x.strokeStyle=mix(pal.agua,'#000000',.2);x.lineWidth=2.4*U;x.stroke(P.agua);T();x.restore()}
  L('rio',mix(pal.agua,'#ffffff',.6),m(4.2));L('rio',pal.agua,m(2.6));
  F('praca',pal.praca);
  L('via3',pal.viab,m(3.4));L('via2',pal.viab,m(5));L('via1',pal.viab,m(8.4));
  F('ponte',pal.ponte||pal.viab);
  L('via3',pal.via,m(2));L('via2',pal.via,m(3.4));L('via1',pal.via,m(6.6));
  F('flor',pal.flor);
  if(P.trem){L('trem','#5b4636',m(2.6));x.setLineDash([1.4*U,2.4*U]);L('trem','#e9d3a8',m(1.5));x.setLineDash([])}
  // prédios com altura
  x.fillStyle='rgba(20,16,40,.24)';for(const p of pred){const e=Math.min(9,p.h*.34)*s;T(e*.7,e*.45);x.fill(p.p)}
  for(const p of pred){const e=Math.min(30,p.h*.46*s),n=Math.max(1,Math.ceil(e/1.6)),c=pal.tel[p.a]||pal.tel._||'#c9b9a4';
    for(let i=0;i<n;i++){T(0,-e*i/n);x.fillStyle=mix(c,'#1a1333',.46-.16*i/n);x.fill(p.p)}
    T(0,-e);x.fillStyle=c;x.fill(p.p);x.strokeStyle=mix(c,'#ffffff',.5);x.lineWidth=Math.max(.5,.9/s)*U*.8;x.stroke(p.p)}
  x.restore();T();
  // trilhos das montanhas-russas
  if(P.trk){T(1.5*s+1,3.5*s+1);x.strokeStyle='rgba(20,16,40,.26)';x.lineWidth=m(2.2)*U;x.stroke(P.trk);T(0,-2.2*s);x.strokeStyle=mix(pal.trk,'#160f30',.5);x.lineWidth=m(3)*U;x.stroke(P.trk);x.strokeStyle=pal.trk;x.lineWidth=m(1.6)*U;x.stroke(P.trk)}
  // árvores
  const co=Math.cos(q.r),se=Math.sin(q.r),z=Math.max(5,8.6*s),N=arv.map((_,i)=>i);if(q.r)N.sort((i,j)=>arv[i][0]*se+arv[i][1]*co-arv[j][0]*se-arv[j][1]*co);
  x.setTransform(R,0,0,R,w/2-(q.x*co-q.y*se)*s*R,h/2-(q.x*se+q.y*co)*s*R);for(const i of N){const[a,b]=arv[i];if(a<a0-9||a>a1+9||b<b0-9||b>b1+9)continue;const k=z*(.82+(i*37%10)/24);x.drawImage(copas[i*7%copas.length],(a*co-b*se)*s-k/2,(a*se+b*co)*s-k*.8,k,k)}
}
function refaz(){ // guarda uma imagem maior que a tela para arrastar liso
  if(!d||!W)return;const m=1.5,l=v.r||guia?Math.round(Math.hypot(W,H)*1.14*R):0;base||=document.createElement('canvas');const w=l||Math.round(W*m*R),h=l||Math.round(H*m*R);if(base.width!==w||base.height!==h){base.width=w;base.height=h}
  v0={...v,w,h};terreno(base.getContext('2d'),v0,w,h)}
function quadro(){raf=0;if(!d||!W)return;
  const k=v0?v.s/v0.s:0,dx=v0?(v0.x-v.x)*v.s:0,dy=v0?(v0.y-v.y)*v.s:0;
  const torto=v0&&(v.r||v0.r)?ang(v.r-v0.r):0,fora=()=>v.r||v0.r?[[-1,-1],[1,-1],[1,1],[-1,1]].some(([a,b])=>{const[i,j]=volta(a*W/2,b*H/2),[X,Y]=gira((v.x-v0.x)*v.s+i,(v.y-v0.y)*v.s+j,v0.r);return Math.abs(X)>v0.w/R*k/2||Math.abs(Y)>v0.h/R*k/2}):Math.abs(dx)>v0.w/R*k/2-W/2||Math.abs(dy)>v0.h/R*k/2-H/2;
  if(!v0||k>1.9||k<.62||Math.abs(torto)>.7||fora())refaz();
  const k2=v.s/v0.s,px=(x,y)=>{const[a,b]=gira((x-v.x)*v.s,(y-v.y)*v.s);return[a+W/2,b+H/2]};g.setTransform(1,0,0,1,0,0);g.fillStyle=pal.mar;g.fillRect(0,0,cv.width,cv.height);
  if(v.r||v0.r){const[a,b]=px(v0.x,v0.y),t=ang(v.r-v0.r),c=Math.cos(t)*k2,n=Math.sin(t)*k2;g.setTransform(c,n,-n,c,a*R,b*R);g.drawImage(base,-base.width/2,-base.height/2)}
  else g.drawImage(base,cv.width/2+((v0.x-v.x)*v.s)*R-base.width*k2/2,cv.height/2+((v0.y-v.y)*v.s)*R-base.height*k2/2,base.width*k2,base.height*k2);
  g.setTransform(R,0,0,R,0,0);
  // caminho até o destino
  if(rota?.length>1){const L=rota.map(p=>px(...p));if(guia)L[0]=px(guia.px,guia.py);g.lineJoin=g.lineCap='round';for(const[c,l]of[['#ffffff',13],[pal.rota||'#ff3d8b',9]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();L.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke()}
    // setinhas no sentido do caminho, contadas a partir da chegada para não escorregarem enquanto a pessoa anda
    g.strokeStyle='#fff';g.lineWidth=2.2;g.beginPath();let f=11;for(let i=L.length-1;i>0;i--){const[x1,y1]=L[i],[x0,y0]=L[i-1],l=Math.hypot(x1-x0,y1-y0);if(!l)continue;const a=(x1-x0)/l,b=(y1-y0)/l;for(;f<l;f+=17){const X=x1-a*f,Y=y1-b*f;if(X<-9||Y<-9||X>W+9||Y>H+9||i<2&&l-f<15)continue;g.moveTo(X-a*2-b*2.9,Y-b*2+a*2.9);g.lineTo(X+a*1.7,Y+b*1.7);g.lineTo(X-a*2+b*2.9,Y-b*2-a*2.9)}f-=l}g.stroke();const[a,b]=px(...rota.at(-1));for(const[c,r]of[['#ffffff',9],[pal.rota||'#ff3d8b',6]]){g.fillStyle=c;g.beginPath();g.arc(a,b,r,0,7);g.fill()}}
  // nomes das áreas
  if(v.s<2.6){const ja=[];g.textAlign='center';g.textBaseline='middle';for(const r of rotulos){if(v.s<(r.de||0)||v.s>=(r.ate||9)){r.b=null;continue}let[a,b]=px(r.x,r.y);b-=r.dy||0;g.font=`${(r.ate?1.35:1)*Math.max(14,Math.min(22,17*Math.sqrt(v.s/.7)))}px ${r.f||fonte}`;const lg=g.measureText(r.t).width;b+=[0,19,-19,38].find(z=>!ja.some(q=>Math.abs(q[0]-a)<(q[2]+lg)/2+4&&Math.abs(q[1]-b-z)<18))||0;ja.push([a,b,lg]);g.lineWidth=4.5;g.lineJoin='round';g.strokeStyle=noite?'#0c0a24d9':'#fffffff0';g.strokeText(r.t,a,b);g.fillStyle=noite?'#fff':r.c;g.fillText(r.t,a,b);r.b=[a,b+17,g.measureText(r.t).width,16]}}
  if(eu){const[a,b]=guia?px(guia.px,guia.py):px(eu.x,eu.y),r=Math.min(120,(eu.p||0)*v.s);g.fillStyle='#1f7bff2e';g.beginPath();g.arc(a,b,Math.max(16,r),0,7);g.fill();if(eu.h==null){g.fillStyle='#fff';g.beginPath();g.arc(a,b,10,0,7);g.fill();g.fillStyle='#1f7bff';g.beginPath();g.arc(a,b,7,0,7);g.fill()}}
  voce()
  arruma(px);clearTimeout(ocioso);if(v0.s!==v.s||Math.abs(ang(v0.r-v.r))>.06||Math.hypot((v0.x-v.x)*v.s,(v0.y-v.y)*v.s)>40)ocioso=setTimeout(()=>{refaz();pede()},140);aoMover(v)}
const pede=()=>{raf||=requestAnimationFrame(quadro)};
const tela=(x,y)=>{const[a,b]=gira((x-v.x)*v.s,(y-v.y)*v.s);return[a+W/2,b+H/2]};
let eV=null;function voce(){ // a pessoa: com a bússola ligada, o ponto azul vira uma ponta com um feixe para o lado em que ela está virada
  if(!eu||eu.h==null){if(eV)eV.hidden=true;return}const p=guia?tela(guia.px,guia.py):tela(eu.x,eu.y);if(!eV){eV=document.createElement('div');eV.className='voce';eV.innerHTML='<svg viewBox="-60 -60 120 120" aria-hidden="true"><defs><radialGradient id="feixe" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="58"><stop offset=".2" stop-color="#1f7bff" stop-opacity=".62"/><stop offset="1" stop-color="#1f7bff" stop-opacity="0"/></radialGradient></defs><path d="M0 0L-31 -49A58 58 0 0 1 31 -49Z" fill="url(#feixe)"/><circle r="15" fill="#fff"/><path d="M0 -10.5L8 8.5L0 4.2L-8 8.5Z" fill="#1f7bff" stroke="#1f7bff" stroke-width="1.5" stroke-linejoin="round"/></svg>';pinos.append(eV)}
  eV.hidden=false;eV.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) rotate(${(eu.h+v.r*180/Math.PI).toFixed(1)}deg)`}
// o mapa anda e gira com a pessoa: o que está na frente dela fica para cima, como no GPS do carro
let guia=null,rafG=0,tG=0;const larga=()=>{if(guia){guia=null;aoSoltar()}};
function segue(q){
  if(!q){larga();return}if(!d||!W)return;if(!guia){cancelAnimationFrame(anim);guia={px:q.x,py:q.y,rr:q.r,e:0,v:{...v},...q}}else Object.assign(guia,q);
  if(!rafG){tG=performance.now();rafG=requestAnimationFrame(passo)}}
function passo(t){rafG=0;const q=guia;if(!q||!d||!W)return;const dt=Math.min(.12,(t-tG)/1000);if(dt<.03){rafG=requestAnimationFrame(passo);return}tG=t; // uns 30 quadros por segundo bastam e poupam bateria
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)q.e=1;q.e=Math.min(1,q.e+dt/.75);const k=1-Math.exp(-dt/.4),z=1-Math.exp(-dt/.14),e=1-(1-q.e)**3;
  q.px+=(q.x-q.px)*k;q.py+=(q.y-q.py)*k;q.rr+=ang(q.r-q.rr)*z;const r=q.v.r+ang(q.rr-q.v.r)*e,s=q.v.s*(q.s/q.v.s)**e,[i,j]=volta(0,q.oy,r),x=q.px-i/s,y=q.py-j/s;
  v={x:q.v.x+(x-q.v.x)*e,y:q.v.y+(y-q.v.y)*e,s,r:ang(r)||1e-9};pede();
  if(q.e<1||Math.abs(ang(q.r-q.rr))>.006||Math.hypot(q.x-q.px,q.y-q.py)*s>.4)rafG=requestAnimationFrame(passo)}
const VOLTAS=[[0,0],...[30,44,58].flatMap(r=>[1,5,0,6,2,4,11,7,3,9,10,8].map(k=>[Math.round(Math.cos(k*Math.PI/6)*r*1.3),Math.round(Math.sin(k*Math.PI/6)*r)]))];
function arruma(px){ // quem ficaria em cima de outro vai para o lado, com um fio até o lugar certo; sem espaço, vira ponto
  const fios=[],ok=[[W-32,H-100,64,200],...(v.s<2.6?rotulos.map(r=>r.b).filter(Boolean):[])];for(const m of marcas){const[a,b]=px(m.x,m.y),fora=a<-40||b<-20||a>W+40||b>H+60,w=m.w||40,h=m.h||34,c=m.el.classList;m.el.hidden=fora;if(fora)continue;
    const cabe=([x,y])=>a<0||a>W||b<50||b>H||(a+x-w/2>1&&a+x+w/2<W-1&&b+y-h>44&&b+y<H+2),livre=q=>{const[x,y]=q;return cabe(q)&&!ok.some(o=>Math.abs(o[0]-a-x)<(o[2]+w)/2-2&&Math.abs(o[1]-b-y)<(o[3]+h)/2-2)},p=m.fixo?[0,0]:m.leve&&v.s<PERTO?null:(m.p&&livre([0,0])?[0,0]:m.p&&livre(m.p)?m.p:VOLTAS.find(livre))||null,solta=!!p&&!!(p[0]||p[1]);
    m.p=p;if(p)ok.push([a+p[0],b+p[1],w,h]);c.toggle('ponto',!p);c.toggle('solta',solta);
    if(solta){const s=m.el.style;s.setProperty('--dx',p[0]+'px');s.setProperty('--dy',p[1]+'px');fios.push([a,b,a+p[0],b+p[1]-20,m.cor])}
    m.el.style.transform=`translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`}
  // os fios ficam no desenho, por baixo de todos os números
  g.lineCap='round';for(const[a,b,x,y,c]of fios)for(const[k,l]of[['#ffffffd9',4.5],[c,2.5]]){g.strokeStyle=k;g.lineWidth=l;g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.stroke()}
  for(const[a,b,,,c]of fios)for(const[k,r]of[['#fff',5],[c,3]]){g.fillStyle=k;g.beginPath();g.arc(a,b,r,0,7);g.fill()}}
function prende(){if(!d)return;const[x0,y0,x1,y1]=d.cx,m=60;v.s=Math.max(lim[0],Math.min(lim[1],v.s));v.x=Math.max(x0-m,Math.min(x1+m,v.x));v.y=Math.max(y0-m,Math.min(y1+m,v.y))}
function zoom(f,cx=W/2,cy=H/2){if(guia)return segue({s:Math.max(.7,Math.min(lim[1],guia.s*f))});const[i,j]=volta(cx-W/2,cy-H/2),a=v.x+i/v.s,b=v.y+j/v.s,s=Math.max(lim[0],Math.min(lim[1],v.s*f));v={...v,s,x:a-i/s,y:b-j/s};prende();pede()}
let anim=0;function voa(x,y,s=v.s,ms=420,r=0){cancelAnimationFrame(anim);larga();const a={...v},t0=performance.now();if(matchMedia('(prefers-reduced-motion:reduce)').matches)ms=0;const f=t=>{const k=ms?Math.min(1,(t-t0)/ms):1,e=1-(1-k)**3;v={x:a.x+(x-a.x)*e,y:a.y+(y-a.y)*e,s:a.s*(s/a.s)**e,r:k<1?a.r+ang(r-a.r)*e:r};pede();if(k<1)anim=requestAnimationFrame(f);else{prende();pede()}};anim=requestAnimationFrame(f)}
function cabe(pts,ms=0,folga=[50,46,96,46]){ // enquadra pontos; folga: cima, direita, baixo, esquerda
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),s=Math.max(lim[0],Math.min(3.2,(W-folga[1]-folga[3])/Math.max(30,x1-x0),(H-folga[0]-folga[2])/Math.max(30,y1-y0)));
  const x=(x0+x1)/2+(folga[1]-folga[3])/2/s,y=(y0+y1)/2+(folga[2]-folga[0])/2/s;ms?voa(x,y,s,ms):(larga(),v={x,y,s,r:0},pede())}
function mede(){const r=box.getBoundingClientRect();if(!r.width||!r.height)return;R=Math.min(2.5,devicePixelRatio||1);if(W===r.width&&H===r.height&&cv.width===Math.round(W*R))return;W=r.width;H=r.height;cv.width=Math.round(W*R);cv.height=Math.round(H*R);v0=null;pede();if(guia)segue({})}
function gestos(){const D=new Map;let ini=null,andou=0,solto=0,ult=0,vel=[0,0],tv=0;
  const ref=()=>{const p=[...D.values()];return p.length>1?{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}:{x:p[0].x,y:p[0].y,d:0}};
  const pos=e=>{const r=box.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  box.addEventListener('pointerdown',e=>{if(e.target.closest('.ctl'))return;cancelAnimationFrame(anim);D.set(e.pointerId,pos(e));ini=ref();if(D.size===1)andou=solto=0;vel=[0,0]});
  addEventListener('pointermove',e=>{if(!D.has(e.pointerId))return;D.set(e.pointerId,pos(e));const n=ref();const dx=n.x-ini.x,dy=n.y-ini.y;andou+=Math.abs(dx)+Math.abs(dy);if(guia){if(D.size>1){if(andou>6)box.classList.add('arrasta');if(n.d&&ini.d)zoom(n.d/ini.d);ini=n;return}if(andou<=Math.max(6,solto)){ini=n;return}larga();dedo=Date.now()}if(andou>6){box.classList.add('arrasta');dedo=Date.now()}const[i,j]=volta(dx,dy);v.x-=i/v.s;v.y-=j/v.s;if(n.d&&ini.d)zoom(n.d/ini.d,n.x,n.y);const t=performance.now();vel=[dx/(t-tv||16),dy/(t-tv||16)];tv=t;ini=n;prende();pede()});
  const sai=e=>{if(!D.delete(e.pointerId))return;if(D.size){ini=ref();solto=andou+30;return}setTimeout(()=>box.classList.remove('arrasta'),0);
    if(andou<=6&&e.type==='pointerup'&&!e.target.closest('.pino')){const t=performance.now(),p=pos(e);if(t-ult<300){if(!guia)dedo=Date.now();zoom(1.9,p.x,p.y);ult=0}else{ult=t;aoTocar(null)}}
    else if(andou>12&&performance.now()-tv<60&&Math.hypot(...vel)>.25){let[a,b]=vel;const f=()=>{a*=.93;b*=.93;const[i,j]=volta(a,b);v.x-=i*16/v.s;v.y-=j*16/v.s;prende();pede();if(Math.hypot(a,b)>.03)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}};
  addEventListener('pointerup',sai);addEventListener('pointercancel',sai);
  box.addEventListener('wheel',e=>{e.preventDefault();if(!guia)dedo=Date.now();const p=pos(e);zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),p.x,p.y)},{passive:false});
  box.addEventListener('click',e=>{if(box.classList.contains('arrasta')){e.stopPropagation();e.preventDefault()}},true)}
function rede(){ // caminhos a pé: menor trajeto entre dois pontos do mapa
  const N=d.nos,A=N.map(()=>[]);d.ar.forEach(([a,b,l,...m],i)=>{const p=[N[a]];for(let j=0;j<m.length;j+=2)p.push([m[j]/U,m[j+1]/U]);p.push(N[b]);A[a].push([b,l,p,i]);A[b].push([a,l,[...p].reverse(),i])});
  const perto=(x,y)=>{let m=[1e9];d.ar.forEach(([a,b])=>{for(const[c,l,p,e]of A[a])if(c===b){let ac=0;for(let i=1;i<p.length;i++){const[x0,y0]=p[i-1],[x1,y1]=p[i],q=(x1-x0)**2+(y1-y0)**2,t=q?Math.max(0,Math.min(1,((x-x0)*(x1-x0)+(y-y0)*(y1-y0))/q)):0,X=x0+(x1-x0)*t,Y=y0+(y1-y0)*t,z=Math.hypot(X-x,Y-y);if(z<m[0])m=[z,a,b,ac+Math.sqrt(q)*t,l,[X,Y],p,i,e];ac+=Math.sqrt(q)}}});return m};
  const acha=(p,q,w)=>{const a=perto(...p),b=perto(...q);if(a[1]===b[1]&&a[2]===b[2]&&a[6]===b[6]){const s=a[3]<b[3]?a[6].slice(a[7],b[7]):a[6].slice(b[7],a[7]).reverse();return{m:Math.round(a[0]+b[0]+Math.abs(a[3]-b[3])),p:[p,a[5],...s,b[5],q]}}
    // quem já vai andando para um lado (w) só recebe meia-volta se ela economizar mais de 80 m
    const[x0,y0]=a[6][a[7]-1],[x1,y1]=a[6][a[7]],cs=w?(w[0]*(x1-x0)+w[1]*(y1-y0))/(Math.hypot(...w)*Math.hypot(x1-x0,y1-y0)||1):0,ta=cs>.35?80:0,tb=cs<-.35?80:0;
    const D=N.map(()=>1e9),V=N.map(()=>null),Q=new Set;D[a[1]]=a[3]+ta;D[a[2]]=Math.max(0,a[4]-a[3])+tb;Q.add(a[1]).add(a[2]);
    while(Q.size){let u=-1;for(const n of Q)if(u<0||D[n]<D[u])u=n;Q.delete(u);for(const[w,l,s,e]of A[u])if(e!==a[8]&&D[u]+l<D[w]){D[w]=D[u]+l;V[w]=[u,s];Q.add(w)}}
    const f1=D[b[1]]+b[3],f2=D[b[2]]+Math.max(0,b[4]-b[3]);if(Math.min(f1,f2)>1e8)return{m:Math.round(Math.hypot(p[0]-q[0],p[1]-q[1])*1.35),p:[p,q]};let n=f1<f2?b[1]:b[2];const t=[];const fim=n;while(V[n]){t.unshift(...V[n][1].slice(1));n=V[n][0]}
    const ini=n===a[1]?a[6].slice(0,a[7]).reverse():a[6].slice(a[7]),ult=fim===b[1]?b[6].slice(0,b[7]):b[6].slice(b[7]).reverse();
    return{m:Math.round(a[0]+b[0]+Math.min(f1,f2)-(n===a[1]?ta:tb)),p:[p,a[5],...ini,...t,...ult.slice(1),b[5],q]}};
  acha.perto=perto;return acha}
function corta(r,[u,w],av,h){ // o resto do caminho r a partir de onde a pessoa está, e a distância dela até a linha (a qualquer perna, para não achar que ela saiu). av: quanto ela já andou nele, para não pular para outra perna que passa ao lado. h: para que lado ela anda, porque onde a linha vai e volta pela mesma rua só isso diz em qual das duas pernas ela está
  let m=[1e9],s=0,mk=1e9,dm=1e9;for(let i=1;i<r.length;i++){const[x0,y0]=r[i-1],[x1,y1]=r[i],q=(x1-x0)**2+(y1-y0)**2,t=q?Math.max(0,Math.min(1,((u-x0)*(x1-x0)+(w-y0)*(y1-y0))/q)):0,X=x0+(x1-x0)*t,Y=y0+(y1-y0)*t,z=Math.hypot(X-u,Y-w),l=Math.sqrt(q),contra=h!=null&&l&&Math.abs(ang(Math.atan2(x1-x0,y0-y1)-h*Math.PI/180))>1.92,k=z+(contra?10:0)+(av==null?0:Math.max(0,Math.abs(s+l*t-av)-12)*(h==null||contra?.25:.1));dm=Math.min(dm,z);if(k<mk-.01){mk=k;m=[z,i,[X,Y],s+l*t]}s+=l}
  const p=[[u,w],m[2],...r.slice(m[1])];let c=0;for(let i=1;i<p.length;i++)c+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return{d:dm,p,m:c,av:m[3]}}
return{
  monta(el,o={}){if(box)return;box=el;cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');pinos=document.createElement('div');pinos.className='pinos';box.append(cv,pinos);g=cv.getContext('2d');aoTocar=o.aoTocar||aoTocar;aoMover=o.aoMover||aoMover;aoSoltar=o.aoSoltar||aoSoltar;gestos();new ResizeObserver(mede).observe(box);mede()},
  carrega(J,p,o={}){ // J: um mapa, ou vários na mesma folha ([{j,p,k}]), nas coordenadas do primeiro
    const L=Array.isArray(J)?J:[{j:J,p}],q=L[0].j.proj;
    d={C:L.map(({j,p,k})=>{const P={};for(const z of['ilha','verde','mata','flor','areia','rocha','agua','rio','praca','ponte','via1','via2','via3','serv','trem','trk','trilho'])if(j[z])P[z]=new Path2D(j[z]);
      return{k,P,pal:p,cx:j.cx,ox:(j.proj[0]-q[0])*q[2],oy:(q[1]-j.proj[1])*q[3],pred:j.pred.map(([a,h,s])=>({a,h,p:new Path2D(s)})),arv:soma(j.arv),copas:(p.copas||['#4c9a4a','#3b8a4f','#6bb04f']).map((c,i)=>copa(c,(p.arvore||['bola'])[i%(p.arvore||['bola']).length]))}}),
      wc:[],beber:[],nos:[],ar:[],proj:q,cx:[1e9,1e9,-1e9,-1e9],manchas:[]};
    const dono=[];L.forEach(({j},i)=>{const{ox,oy}=d.C[i],n=d.nos.length,m=a=>soma(a).map(([x,y])=>[x+ox,y+oy]);for(const z of['nos','wc','beber'])d[z].push(...m(j[z]));while(dono.length<d.nos.length)dono.push(i);
      for(const[a,b,l,...r]of j.ar)d.ar.push([a+n,b+n,l,...r.map((z,i)=>z+(i%2?oy:ox)*U)]);d.cx=d.cx.map((z,i)=>i<2?Math.min(z,j.cx[i]+(i?oy:ox)):Math.max(z,j.cx[i]+(i>2?oy:ox)))});
    if(L.length>1)d.nos.forEach(([x,y],a)=>{for(let b=a+1;b<d.nos.length;b++)if(dono[a]!==dono[b]&&Math.hypot(d.nos[b][0]-x,d.nos[b][1]-y)<2.5)d.ar.push([a,b,1])}); // os caminhos de um mapa continuam nos do outro
    pal=p;noite=!!o.noite;fonte=o.fonte||fonte;lim[0]=L.length>1?.2:.3;
    d.acha=rede();v0=null;rota=null;larga();v.r=0;return d},
  xy:(la,lo)=>[(lo-d.proj[0])*d.proj[2],(d.proj[1]-la)*d.proj[3]],
  areas(m,r){d.manchas=m;rotulos=r;v0=null;pede()},
  noite(n){if(noite!==n){noite=n;v0=null;pede()}},
  marcas(m){for(const x of marcas)if(!m.includes(x))x.el.remove();for(const x of m)if(x.el.parentNode!==pinos)pinos.append(x.el);marcas=m;pede()},
  eu(p){if(p)p.h??=eu?.h??null;eu=p;pede()},rota(r){rota=r;pede()},acha:(p,q,w)=>d.acha(p,q,w),longe:p=>d.acha.perto(...p)[0],corta,tela,segue,get guiando(){return!!guia},norte(ms=450){if(v.r)voa(v.x,v.y,v.s,ms);else larga()},vira(h){if(!eu)return;const t=(eu.h==null)!==(h==null);eu.h=h;t?pede():voce()},mexe(){dedo=Date.now()},get dedo(){return dedo},
  tudo(ms,f){cabe([[d.cx[0]+20,d.cx[1]+20],[d.cx[2]-20,d.cx[3]-20]],ms,f||[26,8,26,8])},cabe,voa,zoom,mede,pede,get d(){return d},get v(){return v}}
})();
