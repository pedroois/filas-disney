# Junta as fichas, o histórico, as distâncias e os ícones em um arquivo por parque.
import json,sys,os,statistics as S
B='/tmp/claude-0/s/265253183621/scratchpad/'; P=B+'parks/'; sys.path.insert(0,P); os.chdir(P)
from dias import carrega,hora
AQ='/home/user/filas-disney/'; PK=('epic','usf','ioa','mk','ep','hs','ak','sw')
I=json.load(open(B+'ic/package/icons.json'))['icons']; DET=json.load(open('det.json')); FULL={i[:8]:i for i in DET}
def tab(f):
    p=None;o={}
    for l in open(AQ+'ferramentas/'+f):
        l=l.strip()
        if not l or l[0]=='#': continue
        if l[0]=='=': p=l[2:]; o[p]=[]; continue
        o[p].append(l.split('|'))
    return o
def de_trem(o,quem,estacao,extra=80): # atração aonde só se chega de trem: vale o lugar da estação, mais o tempo da viagem
    n=len(o['r']); ix={r[0][:8]:i for i,r in enumerate(o['r'])}; a,b=ix[quem],ix[estacao]
    p=lambda i,j:(min(i,j)*n-min(i,j)*(min(i,j)+1)//2+max(i,j)-min(i,j)-1)
    o['r'][a][8:10]=o['r'][b][8:10]
    for j in range(n):
        if j!=a: o['w'][p(a,j)]=extra+(0 if j==b else o['w'][p(b,j)])
def abre(k): # hora de abrir e de fechar de cada dia, para comparar dias que abrem em horas diferentes
    o={}
    for m in ('2026-12','2027-01'):
        for s in json.load(open(f'mes/{k}_{m}.json'))['schedule']:
            if s['type']!='OPERATING' or not '2026-12-20'<=s['date']<='2027-01-09': continue
            f=lambda t:int(t[11:13])+int(t[14:16])/60+(24 if t[:10]>s['date'] else 0); o[s['date']]=[f(s['openingTime']),f(s['closingTime'])]
    return {d:[int(x) if x==int(x) else x for x in v] for d,v in sorted(o.items())}
R=tab('brinquedos.txt'); C=tab('restaurantes.txt'); GO=tab('gostosuras.txt'); IC=dict(l.split() for l in open(AQ+'ferramentas/icones.txt') if l.strip() and l[0]!='#')
A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
norm=lambda s:s.lower().replace('’',"'").strip()
H=carrega(); os.makedirs(AQ+'dados',exist_ok=True)
for k in PK:
    kids=json.load(open(k+'_ch.json'))['children']; byn={}
    for c in kids:
        if c['entityType']=='RESTAURANT': byn.setdefault(norm(c['name']),[]).append(c)
    o={'r':[],'c':[],'s':{},'i':{},'ic':{},'ia':{}}
    for c in R[k]:
        i=FULL[c[0]]; d=DET[i]; o['r'].append([i,c[1],c[2],c[3],int(c[4]),int(c[5]),c[6],c[8],round(d['location']['latitude'],6),round(d['location']['longitude'],6),d['name'].replace('™','').replace('®',''),c[9],c[10],int(c[11]),int(c[12])]+([-int(c[13][1:]) if c[13][0]=='~' else int(c[13])] if len(c)>13 else []))
        if c[0] in IC: o['ic'][c[0]]=IC[c[0]]
    seen={}
    for c in C[k]:
        q=byn[norm(c[0])]; n=seen.get(norm(c[0]),0); seen[norm(c[0])]=n+1; e=q[min(n,len(q)-1)]; l=e.get('location') or {}
        o['c'].append([e['id'],(c[4] if len(c)>4 else c[0]).replace('™','').replace('®',''),c[1],c[2],c[3],round(l['latitude'],6),round(l['longitude'],6)])
    o['g']=[]; ca={c[0]:c for c in o['c']}
    for g in GO.get(k,[]): # pretzel doce e chocolate quente
        if g[0]=='x': o.setdefault('gx',{})[g[1]]=g[2]; continue
        t,quem,nome,oq,pede,preco,ate,onde=g[:8]; assert t in 'pc' and len(g)==9,g
        if ',' in quem: la,lo,ar=quem.split(','); i=''
        else:
            js=[next(c for c in kids if c['id'].startswith(q)) for q in quem.split('+')]; e=js[0]; i='+'.join(c['id'] for c in js); z=ca.get(e['id']); l=e.get('location') or {}; ar=quem and (z[2] if z else ''); la,lo=(z[5],z[6]) if z else (l.get('latitude'),l.get('longitude'))
            if '@' in nome: nome,p=nome.split('@'); la,lo,ar=p.split(',')
        assert ar and la is not None,g; la,lo=round(float(la),6),round(float(lo),6); o['g'].append([t,i,nome,ar,la or 0,lo or 0,oq,pede,preco,ate,onde.lstrip('?~')]+[f for f in [('?' in onde[:2])+2*('~' in onde[:2])] if f])
    ids={r[0][:8] for r in o['r']}
    for e in kids:
        if e['entityType']=='SHOW' and e['id'][:8] not in ids and e.get('location'): o['s'][e['id']]=[round(e['location']['latitude'],6),round(e['location']['longitude'],6)]
    for a,b in IC.items():
        if a.startswith(k+':'): o['ia'][a.split(':')[1]]=b
    for n in sorted(set(o['ic'].values())|set(o['ia'].values())):
        b=I[n]['body']; import re
        o['i'][n]=''.join(re.findall(r' d="([^"]+)"',b))
    o['w']=json.load(open(f'w_{k}.json')); ds=sorted({d for (p,_,_),D in H.items() if p==k for d in D}); o['dias']=[f'2026-12-{d}' for d in ds]; o['h']={}
    for (p,i,n),D in H.items():
        if p==k and i[:8] in ids: o['h'][i]=[''.join('-' if (z:=hora(D[d],h) if d in D else None) is None else A[min(61,round(z/5))] for h in range(7,24)) for d in ds]
    o['ab']=abre(k)
    if k=='ak': de_trem(o,'d5dfc051','4f391f0e')
    s=json.dumps(o,separators=(',',':'),ensure_ascii=False); open(AQ+f'dados/{k}.json','w').write(s)
    import gzip; print(k,len(o['r']),'brinquedos',len(o['c']),'restaurantes',len(o['g']),'gostosuras',len(o['s']),'shows',len(o['i']),'ícones',ds,len(s)//1024,'KB ->',len(gzip.compress(s.encode()))//1024,'KB')
