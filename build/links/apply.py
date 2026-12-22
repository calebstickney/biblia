"""apply.py <out dir>: write the books with the accepted links; only link fields change."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from policy import *
S = os.path.join(os.environ.get('LINKS_WORK', '.'), ''); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
new = {(c, a, b): o for p in range(4) for c, a, b, o in json.load(open(f'{S}c{p}.json'))}; n = 0; gl_n = 0; gl_ex = []
def bare_text(b):      # a book without its links and Septuagint glosses: this must never change
    for ch in b['chapters']:
        for V in ch:
            for w in words(V['d']): w[1] = 0
            for w in words(V.get('l') or []): w[2] = 0; w[4] = 0
            V.pop('ga', None); V.pop('gh', None)
            if V['n'] >= LOT['n0']:
                for g in V.get('g') or []: del g[3:]
    return b
def gloss(D, ix):
    low = lambda i: D[i][0].lower(); EDGE = ('and', 'of', 'to', 'that', 'in', 'for', 'or', 'but'); art = ('the', 'a', 'an')
    ix = [i for i in ix if low(i) not in art]
    if not ix: return ''
    if all(low(i) in STOP for i in ix):      # only small words: the commonest one, with a neighbour that belongs to it (“he had”)
        ws = [low(i) for i in ix]; best = max(ws, key=ws.count)
        t = best if ws.count(best) > 1 or len(ix) < 2 or ix[0] + 1 != ix[1] else low(ix[0]) + ' ' + low(ix[1])
        return re.sub(r'\bi\b', 'I', t)
    runs = []; seen = set()                  # unbroken runs of words that have a word of substance in them, each said once
    for i in ix:
        if runs and all(low(q) in art for q in range(runs[-1][-1] + 1, i)): runs[-1].append(i)
        else: runs.append([i])
    out = []
    for r in runs:
        if all(low(i) in STOP for i in r): continue
        while low(r[-1]) in EDGE: r.pop()
        while low(r[0]) == 'and': r.pop(0)
        key = tuple(sorted(stem(low(i)) for i in r if low(i) not in STOP))
        if key in seen: continue
        seen.add(key); out.append(' '.join(D[i][0] for i in r))
    return ' … '.join(out[:3])
for f in glob.glob(R + 'book_*.js'):
    raw = open(f, encoding='utf8').read(); a0, z0 = raw.index('(') + 1, raw.rindex(')'); b = json.loads(raw[a0:z0]); before = bare_text(json.loads(raw[a0:z0]))
    if json.dumps(b, ensure_ascii=False, separators=(',', ':')) != raw[a0:z0]: print('format differs', os.path.basename(f))
    for ci, cc in enumerate(b['chapters']):
        for vi, V in enumerate(cc):
            o = new.get((b['code'], ci, vi))
            if not o: continue
            D, L = words(V['d']), words(V['l']) if V.get('l') else []; H = V.get('hb') or []; G = V.get('g') or []; hub = H or G
            if '0' in o:
                nl, ch = decide(0, D, L, [w[1] for w in D], o['0'], V); n += len(ch)
                for w, x in zip(D, nl): w[1] = x
                for w in L: w[4] = []
                for q, w in enumerate(D):
                    if w[1] >= 0: L[w[1]][4].append(q)
            k = 1 if H else 2
            if str(k) in o:
                nl, ch = decide(k, L, hub, [w[2] if w[2] is not None else -1 for w in L], o[str(k)], V); n += len(ch)
                for w, x in zip(L, nl): w[2] = x
                V['ga'] = [[] for _ in hub]
                for q, w in enumerate(L):
                    if w[2] >= 0: V['ga'][w[2]].append(q)
            if V.get('gh') and '5' in o: V['gh'], ch = decide(5, G, H, V['gh'], o['5'], V); n += len(ch)
            if V['n'] >= LOT['n0']:      # glosses of Septuagint words that take none from a linked Hebrew word: the Douay-Rheims words
                by_g = {}      # Latin words of Septuagint words that have no Hebrew counterpart
                for l, row in enumerate(o.get('2', []) if H else []):
                    if row and row[0][1] >= .5 and not bare(G[row[0][0]]): by_g.setdefault(row[0][0], []).append(l)
                for i, g in enumerate(G):
                    h = V['gh'][i] if V.get('gh') else -1; was = g[4] if len(g) > 4 else ''; del g[3:]
                    if h >= 0 and re.search('[A-Za-z]', H[h][4]): t = ''
                    else:
                        ls = V['ga'][i] if hub is G and V.get('ga') else V['ga'][h] if h >= 0 and V.get('ga') else by_g.get(i, [])
                        t = gloss(D, sorted({q for l in ls for q in L[l][4]}))
                    if isart(g) and all(x in STOP for x in t.lower().split()): t = ''      # “was”, “he” say nothing about an article
                    if t: g += ['', t]
                    gl_n += t != was; (was and t and t != was and len(gl_ex) < 4000) and gl_ex.append(f"{b['code']} {ci+1}:{V['v']} {g[0]}: “{was}” => “{t}”")
    text = raw[:a0] + json.dumps(b, ensure_ascii=False, separators=(',', ':')) + raw[z0:]
    if bare_text(json.loads(text[text.index('(') + 1:text.rindex(')')])) != before: raise SystemExit(f'{f}: something other than links and glosses changed')
    open(os.path.join(out, os.path.basename(f)), 'w', encoding='utf8').write(text)
import random; random.seed(3); print(n, 'link changes', gl_n, 'glosses changed'); print('\n'.join(random.sample(gl_ex, 30)))
