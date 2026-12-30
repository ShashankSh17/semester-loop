"""Round 2 check of the final bundle. Adds After-Class Recall (one spoken question on a topic the student opened) to the Round 1->2 model."""
import sys; sys.argv=['x']
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    import importlib.util; sp=importlib.util.spec_from_file_location('s2',__file__.replace('round2_simulation','semester2')); s2=importlib.util.module_from_spec(sp); sp.loader.exec_module(s2)
import random, statistics as st
R,S_READ,K=s2.R,s2.S_READ,s2.K
def run(rng,cls=0,k=K,MIN=22,viva=0,night=0,hrs=(3,3,6),concepts=30,weeks=16):
    end=weeks*7; ex=[(37,hrs[0]),(74,hrs[1]),(end,hrs[2])]
    c=[dict(t0=7*(i*(weeks-2)/concepts)+1,S=S_READ*.6) for i in range(concepts)]
    for x in c: x['last']=x['t0']
    def test(x,d):
        ok=rng.random()<R(d-x['last'],x['S']); x['S']=x['S']*k if ok else max(x['S']*1.1,S_READ); x['last']=d; return ok
    ev=[(x['t0']+.3,'c',j) for j,x in enumerate(c)]+[((m+1)*end/5,'v',0) for m in range(4)]+[(d,'e',h) for d,h in ex]
    for d,kind,h in sorted(ev):
        if kind=='c':
            if rng.random()<cls: test(c[h],d)
        elif kind=='v' and rng.random()<viva:
            rec=[x for x in c if d-28<x['t0']<d-1]; old=[x for x in c if x['t0']<=d-28]
            for x in rng.sample(rec,min(4,len(rec)))+rng.sample(old,min(1,len(old))):
                if not test(x,d-.6): test(x,d-.1)
        elif kind=='e':
            pool=[x for x in c if x['t0']<d-1]
            if d!=end: pool=[x for x in pool if x['t0']>d-40]
            b=h*60
            if rng.random()<night:
                for x in sorted(pool,key=lambda x:1-R(d-x['last'],x['S'])):
                    cost=2+MIN*(1-R(d-x['last'],x['S']))
                    if b<cost: continue
                    b-=cost
                    if not test(x,d): test(x,d+.35)
            else:
                for x in pool:
                    cost=MIN*(1-.3*R(d-x['last'],x['S']))
                    if b<cost: break
                    b-=cost; x['S']=max(x['S']*1.1,S_READ); x['last']=d
    m=lambda t:st.mean(R(end+t-x['last'],x['S']) for x in c)
    return m(.5),m(30)
def avg(n=3000,**kw):
    rng=random.Random(5); return [st.mean(z)*100 for z in zip(*[run(rng,**kw) for _ in range(n)])]
b=avg(); print('today',b)
for n,kw in dict(file_only=dict(),cls25=dict(cls=.25),viva70=dict(viva=.7),night70=dict(night=.7),v_n_70=dict(viva=.7,night=.7),all70_c25=dict(viva=.7,night=.7,cls=.25),all50_c15=dict(viva=.5,night=.5,cls=.15),all35_c10=dict(viva=.35,night=.35,cls=.1)).items():
    r=avg(**kw); print(n,[round(x,1) for x in r],'gain',round(r[1]-b[1],1))
a=avg(viva=.7,night=.7,cls=.25)[1]-b[1]
for s in (.2,.4,.6,.8): print('class share',s,round(a*s,1))
print('stress'); 
for n,kw in [('half',dict(k=1+(K-1)/2)),('30min',dict(MIN=30)),('15min',dict(MIN=15)),('45c',dict(concepts=45)),('20c',dict(concepts=20)),('4h',dict(hrs=(2,2,4))),('9h',dict(hrs=(4,4,9)))]:
    x=avg(1500,**kw)[1]; y=avg(1500,viva=.7,night=.7,cls=.25,**kw)[1]; print(n,round(x),round(y),round(y-x,1))
