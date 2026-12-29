# Gera os mapas ilustrados a partir de dados abertos (Overture Maps / OpenStreetMap).
import json, math, collections, sys
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import box as Box, Point, LineString, Polygon, MultiPolygon, shape
from shapely.ops import unary_union, transform
from shapely.strtree import STRtree
PK=('epic','usf','ioa','mk','ep','hs','ak','sw')
BOX=json.load(open('box.json')); DET=json.load(open('det.json'))
T={t:pq.read_table(f'ov_{t}.parquet').to_pylist() for t in('water','land_use','land','infrastructure','building','segment')}
def proj(k):
    q=BOX[k]; lo0,la0=(q[0]+q[2])/2,(q[1]+q[3])/2; kx=111320*math.cos(math.radians(la0)); ky=110574
    return lambda x,y,z=None:((x-lo0)*kx,(la0-y)*ky), (lo0,la0,kx,ky)
def rows(k,t):
    q=BOX[k]; f,_=proj(k)
    for r in T[t]:
        b=r['bbox']
        if b['xmin']<=q[2] and b['xmax']>=q[0] and b['ymin']<=q[3] and b['ymax']>=q[1]:
            g=transform(f,wkb.loads(r['geometry'])); yield r,g

import re
from shapely import affinity, simplify, make_valid
from shapely.geometry import MultiLineString, GeometryCollection, MultiPoint
WALK={'footway','pedestrian','path','steps','living_street'}
OWN={'epic':'Universal Epic Universe','usf':'Universal Studios Florida','ioa':'Universal Islands of Adventure','mk':'Magic Kingdom','ep':'EPCOT','hs':"Disney's Hollywood Studios",'ak':"Disney's Animal Kingdom",'sw':'SeaWorld Orlando'}
def polys(g):
    if g.is_empty: return []
    if g.geom_type=='Polygon': return [g]
    if hasattr(g,'geoms'): return [p for x in g.geoms for p in polys(x)]
    return []
def lines(g):
    if g.is_empty: return []
    if g.geom_type in('LineString','LinearRing'): return [g]
    if hasattr(g,'geoms'): return [p for x in g.geoms for p in lines(x)]
    return []
def ring(c):
    c=[(round(x*5),round(y*5)) for x,y in c]; o=[c[0]]
    for p in c[1:]:
        if p!=o[-1]: o.append(p)
    return o
def path(c,close):
    c=ring(c)
    if close and c[0]==c[-1]: c=c[:-1]
    if len(c)<(3 if close else 2): return ''
    s=f'M{c[0][0]} {c[0][1]}l'; x,y=c[0]; parts=[]
    for a,b in c[1:]: parts.append(f'{a-x} {b-y}'); x,y=a,b
    return s+' '.join(parts).replace(' -','-')+('z' if close else '')
def ppath(ps,tol=.4,mn=4):
    o=[]
    for p in ps:
        if p.area<mn: continue
        q=simplify(p,tol,preserve_topology=True)
        for q in polys(q):
            o.append(path(q.exterior.coords,1))
            for h in q.interiors:
                if Polygon(h).area>mn: o.append(path(h.coords,1))
    return ''.join(o)
def lpath(ls,tol=.4): return ''.join(path(simplify(l,tol).coords,0) for l in ls if l.length>1)
def build(k):
    f,meta=proj(k); own=None
    for r,g in rows(k,'land_use'):
        if r['class']=='theme_park' and (r['names'] or {}).get('primary')==OWN[k]: own=make_valid(g)
    pois=[Point(*f(d['location']['longitude'],d['location']['latitude'])) for d in DET.values() if d['park']==k and d.get('location')]
    ch=[Point(*f(c['location']['longitude'],c['location']['latitude'])) for c in json.load(open(k+'_ch.json'))['children'] if c.get('location') and c['location'].get('latitude') is not None]
    ch=[p for p in ch if own.buffer(5).contains(p)]
    segs=[(r,g) for r,g in rows(k,'segment') if r['class'] in WALK and g.geom_type=='LineString']
    # rede a pé ligada às atrações
    parent={}
    def find(a):
        while parent.setdefault(a,a)!=a: parent[a]=parent[parent[a]]; a=parent[a]
        return a
    key=lambda p:(round(p[0],1),round(p[1],1))
    for r,g in segs:
        for a,b in zip(g.coords,g.coords[1:]): parent[find(key(a))]=find(key(b))
    return dict(k=k,f=f,meta=meta,own=own,pois=pois,ch=ch,segs=segs,find=find,key=key)
import os
ROOT='/home/user/filas-disney/ferramentas/'
def tab(fn,n):
    p=None;o={}
    for l in open(ROOT+fn):
        l=l.strip()
        if not l or l[0]=='#': continue
        if l[0]=='=': p=l[2:]; o[p]=[]; continue
        o[p].append(l.split('|'))
    return o
RIDE=tab('brinquedos.txt',9); FOOD=tab('restaurantes.txt',4); norm=lambda s:s.lower().replace('’',"'").strip()
FULL={i[:8]:i for i in DET}
def mk(k,verbose=1):
    B=build(k); f=B['f']; own=B['own']; pt=lambda l:Point(*f(l['longitude'],l['latitude']))
    kids=json.load(open(k+'_ch.json'))['children']; byn={}
    for c in kids:
        if c['entityType']=='RESTAURANT': byn.setdefault(norm(c['name']),[]).append(c)
    rides=[(FULL[r[0]],r[2],pt(DET[FULL[r[0]]]['location'])) for r in RIDE[k]]
    food=[(c['id'],r[1],pt(c['location'])) for r in FOOD[k] for c in byn[norm(r[0])][:1] if c.get('location')]
    poi=[(l,p) for _,l,p in rides+food]
    # rede a pé: só o que está no parque, unindo pontas próximas
    G=[g for r,g in B['segs'] if own.buffer(12).intersects(g)]
    area=unary_union([p.buffer(330) for _,p in poi]).intersection(own.buffer(12))
    key=B['key']; adj={}
    def add(a,b,g): adj.setdefault(a,{})[b]=(g.length,g); adj.setdefault(b,{})[a]=(g.length,LineString(list(g.coords)[::-1]))
    cnt=collections.Counter()
    for g in G:
        for i,p in enumerate(g.coords): cnt[key(p)]+=1
    for g in G:
        c=[key(p) for p in g.coords]; s=0
        for i in range(1,len(c)):
            if i==len(c)-1 or cnt[c[i]]>1:
                if c[s]!=c[i]:
                    L=LineString(c[s:i+1])
                    if c[i] not in adj.get(c[s],{}) or adj[c[s]][c[i]][0]>L.length: add(c[s],c[i],L)
                s=i
    def comps():
        seen={};n=0
        for a in adj:
            if a in seen: continue
            st=[a];seen[a]=n
            while st:
                x=st.pop()
                for y in adj[x]:
                    if y not in seen: seen[y]=n; st.append(y)
            n+=1
        return seen,n
    # junta componentes com pulos curtos (portões, praças)
    for lim in (6,14,28,45):
        for _ in range(60):
            seen,n=comps()
            if n<2: break
            pts=collections.defaultdict(list)
            for a,c in seen.items(): pts[c].append(a)
            big=max(pts,key=lambda c:len(pts[c])); tree=STRtree([Point(a) for a in pts[big]]); best=None
            for c in pts:
                if c==big: continue
                for a in pts[c]:
                    j=tree.nearest(Point(a)); b=pts[big][j]; d=math.dist(a,b)
                    if d<=lim and (best is None or d<best[0]): best=(d,a,b)
            if not best: break
            add(best[1],best[2],LineString([best[1],best[2]]))
    seen,n=comps(); sz=collections.Counter(seen.values()); main=sz.most_common(1)[0][0]
    adj={a:v for a,v in adj.items() if seen[a]==main}
    # liga cada ponto de interesse ao caminho mais próximo
    def link(p):
        best=None
        for a in adj:
            for b,(L,g) in adj[a].items():
                if a<b:
                    d=g.distance(p)
                    if best is None or d<best[0]: best=(d,a,b,g)
        return best
    far=[]
    for i,l,p in rides+food:
        d,a,b,g=link(p); far.append((round(d),i[:8]))
    if verbose: print(k,'nós',len(adj),'arestas',sum(map(len,adj.values()))//2,'fora da rede',len(sz)-1,'mais longe do caminho',sorted(far)[-4:])
    return dict(B=B,adj=adj,rides=rides,food=food,poi=poi,kids=kids)
import random
from shapely import prepare, contains_xy
LONGE={'epic':150,'ioa':150,'mk':170,'ep':190,'hs':120,'ak':120,'usf':105,'sw':85}
def smooth(p,n=2):
    c=list(p.exterior.coords)[:-1]
    for _ in range(n):
        o=[]
        for i,a in enumerate(c):
            b=c[(i+1)%len(c)]; o+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        c=o
    return Polygon(c)
def pts(P): # coordenadas em diferenças, 0,2 m
    o=[];x=y=0
    for a,b in P: a,b=round(a*5),round(b*5); o+=[a-x,b-y]; x,y=a,b
    return o
def export(k):
    M=mk(k,0); B=M['B']; own=B['own']; adj=M['adj']; rnd=random.Random(7)
    ed=[g for a in adj for b,(L,g) in adj[a].items() if a<b]
    far=unary_union([p.buffer(LONGE.get(k,105)) for _,p in M['poi']])
    h=unary_union([g.intersection(far.buffer(15)).buffer(34) for g in ed if far.intersects(g)]+[p.buffer(42) for _,p in M['poi']])
    big=max(polys(h.buffer(38).buffer(-34)),key=lambda p:p.area); big=Polygon(big.exterior)
    big=max(polys(big.intersection(own.buffer(18))),key=lambda p:p.area)
    isl=smooth(simplify(Polygon(big.exterior).buffer(12).buffer(-12) if big.geom_type=='Polygon' else big,9)); prepare(isl)
    I=lambda g:make_valid(g).intersection(isl)
    A=lambda t,ok:[p for r,g in rows(k,t) if ok(r) and g.geom_type in('Polygon','MultiPolygon') and g.intersects(isl) for p in polys(I(g))]
    J=lambda ps,g=.3:polys(unary_union([p.buffer(g) for p in ps])) if ps else []
    o={}
    o['ilha']=path(isl.exterior.coords,1)
    green=A('land_use',lambda r:r['class'] in('grass','garden','flowerbed','meadow','park','playground','dog_park'))+A('land',lambda r:r['class'] in('scrub','wetland'))
    wood=A('land',lambda r:r['subtype']=='forest')
    o['verde']=ppath(J(green),.6,12); o['mata']=ppath(J(wood),.8,20)
    o['flor']=ppath(A('land_use',lambda r:r['class']=='flowerbed'),.5,4)
    o['areia']=ppath(J(A('land',lambda r:r['class'] in('sand','beach','shingle'))),.6,10); o['rocha']=ppath(J(A('land',lambda r:r['class'] in('bare_rock','scree','rock','cliff'))),.6,10)
    wat=A('water',lambda r:not r['is_salt'] if False else True); o['agua']=ppath(J(wat,.15),.5,6)
    o['rio']=lpath([l for r,g in rows(k,'water') if g.geom_type=='LineString' and g.intersects(isl) for l in lines(g.intersection(isl))],.6)
    o['praca']=ppath(J(A('land_use',lambda r:r['class']=='pedestrian')),.5,10)
    o['ponte']=ppath(J(A('infrastructure',lambda r:r['class'] in('bridge','pier','platform'))),.5,6)
    W={'pedestrian':[],'footway':[],'path':[]}
    for r,g in rows(k,'segment'):
        if r['class'] in WALK and g.geom_type=='LineString' and g.intersects(isl):
            W['pedestrian' if r['class']=='pedestrian' else 'path' if r['class']=='path' else 'footway']+=lines(g.intersection(isl))
    o['via1'],o['via2'],o['via3']=[lpath(W[c],.4) for c in('pedestrian','footway','path')]
    o['serv']=lpath([l for r,g in rows(k,'segment') if r['class'] in('service','track','unclassified','tertiary') and g.intersects(isl) for l in lines(g.intersection(isl))],.7)
    o['trem']=lpath([l for r,g in rows(k,'segment') if r['subtype']=='rail' and g.intersects(isl) for l in lines(g.intersection(isl))],.6)
    o['trk']=lpath([l for r,g in rows(k,'infrastructure') if r['class']=='roller_coaster' and g.geom_type=='LineString' and g.intersects(isl) for l in lines(g.intersection(isl))],.35)
    # prédios por área e altura
    P=M['poi']; pred={}; nb=0
    for r,g in rows(k,'building'):
        if r.get('is_underground') or not g.intersects(isl) or not isl.contains(g.representative_point()): continue
        for p in polys(make_valid(g)):
            if p.area<9: continue
            H=r['height'] or (r['num_floors'] or 0)*4 or (3.5 if p.area<60 else 5 if r['class']=='roof' else 6 if p.area<400 else 9)
            H=next(c for c in(4,7,11,18,30,60) if H<=c or c==60); c=p.representative_point(); l=min(P,key=lambda q:q[1].distance(c))[0]
            q=ppath([p],.35,6)
            if q: pred.setdefault((l,H),[]).append(q); nb+=1
    o['pred']=[[l,H,''.join(v)] for (l,H),v in sorted(pred.items(),key=lambda x:x[0][1])]
    # árvores: as mapeadas e outras espalhadas nas matas
    blk=unary_union([p for r,g in rows(k,'building') if g.intersects(isl) for p in polys(make_valid(g))]+wat+[g.buffer(2.2) for g in ed]); prepare(blk)
    T=[(g.x,g.y) for r,g in rows(k,'land') if r['class']=='tree' and g.geom_type=='Point' and contains_xy(isl,g.x,g.y)]
    grid=set((round(x/5),round(y/5)) for x,y in T); real=len(T)
    for p in J(wood)+J(green):
        prepare(p); dens=55 if p.area>0 else 55
        for _ in range(int(p.area/(48 if any(p.intersects(w) for w in wood) else 150))):
            x=rnd.uniform(p.bounds[0],p.bounds[2]); y=rnd.uniform(p.bounds[1],p.bounds[3]); c=(round(x/5),round(y/5))
            if c in grid or not contains_xy(p,x,y) or contains_xy(blk,x,y): continue
            grid.add(c); T.append((x,y))
    T.sort(key=lambda t:t[1]); o['arv']=pts(T)
    # banheiros e água
    o['wc']=pts(sorted({(round(c.x,1),round(c.y,1)) for r,g in rows(k,'infrastructure') if r['class']=='toilets' for c in[g.representative_point()] if isl.contains(c)}))
    o['beber']=pts(sorted({(round(c.x,1),round(c.y,1)) for r,g in rows(k,'infrastructure') if r['class']=='drinking_water' for c in[g.representative_point()] if isl.contains(c)}))
    # rede a pé
    ids={}; N=[]; E=[]
    keep=lambda g:isl.buffer(25).intersects(g)
    for a in adj:
        for b,(L,g) in adj[a].items():
            if a<b and keep(g):
                for z in(a,b):
                    if z not in ids: ids[z]=len(N); N.append(z)
                c=list(simplify(g,.6).coords)
                if ids[a]!=ids[b] or 1:
                    if (round(c[0][0],1),round(c[0][1],1))!=a: c=c[::-1]
                E.append([ids[a],ids[b],round(L),*[round(v*5) for q in c[1:-1] for v in q]])
    o['nos']=pts(N); o['ar']=E
    import heapq
    def link(p):
        best=None
        for a in adj:
            for b2,(L,g) in adj[a].items():
                if a<b2:
                    d=g.distance(p)
                    if best is None or d<best[0]: s0=g.project(p); s0=s0 if math.dist(g.coords[0],a)<math.dist(g.coords[-1],a) else L-s0; best=(d,a,b2,s0,L)
        return best
    LK=[link(p) for _,_,p in M['rides']]; tri=[]
    for i,(d0,a,b2,s0,L) in enumerate(LK):
        D={a:s0,b2:L-s0}; Q=[(s0,a),(L-s0,b2)]; heapq.heapify(Q)
        while Q:
            d,u=heapq.heappop(Q)
            if d>D[u]: continue
            for w,(l,_) in adj[u].items():
                if d+l<D.get(w,1e9): D[w]=d+l; heapq.heappush(Q,(d+l,w))
        for j in range(i+1,len(LK)):
            d1,a1,b1,s1,L1=LK[j]; m=min(D.get(a1,1e9)+s1,D.get(b1,1e9)+L1-s1)
            if {a,b2}=={a1,b1}: m=min(m,abs(s0-(s1 if a==a1 else L1-s1)))
            tri.append(round((d0+d1+min(m,3000))/10))
    json.dump(tri,open(f'w_{k}.json','w'))
    lo0,la0,kx,ky=B['meta']; b=isl.bounds
    o['proj']=[round(lo0,6),round(la0,6),round(kx,1),ky]; o['cx']=[round(v) for v in b]
    json.dump(o,open(f'/home/user/filas-disney/mapas/{k}.json','w'),separators=(',',':'),ensure_ascii=False)
    import gzip
    s=json.dumps(o,separators=(',',':')); print(k,'ilha',round(isl.area),'m²',o['cx'],'prédios',nb,'árvores',real,'+',len(T)-real,'banheiros',len(o['wc'])//2,'água',len(o['beber'])//2,'nós',len(N),'|',len(s)//1024,'KB, compactado',len(gzip.compress(s.encode()))//1024,'KB',flush=True)
if __name__=='__main__':
    for k in (sys.argv[1:] or PK): export(k)
