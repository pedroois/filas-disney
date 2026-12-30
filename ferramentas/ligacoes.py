# ligações que faltam na rede de caminhos, conferidas uma a uma no desenho. python3 ligacoes.py pasta/ -> regrava pasta/mapas/*.json
import json,math,sys
R=(sys.argv[1] if len(sys.argv)>1 else '.').rstrip('/')
ESQ={'ioa':[(-171,-159),(2,-144)],'usf':[(-69,-282),(-79,-245)],'ep':[(-63,414)]} # ruas que se cruzam sem esquina
LIGA={ # pontos em metros do mapa; cada lista vira uma linha entre a rua mais perto do primeiro e a do último ponto
 'ioa':[[(-116,-67),(-108,-26),(-105,-17)]],                      # praça do VelociCoaster
 'epic':[[(114,149),(142,156)],[(114,149),(154,121)],             # praça da entrada
         [(39,118),(39,108)],[(-141,-84),(-140,-89)],[(-145,-90),(-140,-92)],[(-12,-163),(-16,-149)],[(-29,28),(-33,19)]],
 'usf':[[(82,-20),(76,-23)],[(79,8),(79,11)],[(40,-48),(48,-50)]],
 'mk':[[(225,40),(227,45)],[(225,-161),(219,-163)],[(276,-184),(282,-188)]],
 'hs':[[(49,-125),(49,-131)],[(50,-80),(56,-80)],[(103,164),(96,167)],[(-143,93),(-141,97)],[(-20,46),(-20,52)]],
 'ep':[[(228,1),(223,6)],[(-51,-34),(-42,-35)],[(150,360),(151,374)],[(-152,-16),(-155,-20)]],
 'ak':[[(-2,565),(10,622)]]}                                      # calçada antes da catraca
def comp(g): return sum(math.dist(a,b) for a,b in zip(g,g[1:]))
def perto(g,q): # ponto da linha g mais perto de q: distância, metros desde o começo, trecho, ponto
    m=None;s=0
    for i,(a,b) in enumerate(zip(g,g[1:])):
        L=math.dist(a,b);t=max(0,min(1,((q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1]))/L/L)) if L else 0;p=(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);d=math.dist(p,q)
        if m is None or d<m[0]: m=(d,s+L*t,i,p)
        s+=L
    return m
def cruza(g,h):
    for a,b in zip(g,g[1:]):
        for c,d in zip(h,h[1:]):
            r=(b[0]-a[0],b[1]-a[1]);s=(d[0]-c[0],d[1]-c[1]);z=r[0]*s[1]-r[1]*s[0]
            if abs(z)<1e-9: continue
            t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/z;u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/z
            if 0<t<1 and 0<u<1: yield(a[0]+r[0]*t,a[1]+r[1]*t)
for k in sorted(set(ESQ)|set(LIGA)):
    f=f'{R}/mapas/{k}.json';j=json.load(open(f));N=[];x=y=0
    for i in range(0,len(j['nos']),2): x+=j['nos'][i];y+=j['nos'][i+1];N.append((x/5,y/5))
    E=[[a,b,[N[a]]+[(m[i]/5,m[i+1]/5) for i in range(0,len(m),2)]+[N[b]]] for a,b,l,*m in j['ar']];n0,e0=len(N),len(E)
    def no(q,so=None): # o nó naquele ponto da rua; se não existe, parte a rua ali
        i=min(so or range(len(E)),key=lambda i:perto(E[i][2],q)[0]);a,b,g=E[i];d,s,t,p=perto(g,q)
        if d>4 and so is None: N.append(q);return len(N)-1
        if s<1.5: return a
        if comp(g)-s<1.5: return b
        N.append(p);n=len(N)-1;E[i]=[a,n,g[:t+1]+[p]];E.append([n,b,[p]+g[t+1:]]);return n
    for q in ESQ.get(k,[]):
        c=min(((math.dist(z,q),i,m,z) for i in range(len(E)) for m in range(i+1,len(E)) if not {E[i][0],E[i][1]}&{E[m][0],E[m][1]} for z in cruza(E[i][2],E[m][2])),default=None)
        if not c or c[0]>4: print(k,'cruzamento não achado',q);continue
        u=no(c[3],[c[1]]);v=no(c[3],[c[2]])
        if u!=v: # as duas ruas passam a usar a mesma esquina
            for e in E:
                if e[0]==v: e[0]=u;e[2][0]=N[u]
                if e[1]==v: e[1]=u;e[2][-1]=N[u]
    for l in LIGA.get(k,[]):
        I=[no(l[0])]+[len(N)+i for i in range(len(l)-2)];N+=l[1:-1];I.append(no(l[-1]))
        for a,b in zip(I,I[1:]): E.append([a,b,[N[a],N[b]]])
    n=[];x=y=0
    for p in N: a,b=round(p[0]*5),round(p[1]*5);n+=[a-x,b-y];x,y=a,b
    j['nos']=n;j['ar']=[[a,b,round(comp(g))]+[v for p in g[1:-1] for v in(round(p[0]*5),round(p[1]*5))] for a,b,g in E]
    json.dump(j,open(f,'w'),separators=(',',':'),ensure_ascii=False);print(k,'nós',n0,'→',len(N),'| trechos',e0,'→',len(E))
