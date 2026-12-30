"""repeats.py learn | repeats.py put PART OF | repeats.py twins
Repairs the links Douay-Rheims -> Vulgate where one Latin word was given the same English word from several parts of its verse
(the interlinear then read "et: And And and"), and other links the model is very sure of (margin 12 or more).
learn: a linear model learns from the books read by hand (hand/: Matthew, Mark, Luke 1-11, Ruth; their links before the reading come from git) how a
  Douay word finds its Latin word; "learn test" leaves out Mark, Ruth and Genesis 1-11 and measures on them. Writes repeats.pkl in LINKS_WORK.
put: repairs the other books in data/ (PART OF: one part of so many, to run side by side). Verses read by hand are left alone.
  A changed link the model is less sure of (margin under 8) is marked uncertain (V.uq.d).
twins (after put): an English word and its Latin word both stand equally often in a verse ("to David. And David" / "ad David. Quæsivitque David")
  but one Latin copy was left over: they are joined in order."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json,re,collections,math,random,pickle,time,subprocess,itertools,glob
import doubt
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..',''); S=os.path.join(os.environ.get('LINKS_WORK','.'),''); READ=('MRK','MAT','LUK','RUT')
EPISTLES=('GAL','EPH','PHP','COL','1TH','2TH','1TI','2TI','TIT','PHM','HEB','JAS','1PE','2PE','1JN','2JN','3JN','JUD','REV')     # and the Apocalypse
def load(f): t=open(f,encoding='utf8').read(); a=t.index('(')+1; z=t.rindex(')'); return t,a,z,json.loads(t[a:z])
W=doubt.words; h=lambda w,x:-1 if w[x] is None or w[x]<0 else w[x]
X=load(P+'data/lexicon.js')[3]; F=X['latinForms']; E=X['latinEntries']
EST=set('est sunt es sum sumus estis esset essent sit sint fuerat fuerant fuit fuerit fuerint erat erant esse eram eras erit erunt eris ero esto estote'.split())
HELP=set('is are was were be been being am art wast have has hath hast had having shall shalt will wilt should shouldst would may might mayest can could canst do did doth dost let i he she it they we thou ye you there not to'.split())
def cls(x): return x if x in HELP or x in COMMON else 'C'
COMMON=set()
def verses(b): return [V for c in b['chapters'] for V in c]
def tables(books):
    t=collections.Counter(); r=collections.Counter(); c=collections.Counter(); g=collections.Counter(); gl=collections.Counter(); gg=collections.Counter()
    for b,wt in books:
        for V in verses(b):
            D,L,G=W(V['d']),W(V['l']),V['g']; q=V.get('uq') or {}
            for i,w in enumerate(D):
                x=w[0].lower(); r[x]+=wt
                if h(w,1)>=0 and i not in q.get('d',()): t[x,linfo(L[w[1]])[1]]+=wt
            for i,w in enumerate(L):
                l=linfo(w)[1]; c[l]+=wt; gl[l]+=wt
                if h(w,2)>=0 and i not in q.get('l',()): g[l,G[w[2]][1]]+=wt
            for x in G: gg[x[1]]+=wt
    return t,r,c,g,gl,gg
B=lambda p:'0' if p<=0 else str(max(-6,int(round(math.log(p,2)))))
def bk(n): return str(max(-5,min(5,n)))
def fd(V,D,L,lk,i,T,q,inv):
    t,r,c=T[:3]; x=D[i][0].lower(); cx=cls(x); n=len(D); m=len(L); cur=h(D[i],1)
    nx=D[i+1][0].lower() if i+1<n else '$'; pv=D[i-1][0].lower() if i else '^'
    # next word that is not a helper
    k=i+1
    while k<n and (D[k][0].lower() in HELP or D[k][0].lower() in('the','a','an')): k+=1
    main=lk[k] if k<n and k<=i+6 else -2; mpos=linfo(L[main])[0] if main>=0 else '-'
    k2=i+1
    while k2<n and lk[k2]<0: k2+=1
    nl=lk[k2] if k2<n else m
    k3=i-1
    while k3>=0 and lk[k3]<0: k3-=1
    pl=lk[k3] if k3>=0 else -1
    qx='?' if i in q else '!'
    out=[(-1,['N','N'+x,'N'+cx+nx,'Np'+cx+pv,'Ncur'+qx+(str(cur<0)),'Ncur'+x+str(cur<0),'Nm'+cx+mpos,'Nbest'+cx+B(max([t[x,linfo(w)[1]]/max(1,r[x]) for w in L] or [0]))])]
    for j in range(m):
        l=L[j][0].lower(); pos,lem,par=linfo(L[j]); p1=t[x,lem]/max(1,r[x]); p2=t[x,lem]/max(1,c[lem])
        f=['p1'+B(p1),'p2'+B(p2),'p1'+cx+B(p1),'xl'+x+'|'+lem,'xf'+x+'|'+l,'xp'+cx+pos,'po'+pos]
        if j==cur: f+=['cur'+qx,'cur'+qx+cx,'cur'+qx+B(p1)]
        same='V' if pos=='verb' else 'P' if pos[:4]=='prep' else 'N' if pos in('noun','proper') else pos[:4]
        if j==main: f+=['=main','=main'+cx,'=main'+cx+same,'=mainx'+cx+nx]
        elif main>=0: f+=['dm'+bk(j-main)+cx,'dm'+bk(j-main)+cx+(l if l in EST else same)]
        f+=['dn'+bk(j-nl),'dn'+bk(j-nl)+cx+same,'dp'+bk(j-pl),'dp'+bk(j-pl)+cx+same]
        f.append('dg'+str(min(6,int(abs(j/max(1,m)-i/max(1,n))*10))))
        o=[D[a][0].lower() for a in inv.get(j,()) if a!=i]
        f+=['o0'+cx+same if not o else 'o1'+cx+same]
        if x in o: f+=['dup','dup'+cx]
        for a in o[:3]: f.append('ow'+cx+cls(a))
        if cur<0: f.append('wasnull'+qx+cx)
        out.append((j,f))
    return out
def inverse(lk):
    r=collections.defaultdict(list)
    for i,j in enumerate(lk):
        if j>=0: r[j].append(i)
    return r
def train(vs,keys,T,rounds=4):
    w=collections.defaultdict(float); u=collections.defaultdict(float); n=1; random.seed(1); order=list(range(len(vs)))
    for ep in range(rounds):
        random.shuffle(order); bad=tot=0
        for vi in order:
            V,K=vs[vi],keys[vi]; D,L=W(V['d']),W(V['l']); gold=[h(y,1) for y in W(K['d'])]; q=set((V.get('uq') or {}).get('d',()))
            lk=[h(y,1) if random.random()<.25 else z for y,z in zip(D,gold)]; inv=inverse(lk)      # neighbours: some with the old links, most with the right ones
            for i in range(len(D)):
                if D[i][0].lower() in('the','a','an') and gold[i]<0: continue
                cand=fd(V,D,L,lk,i,T,q,inv); sc=[(sum(w[f] for f in fs),j) for j,fs in cand]
                gi=next((a for a,(j,_) in enumerate(cand) if j==gold[i]),0); best=max(range(len(cand)),key=lambda a:sc[a][0]+(1.5 if a!=gi else 0)); tot+=1
                if best!=gi:
                    bad+=1
                    for f in cand[gi][1]: w[f]+=1; u[f]+=n
                    for f in cand[best][1]: w[f]-=1; u[f]-=n
                n+=1
        print('round',ep,bad,tot,flush=True)
    return {f:x-u[f]/n for f,x in w.items() if x-u[f]/n}
def apply(V,w,T,rounds=3):
    D,L=W(V['d']),W(V['l']); lk=[h(y,1) for y in D]; q=set((V.get('uq') or {}).get('d',())); mar=[9]*len(D); g=w.get
    for r in range(rounds):
        old=lk[:]
        for i in (range(len(D)-1,-1,-1) if r%2==0 else range(len(D))):
            if D[i][0].lower() in('the','a','an'): continue
            sc=sorted(((sum(g(f,0) for f in fs),j) for j,fs in fd(V,D,L,lk,i,T,q,inverse(lk))),reverse=True); lk[i]=sc[0][1]; mar[i]=sc[0][0]-sc[1][0] if len(sc)>1 else 9
        if lk==old: break
    return lk,mar
def setup(key):
    n=collections.Counter(w[0].lower() for V in verses(key) for w in W(V['d'])); COMMON.update(x for x,k in n.items() if k>=25 and x not in('the','a','an'))
XO=load(P+'data/lexicon_ot.js')[3]; FO,EO=XO['latinForms'],XO['latinEntries']
ALL=sorted(f[-6:-3] for f in glob.glob(P+'data/book_*.js'))
NT=set('MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split())
def ot(b):      # word forms of the Old Testament file: numbered from 1000000
    for V in verses(b):
        V.setdefault('d',[]); V.setdefault('l',[])
        for x in W(V['l']): x[1]+=10**6
        V['g']=[]
        for x in W(V['l']): x[2]=-1
    return b
def book(c): b=load(P+f'data/book_{c}.js')[3]; return b if c in NT else ot(b)
def linfo(w,cache={}):
    k=(w[1],w[3] or 0)
    if k not in cache:
        f,e=(FO,EO) if w[1]>=10**6 else (F,E); s=f[w[1]%10**6][1]; pos='x'; lem=w[0].lower(); par=''
        if s:
            c=s[min(k[1],len(s)-1)]; en=e[c[0]]; pos=en[1].split()[0] if en[1] else 'x'; lem=str(en[0]).lower(); par=''
        cache[k]=(pos,lem,par)
    return cache[k]
def flat(b,upto=99): return [V for c in b['chapters'][:upto] for V in c]
def reps(V,lk):      # Douay words of Latin words that show one English word more than once (a run like "as long as" is fine)
    D=W(V['d']); out=set()
    for j,ii in inverse(lk).items():
        ws=[D[i][0].lower() for i in ii]
        if len(set(ws))<len(ws) and ii[-1]-ii[0]+1!=len(ii): out|=set(ii)
    return out
BEFORE={'MRK':'d9d93a0~1','MAT':'3694506~1','LUK':'3694506','RUT':'98c14b2~1','GEN':'98c14b2'}      # the last commit before each book was read
def before(c): t=subprocess.run(['git','show',f'{BEFORE[c]}:data/book_{c}.js'],cwd=P,capture_output=True,text=True,check=True).stdout; b=json.loads(t[t.index('(')+1:t.rindex(')')]); return b if c in NT else ot(b)
def learn(test):
    O={c:flat(before(c),11 if c in('LUK','GEN') else 99) for c in BEFORE}; K={c:flat(book(c),11 if c in('LUK','GEN') else 99) for c in BEFORE}
    for c in BEFORE:      # a verse whose words were corrected since is no example
        ok=[(a,b) for a,b in zip(O[c],K[c]) if len(W(a['d']))==len(W(b['d'])) and len(W(a['l']))==len(W(b['l']))]; O[c],K[c]=[a for a,_ in ok],[b for _,b in ok]
    tr=['MAT','LUK'] if test else list(READ); key={'chapters':[[V for c in tr for V in K[c]]]}; setup(key); skip=set(READ)|({'GEN'} if test else set())
    T=tables(itertools.chain(((book(b),1) for b in ALL if b not in skip),[(key,4)])); w=train([V for c in tr for V in O[c]],[V for c in tr for V in K[c]],T)
    pickle.dump((w,T,COMMON),open(S+('repeats-test.pkl' if test else 'repeats.pkl'),'wb'))
    for c in(('MRK','RUT','GEN') if test else ()):
        n=collections.Counter()
        for V,k in zip(O[c],K[c]):
            D=W(V['d']); old=[h(y,1) for y in D]; gold=[h(y,1) for y in W(k['d'])]; new,m=apply(V,w,T); R=reps(V,old)
            for i,x in enumerate(D):
                if x[0].lower() in('the','a','an'): continue
                n['words']+=1; n['right before']+=old[i]==gold[i]; n['right after']+=new[i]==gold[i]
                if i in R: n['repeated']+=1; n['repeated, right before']+=old[i]==gold[i]; n['repeated, right after']+=new[i]==gold[i]
        print(c,dict(n))
def put(part,of):
    w,T,C=pickle.load(open(S+'repeats.pkl','rb')); COMMON.update(C); n=collections.Counter()
    codes=sorted((b for b in ALL if b not in READ+('JHN','ACT','ROM','1CO','2CO')+EPISTLES),key=lambda c:-os.path.getsize(P+f'data/book_{c}.js'))[part::of]
    for c in codes:
        f=P+f'data/book_{c}.js'; t,a,z,b=load(f); m=load(f)[3]; m=m if c in NT else ot(m); hand=doubt.hand(c)
        for ci,(cc,mc) in enumerate(zip(b['chapters'],m['chapters'])):
            for V,M in zip(cc,mc):
                if (ci+1,V['v']) in hand or not V.get('l') or not V.get('d'): continue
                D=W(V['d']); L=W(V['l']); old=[h(y,1) for y in D]; new,mar=apply(M,w,T); R=reps(M,old); q=set((V.get('uq') or {}).get('d',())); did=0
                for i,(o,x) in enumerate(zip(old,new)):
                    if o==x or D[i][0].lower() in('the','a','an') or not(i in R or mar[i]>=12): continue
                    D[i][1]=x; q.discard(i); did+=1; n['repeated' if i in R else 'other']+=1
                    if mar[i]<8 and x>=0: q.add(i)
                if not did: continue
                for y in L: y[4]=[]
                for i,y in enumerate(D):
                    if h(y,1)>=0: L[y[1]][4].append(i)
                uq={**(V.get('uq') or {}),'d':sorted(q)}; uq={k:v for k,v in uq.items() if v}; V.pop('uq',None)
                if uq: V['uq']=uq
        open(f,'w',encoding='utf8').write(t[:a]+json.dumps(b,ensure_ascii=False,separators=(',',':'))+t[z:])
    print(part,'links changed',dict(n))
SMALL=set("""the a an of to in for by with from at on into unto upon he she it they i you thou we him his her their them thy your my our us me who which what that this these those is was are were be been
 shall will may might should would could can do did doth hath have had not no and or but so as if when also things thing any all one up down out away forth there ye own then than let said saith come came went go against before
 after every other thee over about same more made make because therefore nor neither how men man such behold until till through under where am""".split())
def twins():
    n=0
    for c in ALL:
        if c in READ+('JHN','ACT','ROM','1CO','2CO')+EPISTLES: continue      # John, Acts and all the Epistles were read later, after the model was trained
        f=P+f'data/book_{c}.js'; t,a,z,b=load(f); hand=doubt.hand(c); did=0
        for ci,cc in enumerate(b['chapters']):
            for V in cc:
                if (ci+1,V['v']) in hand or not V.get('l') or not V.get('d'): continue
                D,L=W(V['d']),W(V['l']); en=collections.defaultdict(list); la=collections.defaultdict(list); used={h(d,1) for d in D}; now=0
                for i,d in enumerate(D):
                    if d[0].lower() not in SMALL: en[d[0].lower()].append(i)
                for j,l in enumerate(L): la[l[0].lower()].append(j)
                for ii in en.values():
                    old=[h(D[i],1) for i in ii]; k=[j for j in old if j>=0]
                    if len(ii)<2 or not k: continue
                    J=la[L[k[0]][0].lower()]
                    if len(J)!=len(ii) or old==J or any(j not in J for j in k) or len(k)*2<len(J) or all(j in used for j in J): continue
                    for i,j in zip(ii,J): now+=h(D[i],1)!=j; D[i][1]=j
                if now:
                    did+=now
                    for y in L: y[4]=[]
                    for i,y in enumerate(D):
                        if h(y,1)>=0: L[y[1]][4].append(i)
        if did: n+=did; open(f,'w',encoding='utf8').write(t[:a]+json.dumps(b,ensure_ascii=False,separators=(',',':'))+t[z:])
    print('twins joined in order:',n)
if __name__=='__main__':
    if sys.argv[1:2]==['learn']: learn('test' in sys.argv)
    elif sys.argv[1:2]==['put'] and len(sys.argv)==4: put(int(sys.argv[2]),int(sys.argv[3]))
    elif sys.argv[1:]==['twins']: twins()
    else: raise SystemExit(__doc__)
