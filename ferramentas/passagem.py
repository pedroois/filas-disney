# Gera mapas/liga.json: a passagem a pé entre o Universal e o Islands (com o CityWalk e o trem), para o mapa dos dois juntos.
# As coordenadas são as do mapa do Universal. Uso, na mesma pasta dos dados do mapas.py: python3 passagem.py <saída> <pasta dos mapas prontos>
import sys,json,math,random
import mapas as M
from shapely import make_valid,simplify,prepare,contains_xy
from shapely.geometry import Polygon,LineString,Point,box as Caixa
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
f0=M.proj('usf'); velha=M.proj; M.proj=lambda k:f0 if k=='liga' else velha(k); M.BOX['liga']=[-81.4712,28.4709,-81.4642,28.4765]
Z=Polygon([(96,498),(120,470),(150,400),(160,345),(175,312),(196,292),(238,252),(262,262),(300,372),(392,392),(392,452),(345,560),(262,572),(205,545),(140,575),(96,540)]) # onde ficam os caminhos que ligam os dois
seg=[(r,g) for r,g in M.rows('liga','segment') if r['class'] in M.WALK|{'steps'} and g.geom_type=='LineString' and Z.buffer(3).contains(g)]
print('caminhos',len(seg),round(sum(g.length for _,g in seg)),'m')
def anel(c,n=2):
    c=list(c)[:-1]
    for _ in range(n):
        o=[]
        for i,a in enumerate(c):
            b=c[(i+1)%len(c)]; o+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        c=o
    return c
cw=unary_union([g for _,g in seg if g.centroid.x>228]).buffer(26).buffer(20).buffer(-20); cw=Polygon(cw.exterior) if cw.geom_type=='Polygon' else unary_union([Polygon(p.exterior) for p in cw.geoms])
h=unary_union([g.buffer(17) for _,g in seg]+[cw]).buffer(10).buffer(-10); big=max(M.polys(h),key=lambda p:p.area)
big=simplify(Polygon(big.exterior,[i for i in big.interiors if Polygon(i).area>900]),4)
isl=orient(make_valid(Polygon(anel(big.exterior.coords),[anel(i.coords) for i in big.interiors]))); prepare(isl)
I=lambda g:make_valid(g).intersection(isl)
A=lambda t,ok:[p for r,g in M.rows('liga',t) if ok(r) and g.geom_type in('Polygon','MultiPolygon') and g.intersects(isl) for p in M.polys(I(g))]
J=lambda ps,g=.3:M.polys(unary_union([p.buffer(g) for p in ps])) if ps else []
o={'ilha':M.path(isl.exterior.coords,1)+''.join(M.path(i.coords,1) for i in isl.interiors)}
green=A('land_use',lambda r:r['class'] in('grass','garden','flowerbed','meadow','park'))+A('land',lambda r:r['class'] in('scrub','wetland')); wood=A('land',lambda r:r['subtype']=='forest'); wat=A('water',lambda r:True)
o['verde']=M.ppath(J(green),.6,12); o['mata']=M.ppath(J(wood),.8,20)
o['praca']=M.ppath(J(A('land_use',lambda r:r['class']=='pedestrian')),.5,10); o['ponte']=M.ppath(J(A('infrastructure',lambda r:r['class'] in('bridge','pier','platform'))),.5,6)
o['via1']=M.lpath([g for r,g in seg if r['class']=='pedestrian'],.4); o['via2']=M.lpath([g for r,g in seg if r['class']!='pedestrian'],.4)
u,i=[json.load(open(f'{sys.argv[2]}/{k}.json')) for k in('usf','ioa')]
trem=[g for r,g in M.rows('liga','segment') if r['class']=='funicular'] # o Hogwarts Express, de estação a estação
if not trem: trem=[M.transform(f0[0],M.wkb.loads(r['geometry'])) for r in M.T['segment'] if r['class']=='funicular' and (r['names'] or {}).get('primary')=='Hogwarts Express']
o['trilho']=M.lpath(trem,.6); print('trem',[round(g.length) for g in trem])
pred={}; nb=0
for r,g in M.rows('liga','building'):
    if r.get('is_underground') or not g.intersects(isl) or not isl.contains(g.representative_point()): continue
    for p in M.polys(make_valid(g)):
        if p.area<9: continue
        H=r['height'] or (r['num_floors'] or 0)*4 or (3.5 if p.area<60 else 5 if r['class']=='roof' else 6 if p.area<400 else 9); H=next(c for c in(4,7,11,18,30,60) if H<=c or c==60); q=M.ppath([p],.35,6)
        if q: pred.setdefault(H,[]).append(q); nb+=1
o['pred']=[['_',H,''.join(v)] for H,v in sorted(pred.items())]
blk=unary_union([p for r,g in M.rows('liga','building') if g.intersects(isl) for p in M.polys(make_valid(g))]+wat+[g.buffer(2.6) for _,g in seg]); prepare(blk); rnd=random.Random(7)
T=[(g.x,g.y) for r,g in M.rows('liga','land') if r['class']=='tree' and g.geom_type=='Point' and contains_xy(isl,g.x,g.y)]; ja={(round(x/6),round(y/6)) for x,y in T}; real=len(T)
for p in J(wood)+J(green)+[isl.difference(blk.buffer(2))]:
    prepare(p); a=p.area
    for _ in range(int(a/170)):
        x=rnd.uniform(p.bounds[0],p.bounds[2]); y=rnd.uniform(p.bounds[1],p.bounds[3]); c=(round(x/6),round(y/6))
        if c in ja or not contains_xy(p,x,y) or contains_xy(blk,x,y): continue
        ja.add(c); T.append((x,y))
T.sort(key=lambda t:t[1]); o['arv']=M.pts(T); o['wc']=M.pts(sorted({(round(c.x,1),round(c.y,1)) for r,g in M.rows('liga','infrastructure') if r['class']=='toilets' for c in[g.representative_point()] if isl.contains(c)})); o['beber']=[]
# rede a pé
key=lambda p:(round(p[0],1),round(p[1],1)); cnt={}
def nos(j,dx=0,dy=0):
    x=y=0;r=[]
    for a,b in zip(j['nos'][::2],j['nos'][1::2]): x+=a;y+=b; r.append((x/5+dx,y/5+dy))
    return r
dx,dy=(i['proj'][0]-u['proj'][0])*u['proj'][2],(u['proj'][1]-i['proj'][1])*u['proj'][3]; fora=nos(u)+nos(i,dx,dy)
for _,g in seg:
    for p in g.coords: cnt[key(p)]=cnt.get(key(p),0)+1
junto=lambda p:min(math.dist(p,q) for q in fora)<2.5
ids={};N=[];E=[]
def no(p):
    if p not in ids: ids[p]=len(N); N.append(p)
    return ids[p]
for _,g in seg:
    c=[key(p) for p in g.coords]; s=0
    for k in range(1,len(c)):
        if k==len(c)-1 or cnt[c[k]]>1 or junto(c[k]):
            if c[s]!=c[k]:
                L=LineString(c[s:k+1]); q=list(simplify(L,.5).coords); E.append([no(c[s]),no(c[k]),round(L.length),*[round(v*5) for z in q[1:-1] for v in z]])
            s=k
o['nos']=M.pts(N); o['ar']=E; b=isl.bounds; o['proj']=u['proj']; o['cx']=[round(v) for v in b]
# prova: dá para ir a pé de um parque ao outro?
adj={}
for a,b2,l,*_ in E: adj.setdefault(a,[]).append((b2,l)); adj.setdefault(b2,[]).append((a,l))
U,V=nos(u),nos(i,dx,dy); pu=[k for k,p in enumerate(N) if min(math.dist(p,q) for q in U)<2.5]; pi=[k for k,p in enumerate(N) if min(math.dist(p,q) for q in V)<2.5]
D={k:0 for k in pu}; Q=list(D)
while Q:
    a=min(Q,key=D.get); Q.remove(a)
    for b2,l in adj.get(a,[]):
        if D[a]+l<D.get(b2,1e9): D[b2]=D[a]+l; Q.append(b2)
print('ligam ao Universal',[tuple(map(round,N[k])) for k in pu],'ao Islands',[(tuple(map(round,N[k])),D.get(k)) for k in pi])
s=json.dumps(o,separators=(',',':')); open(sys.argv[1],'w').write(s); print('ilha',round(isl.area),'m²',o['cx'],'buracos',len(isl.interiors),'prédios',nb,'árvores',real,'+',len(T)-real,'banheiros',len(o['wc'])//2,'nós',len(N),'|',len(s)//1024,'KB')
