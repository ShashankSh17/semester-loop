"""Loop 2: two internal tests + end-term. Same study minutes for everyone; only HOW the minutes are used changes."""
import random, statistics as st
S_READ=7/(9*(1/.40-1)); S_TEST=7/(9*(1/.61-1)); K=S_TEST/S_READ
R=lambda t,S:1/(1+max(t,0)/(9*S))
def run(rng,viva=0,night=0,morning=1,r1=0,concepts=30,weeks=16,vivas=4,MIN=22,hrs=(3,3,6),k=K):
    end=weeks*7; ex=[(37,hrs[0]),(74,hrs[1]),(end,hrs[2])]
    c=[dict(t0=7*(i*(weeks-2)/concepts)+1,S=S_READ*.6) for i in range(concepts)]
    for x in c: x['last']=x['t0']
    def test(x,d):
        ok=rng.random()<R(d-x['last'],x['S'])
        x['S']=x['S']*k if ok else max(x['S']*1.1,S_READ)      # wrong + worked through hints = one good reread
        x['last']=d; return ok
    ev=[((m+1)*end/(vivas+1),'v',0) for m in range(vivas)]+[(d,'e',h) for d,h in ex]
    if r1: ev+=[(d+.5,'d',0) for d in range(5,end-2)]
    need=None
    for d,kind,h in sorted(ev):
        if kind=='d':
            if rng.random()<r1*.5:
                for x in sorted([x for x in c if x['t0']<d],key=lambda x:R(d-x['last'],x['S']))[:5]: test(x,d)
        elif kind=='v' and rng.random()<viva:
            rec=[x for x in c if d-28<x['t0']<d-1]; old=[x for x in c if x['t0']<=d-28]
            for x in rng.sample(rec,min(4,len(rec)))+rng.sample(old,min(1,len(old))):
                ok=test(x,d-.6)
                if not ok and morning: test(x,d-.1)             # missed ones asked again on the way in
        elif kind=='e':
            pool=[x for x in c if x['t0']<d-1]
            if d!=end: pool=[x for x in pool if x['t0']>d-40]
            else: need=sum(MIN*(1-R(d-x['last'],x['S'])) for x in pool)/60
            b=h*60
            if rng.random()<night:
                for x in sorted(pool,key=lambda x:1-R(d-x['last'],x['S'])):
                    cost=2+MIN*(1-R(d-x['last'],x['S']))
                    if b<cost: continue
                    b-=cost
                    if not test(x,d): test(x,d+.35)            # morning re-ask of what was missed
            else:
                for x in pool:                                  # reread in slide order until time runs out
                    cost=MIN*(1-.3*R(d-x['last'],x['S']))
                    if b<cost: break
                    b-=cost; x['S']=max(x['S']*1.1,S_READ); x['last']=d
    m=lambda t:st.mean(R(end+t-x['last'],x['S']) for x in c)
    return need,m(.5),m(30)
def avg(n=4000,seed=5,**kw):
    rng=random.Random(seed); return [st.mean(z) for z in zip(*[run(rng,**kw) for _ in range(n)])]
f=lambda r:"need %.1f h | exam morning %d%% | month later %d%%"%(r[0],round(r[1]*100),round(r[2]*100))
base=avg(); print('today: reread on exam nights ',f(base))
full=dict(viva=1,night=1)
for n,kw in [('hot seat only',dict(viva=1)),('night-before plan only',dict(night=1)),('both, always',full),('both, no morning re-ask',dict(viva=1,night=1,morning=0)),('both, 70%',dict(viva=.7,night=.7)),('both, 50%',dict(viva=.5,night=.5)),('round 1 keen student',dict(r1=.6))]:
    r=avg(**kw); print('%-26s'%n,f(r),'gain +%.0f'%((r[2]-base[2])*100))
print('\nwhole class of students (gain x share who really use it)')
g1=(avg(r1=.6)[2]-base[2])*100; g2=(avg(viva=.7,night=.7)[2]-base[2])*100
for s in (.15,.3): print('round 1, %d%% of students active: +%.1f'%(s*100,g1*s))
for s in (.4,.6,.8): print('new, %d%% of students active: +%.1f'%(s*100,g2*s))
print('\nsensitivity of the +gain for an active student (70%)')
for n,kw in [('30 min per concept',dict(MIN=30)),('15 min',dict(MIN=15)),('45 concepts',dict(concepts=45)),('20 concepts',dict(concepts=20)),('testing works half as well',dict(k=1+(K-1)/2)),('4h end-term night',dict(hrs=(2,2,4))),('9h end-term night',dict(hrs=(4,4,9)))]:
    b=avg(2500,**kw); r=avg(2500,viva=.7,night=.7,**kw); print('%-26s today %d%% -> %d%%  gain +%.0f'%(n,round(b[2]*100),round(r[2]*100),(r[2]-b[2])*100))
