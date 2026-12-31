// Busca pelo nome no mapa: brinquedo, comida, show, banheiro ou parte do parque.
'use strict';
const Lupa=(()=>{
const caixa=$('#lupa'),q=$('#lp-q'),lista=$('#lp-r'),X=$('#lupa [data-lupa=limpa]');
// como o nome aparece nas placas e como a família costuma chamar: o app usa nomes curtos
const APELIDO={
'Mad Tea Party':'teacups tea cups xícara maluca chapeleiro','Winnie the Pooh':'the many adventures of ursinho puff','Country Bear Musical':'jamboree','Haunted Mansion':'casa mal assombrada fantasma terror','Regal Carrousel':'prince charming carousel','Swiss Family Treehouse':'robinson árvore','Pirates of the Caribbean':'jack sparrow','Little Mermaid':'under the sea journey of the','TRON Lightcycle':'run','Buzz Lightyear':'space ranger spin',"Tiana's Bayou":'adventure splash mountain','Jingle Cruise':'jungle cruise','PhilharMagic':'mickeys','Dumbo':'the flying elephant elefante','The Barnstormer':'goofy','Aladdin Carpets':'gênio jasmine the magic carpets of','Seven Dwarfs Mine Train':'7 anões','Space Mountain':'montanha espacial','Big Thunder Mountain':'railroad mina','Tales with Belle':'enchanted','Laugh Floor':'monsters inc','Tomorrowland Speedway':'autorama kart',"it's a small world":'pequeno mundo mundo pequeno','PeopleMover':'tomorrowland transit authority','Trem · Main Street':'usa walt disney world railroad train','Trem · Fantasyland':'walt disney world railroad train','Carousel of Progress':'walt disneys carrossel do progresso','Enchanted Tiki Room':'walt disneys','Meet Mickey':'town square theater','Meet Ariel':'her grotto','Meet Princesas':'visiting princesses princess fairytale hall','Meet Cinderella e Tiana':'princess fairytale hall','Meet Pateta e Donald':'daring disney pals circus stars petes silly sideshow goofy','Meet Minnie e Margarida':'dashing disney pals circus stars petes silly sideshow daisy',
"Remy's Ratatouille":'ratatui adventure rato','Gran Fiesta Tour':'starring three caballeros','Meet Anna e Elsa':'royal sommerhus','Canada Far and Wide':'circle vision','Meet Mickey e amigos':'beloved disney pals friends','Beauty and the Beast':'sing along','Spaceship Earth':'esfera globo','Mission: SPACE':'missão','Figment':'journey into imagination dragão',"Soarin' Across America":'around the world','Cosmic Rewind':'guardians of the galaxy groot','Nemo & Friends':'the seas with peixe','Living with the Land':'glimmering greenhouses estufa',
'Toy Story Mania!':'midway','Smugglers Run':'guerra nas estrelas millennium falcon','Star Tours':'guerra nas estrelas the adventures continue','Runaway Railway':'mickey and minnies','Tower of Terror':'the twilight zone torre do terror',"Rock 'n' Roller Coaster":'roqueiro rock and roller starring the muppets aerosmith','Alien Swirling Saucers':'disco voador','Vacation Fun':'an original animated short mickey minnie theater','Meet Olaf':'celebrity spotlight boneco de neve','Meet Edna Mode':'experience','Meet Mickey e Minnie':'disney stars red carpet dreams',
'Zootopia':'better zoogether tree of life árvore da vida','Expedition Everest':'legend of the forbidden mountain himalaia','Gorilla Falls':'exploration trail','Maharajah Jungle Trek':'tigre',"Bluey's Wild World":'conservation station','Meet Mickey aventureiro':'favorite disney pals adventurers outpost','Safári ao entardecer':'kilimanjaro safaris twilight tales limited time offering','Wildlife Express':'train',
'Monsters Unchained':'the frankenstein experiment lobisomem múmia',"Dragon Racer's Rally":'how to train your dragon','Fyre Drill':'how to train your dragon',"Hiccup's Wing Gliders":'how to train your dragon soluço','Meet Toothless':'friends how to train your dragon fúria da noite','Mario Kart':'bowsers challenge','Mine-Cart Madness':'country dk','Harry Potter: Ministry':'voldemort umbridge and the battle at the ministry of magic batalha',
'E.T. Adventure':'extraterrestre','Villain-Con':'illuminations minion blast','Ollivanders':'experience','Hogwarts Express':'kings cross hogsmeade station estação','The Incredible Hulk':'coaster','Race Through New York':'starring nova york','Escape from Gringotts':'harry potter and the','Despicable Me':'minion mayhem gru','Transformers':'the ride 3d optimus prime','Men in Black':'alien attack','Kang & Kodos':'twirl n hurl',
"Hagrid's Motorbike":'magical creatures adventure motorcycle','VelociCoaster':'raptor','Forbidden Journey':'harry potter and the castelo','Spider-Man':'the amazing adventures of','Ripsaw Falls':'dudley do rights','Bilge-Rat Barges':'popeye and blutos','Skull Island: Kong':'reign of ilha da caveira gorila','Seuss Trolley Train':'the high in the sky ride','Jurassic River Adventure':'park dinossauro',"Doctor Doom's Fearfall":'dr','One Fish, Two Fish':'red fish blue fish',
'Manta':'arraia','Stardust Racers':'estrelas','Rise of the Resistance':'guerra nas estrelas resistência','The Simpsons Ride':'homer bart lisa krusty','Penguin Trek':'pinguim',"Super Grover's Derby":'box car',"Elmo's Choo Choo":'train','Pipeline':'surf coaster','Expedition Odyssey':'fire ice','Cookie Drop':'monster','Infinity Falls':'bote'};
// nomes de shows e restaurantes vêm em inglês: estas palavras também valem em português
const SIN={fireworks:'fogos de artifício',happily:'fogos de artifício castelo',luminous:'fogos de artifício',cinesational:'fogos de artifício show da noite',fantasmic:'show da noite mickey',parade:'parada desfile',starlight:'parada desfile da noite luzes',santa:'papai noel natal',holiday:'natal',holidays:'natal',christmas:'natal',countdown:'contagem ano novo réveillon',year:'ano novo réveillon',princess:'princesa',princesses:'princesa',mermaid:'pequena sereia',beauty:'bela',beast:'fera',villains:'vilões',meet:'foto personagem encontro',band:'banda',philharmonic:'banda música',drum:'banda música',pianist:'piano música',mariachi:'música',voices:'coral música',friendship:'show do castelo',dolphin:'golfinho',dolphins:'golfinho',orca:'baleia shamu',orcas:'baleia shamu',king:'rei',shreks:'burro fiona',lion:'leão',dragon:'dragão',castle:'castelo',bakery:'padaria',coffee:'café',ice:'sorvete',popcorn:'pipoca',barbecue:'churrasco',bbq:'churrasco',smokehouse:'churrasco',grill:'grelhado',sweets:'doces',sweet:'doces',candy:'doces balas',stunt:'dublês',indiana:'dublês'};
const FALA=[['hot dogs?','cachorro quente'],['hot chocolate','chocolate quente'],['butterbeer','cerveja amanteigada'],['ice cream|gelato|picole','sorvete'],['burgers?|lanches?|x burger','hamburguer'],['inglaterra|londres','reino unido'],['estados unidos|eua','americano'],['guerra nas estrelas','star wars'],['roller ?coasters?|montanha','montanha russa'],['encontros?|personagens?|tirar foto','foto'],['restaurantes?|comida|almoco|jantar|lanchonetes?','comer'],['padarias?','cafe'],['bathrooms?|restrooms?|toilets?','banheiro'],['apresentacao|apresentacoes|teatro','show'],['show de luzes|queima de fogos','fogos'],['trenzinho|metro|monotrilho','trem']].map(([a,b])=>[new RegExp(`\\b(?:${a})\\b`,'g'),b]);
const PULA=new Set('a o as os e em de da do das dos no na nos nas um uma ao com para pra pro the of in at an and with'.split(' '));
const limpo=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’'‘`´.]/g,'').replace(/[^a-z0-9]+/g,' ').trim(),
  semS=w=>w.length<4?w:w.replace(/s$/,''),
  raiz=w=>w.length<4?w:/[oa]es$/.test(w)&&w.length>4?w.slice(0,-3)+'ao':/ns$/.test(w)?w.slice(0,-2)+'m':/[aeo]is$/.test(w)&&w.length>4?w.slice(0,-2)+'l':semS(w); // plural e singular valem o mesmo
const som=w=>w.replace(/ph/g,'f').replace(/[cs]h/g,'x').replace(/c(?=[ei])/g,'s').replace(/qu(?=[ei])/g,'c').replace(/ck|[kq]/g,'c').replace(/z/g,'s').replace(/y/g,'i').replace(/w/g,'u').replace(/h/g,'').replace(/(.)\1+/g,'$1').replace(/m$/,'n'); // escrito do jeito que se fala: aladim, carrocel, buz, frosen
const pals=s=>limpo(s).split(' ').filter(Boolean).map(w=>[w,raiz(w),semS(w),som(w)]);
function erros(a,b){ // quantas letras trocadas, a mais, a menos ou fora de ordem
  let p2=[],p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const l=[i];for(let j=1;j<=b.length;j++){l[j]=Math.min(p[j]+1,l[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])l[j]=Math.min(l[j],p2[j-2]+1)}p2=p;p=l}return p[b.length]}
function bate(w,F){ // a melhor nota de uma palavra digitada nos campos do lugar: 0 é o nome igual; 9, não bateu; de 5 a 8, só parecido
  const rw=raiz(w),sw=semS(w),so=PULA.has(w),fw=som(w);let m=9;for(const[peso,ws]of F)for(const[x,rx,sx,fx]of ws){if(so&&PULA.has(x))continue;const n=x===w||rx===rw||sx===sw?0:x.startsWith(w)||rx.startsWith(w)?.2:fw.length>2&&fx.startsWith(fw)?.5:peso<.2&&w.length>3&&x.includes(w)?1.1:9;if(n<9)m=Math.min(m,peso+n)}
  if(m<9||w.length<4)return m;const t=w.length<8?1:2;for(const[peso,ws]of F)if(peso<2)for(const[x]of ws){if(x.length<4||Math.abs(x.length-w.length)>t&&x.length<w.length)continue;const n=Math.min(erros(w,x),x.length>w.length?erros(w,x.slice(0,w.length)):9);if(n<=t)m=Math.min(m,4.5+n+peso/2)}return m}
let I=[],kI='',ult='',quem=0,em=0; // I: tudo o que dá para achar; em: 1 buscando os outros parques, 2 já tentou
const lugar=(tp,id,n,F,x={})=>({tp,id,n,j:limpo(n).replace(/ /g,''),F:F.filter(f=>f[1]).map(([p,s])=>[p,pals(s)]),pop:0,...x});
const doB=(r,n,ar)=>lugar('b',r.id,n,[[0,r.n],[.3,APELIDO[r.n]],[.8,r.oq],[1,TIPOS[r.t].join(' ')],[1.6,ar],[2.2,r.cr+' '+r.d]],{pop:r.pop,r});
const sin=n=>limpo(n).split(' ').map(w=>SIN[w]).filter(Boolean).join(' ');
const doC=(c,ar)=>lugar('c',c.id,c.n,[[0,c.n],[.8,c.d],[.8,sin(c.n)],[1.2,COMIDA[c.t][0]+' comer comida restaurante'],[2,ar]],{c});
function monta(){ // tudo o que existe no mapa deste parque, ou dos dois da Universal
  I=O.map(o=>doB(o,nomeJ(o),lugarM(o)));
  const ks=K==='uni'?D.ks:[K];for(const k of ks)for(const a in PARQUES[k].areas){const R=DD[k].R.filter(r=>r.a===a);if(R.length)I.push(lugar('p',k+'|'+a,PARQUES[k].areas[a][0],[[0,PARQUES[k].areas[a][0]],[.3,PARQUES[k].areas[a][1]]],{k,a,nb:R.length,pop:900}))}
  for(const s of L?.sh||[])if(D.s[s.id])I.push(lugar('s',s.id,s.n,[[0,s.n],[.6,sin(s.n)],[1.2,'show shows apresentação']],{s}));
  for(const c of D.C)if(c.la)I.push(doC(c,lugarM(c)));
  for(const g of D.G)if(noG(g))I.push(lugar('g',g.id,g.n,[[.1,g.n],[.1,GOSTO[g.g][0]],[.6,g.pe],[.9,g.d],[2,lugarM(g)]],{g}));
  I.push(lugar('w','wc','Banheiro mais perto',[[0,'banheiro wc'],[.3,'toalete toilet sanitário bathroom restroom fraldário']],{pop:999}));if(Mapa.d?.beber.length)I.push(lugar('w','ag','Bebedouro mais perto',[[0,'bebedouro água'],[.3,'beber sede water']],{pop:998}))}
function acha(l,t){ // [lugares que batem com todas as palavras, os só parecidos]
  const r=acha1(l,t);if(r[0].length)return r;const u=FALA.reduce((s,[a,b])=>s.replace(a,b),limpo(t));if(u===limpo(t))return r;const v=acha1(l,u);return v[0].length?v:r}
function acha1(l,t){
  let ps=limpo(t).split(' ').filter(Boolean);const uteis=ps.filter(w=>!PULA.has(w));if(uteis.length)ps=uteis;const jt=ps.join(''),jt0=limpo(t).replace(/ /g,''),bom=[],quase=[];if(!ps.length)return[bom,quase];
  for(const x of l){const v=ps.map(w=>bate(w,x.F)),n=v.filter(z=>z<9).length;let s=v.reduce((a,z)=>a+z,0)/ps.length;const junto=x.j.startsWith(jt0)||jt0.length>3&&x.j.includes(jt0);
    if(junto)s=Math.min(s,.4);if(x.j===jt0||x.j===jt)s-=1;else if(x.j.startsWith(jt0)||x.j.startsWith(jt))s-=.1;const y={...x,nota:s};
    if(junto||v.every(z=>z<4.5))bom.push(y);else if(n===ps.length||n>=Math.max(1,Math.ceil(ps.length/2))&&v.some(z=>z<4.5))quase.push(y)}
  const ord=(a,b)=>Math.round((a.nota-b.nota)*5)||'pwbscg'.indexOf(a.tp)-'pwbscg'.indexOf(b.tp)||b.pop-a.pop||a.n.localeCompare(b.n);
  return[bom.sort(ord),quase.sort(ord)].map(l=>l.filter((x,i)=>x.tp!=='g'&&x.tp!=='c'||!l.some((y,j)=>(y.tp==='c'||y.tp==='g')&&j<i&&limpo(y.n)===limpo(x.n)))) } // o mesmo restaurante não aparece duas vezes: vale o que combina mais com o que foi digitado
const noP=(x,n='')=>K==='uni'&&!n.endsWith(PARQUES[x.k].curto)?`, <span class="nq">no ${esc(PARQUES[x.k].curto)}</span>`:'';
const linha=(at,m,n,s,d='')=>`<button class="li" ${at}>${m}<span><b>${esc(n)}</b><br><span class="sub">${s}</span></span>${d?`<span class="dir">${d}</span>`:''}</button>`,ape=x=>{const p=aPe(x);return p?`${p} min a pé`:''};
function mostraL(x){
  if(x.tp==='b'){const o=O.find(o=>o.id===x.id)||x.r;return linha(`data-acha="${o.id}"`,md(o.k,o.id,o.a0||o.a),x.n,esc(o.oq)+noP(o,x.n),[o.on&&o.w!==null?`<b>${tm(o.w)}</b>`:estado(o),ape(o)].filter(Boolean).join('<br>'))}
  if(x.tp==='p')return linha(`data-lugar="${x.id}"`,md(x.k,x.a),x.n,`Parte do ${K==='uni'?PARQUES[x.k].nome:'parque'}, ${x.nb>1?`${x.nb} atrações`:'1 atração'}`);
  if(x.tp==='s'){const i=item(x.id);return i?linha(`data-acha="${x.id}"`,i.m,x.n,i.s?esc(i.s):'Já acabou por hoje',ape(i.x)):''}
  if(x.tp==='w')return linha(`data-wc="${x.id}"`,x.id==='wc'?'<span class="md_ wc" style="--k:#1f6fb8">WC</span>':mg('agua','#2a8fc0'),x.n,'Mostra o caminho no mapa');
  const c=x.c||x.g,f=L?.co[x.c?c.id:c.c.slice(0,36)],i=item(x.id);return linha(c.la?`data-acha="${x.id}"`:'data-semlugar="1"',i.m,x.n,esc(c.d)+noP(c),[f&&['CLOSED','DOWN'].includes(f[0])&&'fechado',c.la&&ape(c)].filter(Boolean).join('<br>'))}
const fora=()=>Object.keys(PARQUES).filter(k=>K==='uni'?!GRUPO.includes(k):k!==K),colado=k=>GRUPO.includes(K)&&GRUPO.includes(k), // Universal e Islands: o outro fica ao lado, e o toque abre o mapa dos dois
  deFora=t=>acha(fora().filter(k=>DD[k]).flatMap(k=>[...DD[k].R.map(r=>doB(r,r.n,'')),...(colado(k)?DD[k].C.filter(c=>c.la).map(c=>doC(c,'')):[])].map(x=>({...x,k}))),t)[0].sort((a,b)=>colado(b.k)-colado(a.k)),
  linhaF=x=>linha(colado(x.k)?`data-acha="${x.id}" data-dois="1"`:`data-mini="${x.k}|${x.id}"`,x.r?md(x.k,x.id,x.r.a):mg(x.c.t,COMIDA[x.c.t][1]),x.n,esc(x.r?x.r.oq:x.c.d),`<b>${esc(PARQUES[x.k].curto)}</b>`);
function mostra(){
  const t=q.value,P=PARQUES[K];X.hidden=!t;let h='';const cab=s=>`<p class="lh">${s}</p>`;
  if(!limpo(t))h=cab('Mais procurados')+[...I].filter(x=>x.tp==='b').sort((a,b)=>b.pop-a.pop).map(mostraL).join('');
  else{const[bom,quase]=acha(I,t);
    if(bom.length)h=bom.slice(0,40).map(mostraL).join('');
    else{const f=limpo(t).length>2?deFora(t):[],aqui=K==='uni'?'no Universal nem no Islands':`no ${P.nome}`,falta=limpo(t).length>2&&fora().some(k=>!DD[k])&&em!==2;
      if(f.length)h+=cab(`Não tem ${aqui}. Fica em outro parque:`)+f.slice(0,8).map(linhaF).join('');
      if(quase.length)h+=cab(f.length?'Parecidos aqui:':'Não achei esse nome. Pode ser:')+quase.slice(0,12).map(mostraL).join('');
      if(!h)h=falta?cab('Procurando…'):`<div class="cd vg">Nada com esse nome ${aqui}. Tente só o começo do nome, o personagem ou a comida.</div>`;
      if(falta&&!em){em=1;Promise.all(fora().map(carrega)).then(()=>{em=2;if(caixa.open)mostra()})}}}
  if(h!==ult)lista.innerHTML=ult=h} // só troca se mudou, para não atrapalhar o toque
q.addEventListener('input',()=>{mostra();lista.scrollTop=0});
$('#lupa form').addEventListener('submit',e=>{e.preventDefault();const b=lista.querySelectorAll('.li');if(limpo(q.value)&&b.length===1)b[0].click();else q.blur()}); // "Buscar" no teclado: um resultado só já vai para o mapa; com mais, sai o teclado para ver todos
lista.addEventListener('touchmove',()=>document.activeElement===q&&q.blur(),{passive:true}); // rolou a lista: o teclado sai da frente
{const v=window.visualViewport;v?.addEventListener('resize',()=>caixa.open&&lista.style.setProperty('--tec',Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+'px'))} // o fim da lista fica acima do teclado
return{
  abre(){if(!D||!O.length||caixa.open)return;if(kI!==K||Date.now()-quem>12e4)q.value='';kI=K;if(em===2&&fora().some(k=>!DD[k]))em=0;monta();ult='';mostra();lista.scrollTop=0;caixa.showModal();q.focus();q.setSelectionRange(0,q.value.length)}, // dentro do toque, senão o iPhone não abre o teclado
  fecha(){if(caixa.open){quem=Date.now();caixa.close();document.activeElement?.blur?.()}},
  limpa(){q.value='';mostra();lista.scrollTop=0;q.focus()},
  renova(){if(!caixa.open)return;if(aba!=='mapa'||!D||K!==kI)return caixa.close();monta();mostra()},
  acha:t=>acha(I,t),monta,fora:deFora}
})();
