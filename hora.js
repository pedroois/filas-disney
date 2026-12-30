// Hora de chegar, hora de comer e o plano de cada dia da viagem.
'use strict';
// c: minutos antes de abrir para estar na catraca (dia lotado, dia comum); p: do estacionamento até a catraca; e: antes da entrada antecipada.
const CHEGA={epic:{c:[75,60],p:20,e:60},usf:{c:[45,30],p:30,e:45},ioa:{c:[60,45],p:30,e:45},mk:{c:[50,45],p:45,e:20},ep:{c:[60,45],p:20,e:45},hs:{c:[60,45],p:20,e:45},ak:{c:[45,40],p:20,e:40},sw:{c:[30,20],p:20,e:0}};
const lotado=(d,k)=>d.slice(5)>='12-19'||d.slice(5)<=(k==='epic'?'01-05':'01-03'); // fim de ano e Ano-Novo
const h5=x=>Math.round(x*12)/12,meia=x=>Math.round(x*4)/4;

/* faz a conta como se fosse outro parque e outro dia, e devolve tudo como estava */
function noDia(k,d,f){const g=[K,D,L];try{K=k;D=DD[k];L=d===dia()?LL[k]||null:null;passado(D,d);return f(horario(D,d))}finally{if(d!==dia())passado(DD[k]);[K,D,L]=g}}
const memo={},lembra=(c,f)=>memo[c]??=f();
const chaveD=(k,d)=>[k,d,DD[k].ds.at(-1),horario(DD[k],d)].join();

/* chegar */
function chegada(k,d){const s=SS[k]?.[d],o=s?.o,ab=o?hora(o[0]):DD[k]?.ab?.[d]?.[0],C=CHEGA[k];if(ab==null)return null;
  const e=s?.e?hora(s.e[0]):null;const c=C.c[lotado(d,k)?0:1];return{ab,m:c,h:ab-c/60,p:ab-(c+C.p)/60,e:e!==null&&e<ab?e:null,eh:e!==null&&e<ab?e-C.e/60:null}}

/* comer: a conta soma o restaurante cheio e o que se perde ficando fora das filas enquanto come e faz a digestão */
function custoComer(k,d){return lembra('c'+chaveD(k,d),()=>noDia(k,d,([I,F])=>{
  const G=D.R.filter(r=>!LEVES.has(r.t)&&!calmo(r)&&r.pop>=15).sort((a,b)=>b.pop-a.pop).slice(0,10),C=[];
  for(let x=I+.25;x<F-.25;x+=.25){const v=G.map(r=>ponto(r.md,x)).filter(y=>y!==null);if(v.length)C.push([x,media(v)])}
  const m=media(C.map(c=>c[1]))||0,o={};for(let h=10.75;h<=Math.min(21.25,F-1);h+=.25){const v=C.filter(c=>c[0]>=h&&c[0]<h+.75+DIG).map(c=>c[1]);o[h]=lota(h)-2*((v.length?media(v):m)-m)}
  return{o,I,F}}))}
// a família almoça das 12h30 em diante (ALM): na hora, com o restaurante mais cheio, ou depois do pico
const fome=h=>h<11.25?(11.25-h)*12:h>13?(h-13)*14:0; // comer cedo ou tarde demais também custa
function melhorHora(k,d,de,ate,peso=()=>0){const{o}=custoComer(k,d);let b=null;for(const x in o){const h=+x;if(h<de||h>ate)continue;const v=o[x]+peso(h);if(!b||v<b[1]-.01)b=[h,v]}return b}
function almoco(k,d){if(!DD[k]||!horario(DD[k],d))return null;return lembra('a'+chaveD(k,d),()=>{
  const a=melhorHora(k,d,ALM,13.25,fome),b=melhorHora(k,d,13.75,15,fome);if(!a||!b)return null;const cedo=a[1]<=b[1]+4,h=cedo?a[0]:b[0];
  return{h,alt:cedo?b[0]:a[0],cedo,fim:h+.75+lota(h)/60+DIG}})}
function jantares(k,d,desde=0,ate=99){if(!DD[k]||!horario(DD[k],d))return[];const F=horario(DD[k],d)[1]; // antes do pico das 18h30 ou depois dele
  return[[17.25,18.25],[19.5,20.75]].map(([a,b])=>melhorHora(k,d,Math.max(a,desde),Math.min(b,F-1.25,ate))?.[0]).filter(Boolean)}
const penaR=al=>al.reduce((s,[t,n])=>s+(n==='Almoço'?t>13?(t-13)*.25:t<11.25?(11.25-t)*.3:0:t<18?(18-t)*.15:t>20?(t-20)*.2:0),0); // o quanto a hora de comer incomoda, na conta do dia

/* bom saber de cada dia da viagem, conferido em fontes em 29/12. O que começa com ! aparece também nas dicas dos dias anteriores */
const BOM={
  '2026-12-30':{usf:['Comecem pelo Universal: no Islands, os hóspedes dos hotéis entram às 8h e já enchem o Hagrid\'s.','O estacionamento é um só para os dois parques e abre perto das 7h.']},
  '2026-12-31':{mk:['!Confiram o ingresso antes de ir: os de 1 dia esgotaram, e o pacote de 2 ou 3 dias de fim de ano não vale neste parque.','Entrem cedo e não saiam: se lotar, o parque pode parar de deixar entrar.']},
  '2027-01-01':{hs:['A manhã é a melhor parte: no dia 1º, muita gente chega tarde.','O Rise of the Resistance falha bastante. Se estiver aberto com fila boa, aproveitem.']},
  '2027-01-03':{usf:['Último dia da programação de Natal nos dois parques.']},
  '2027-01-04':{ak:['O safári costuma fechar às 16:45, bem antes do parque.']},
  '2027-01-05':{epic:['Abre às 10h, uma hora mais tarde que na primeira visita.']},
  '2027-01-06':{ep:['Em 2026, 6 de janeiro foi mais calmo que a média no EPCOT.']}};
const bom=(d,k)=>(BOM[d]?.[k]||[]).map(x=>x.replace(/^!/,'')),alertaBom=()=>[1,2].map(i=>dia(Date.now()+i*24*HR)).flatMap(d=>(plano(d)?.ks||[]).flatMap(k=>(BOM[d]?.[k]||[]).filter(x=>x[0]==='!').map(x=>[d,k,x.slice(1)])));
const friozinho=(d,k)=>{ // o que vestir: a hora da catraca é a mais fria do dia
  const x=clima?.d?.[d],c=chegada(k,d);if(!x||!c||x[2]>12)return'';const t=clima.h?.[`${d}T${String(Math.floor(c.h)).padStart(2,'0')}`]?.[0]??x[2];if(t>14)return'';
  return`Faz ${t}° na chegada e no máximo ${x[1]}° no dia: levem casaco${t<=8?', luva e gorro':''}.`};
const boaSaber=(d,k)=>{const l=[friozinho(d,k),...bom(d,k)].filter(Boolean);return l.length?`<div class="cd bs"><b>Bom saber</b>${l.length>1?`<ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p>${esc(l[0])}</p>`}</div>`:''};
// se a hora do almoço passar (ou a fome vier antes), qual é a outra hora boa?
const outraHora=(k,d,h)=>{const m=almoco(k,d);if(!m)return'';const hj=d===dia();return h<13.5?`Se passar da hora, só depois das ${hh(Math.max(m.h,m.alt))}.`:hj&&vindo(k)?.i>ALM?'':hj&&hora(Date.now())>=ALM?'Se a fome vier antes, podem ir já.':`Se a fome vier antes, dá para ir a partir das ${hh(ALM)}, com mais espera.`};
