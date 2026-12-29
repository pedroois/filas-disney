// Hora de chegar, hora de comer e o plano de cada dia da viagem.
'use strict';
// c: minutos antes de abrir para estar na catraca (dia lotado, dia comum); p: do estacionamento até a catraca; e: antes da entrada antecipada.
const CHEGA={epic:{c:[75,60],p:20,e:60},usf:{c:[45,30],p:30,e:45},ioa:{c:[60,45],p:30,e:45},mk:{c:[50,45],p:40,e:20},ep:{c:[60,45],p:20,e:45},hs:{c:[60,45],p:20,e:45},ak:{c:[45,40],p:20,e:40},sw:{c:[30,20],p:20,e:0}};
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
const fome=h=>h<11.25?(11.25-h)*12:h>13?(h-13)*14:0; // comer cedo ou tarde demais também custa
function melhorHora(k,d,de,ate,peso=()=>0){const{o}=custoComer(k,d);let b=null;for(const x in o){const h=+x;if(h<de||h>ate)continue;const v=o[x]+peso(h);if(!b||v<b[1]-.01)b=[h,v]}return b}
function almoco(k,d){if(!DD[k]||!horario(DD[k],d))return null;return lembra('a'+chaveD(k,d),()=>{
  const a=melhorHora(k,d,10.75,11.75,fome),b=melhorHora(k,d,13.75,15,fome);if(!a||!b)return null;const cedo=a[1]<=b[1]+4,h=cedo?a[0]:b[0];
  return{h,alt:cedo?b[0]:a[0],cedo,fim:h+.75+lota(h)/60+DIG}})}
function jantar(k,d,desde=0){if(!DD[k]||!horario(DD[k],d))return null;const F=horario(DD[k],d)[1],b=melhorHora(k,d,Math.max(16.75,desde),Math.min(20.75,F-1.25));return b?b[0]:null}
