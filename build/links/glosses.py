"""Shared by apply.py and tighten.py: the text that must never change, and Douay-Rheims glosses for Septuagint words."""
from policy import *
def bare_text(b):      # a book without its links and Septuagint glosses: this must never change
    for ch in b['chapters']:
        for V in ch:
            for w in words(V['d']): w[1] = 0
            for w in words(V.get('l') or []): w[2] = 0; w[4] = 0
            for k in ('ga', 'gh', 'lg', 'uq'): V.pop(k, None)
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
