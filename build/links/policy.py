"""Which of the aligner's proposals are accepted. decide(k, tgt, src, old links, rows) -> new links, [(i, old, new, score, kind)]
k: 0 D-L, 1 L-H, 2 L-G, 5 G-H"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
ADD = {0: .47, 1: .5, 2: .6, 5: .58}; MOVE = {0: .5, 1: .55, 2: .62, 5: .65}; MARGIN = .3
isart = lambda g: str(g[1]) == '3588' and str(g[2]).startswith('Art')
bare = lambda g: isart(g) and (len(g) < 5 or g[4] in ('', '-', 'the', '. . .', '[the]'))
def content(k, w, V):
    if k == 5: return str(w[2]).split('-')[0] in ('N', 'V', 'Adj') or not w[2]
    e = lat_entry(V, w); return not e or not re.match('conj|prep|adv|pron|interj', e[1]) and not e[0].startswith('sum,')
def forms(V, w):
    f = lexv(V)['latinForms'][w[1]]; return ' '.join(p for c in (f[1] if f else []) for p in c[1:] if isinstance(p, str))
SKIP = set('the a an his her my thy your our their its this that these those all every'.split())
def decide(k, tgt, src, cur, rows, V=None):
    new = list(cur); ch = []; top = {}
    if k == 2:      # a Greek article is no partner for a Latin word, save a pronoun (“qui”, “ille”)
        pron = lambda w: (lambda e: bool(e) and 'pron' in e[1])(lat_entry(V, w))
        rows = [[r for r in row if not (bare(src[r[0]]) or isart(src[r[0]]) and not pron(tgt[i]))] for i, row in enumerate(rows)]
    for i, row in enumerate(rows):
        if row and row[0][1] > top.get(row[0][0], (0, 0))[0]: top[row[0][0]] = (row[0][1], i)
    for i, row in enumerate(rows):
        old = cur[i]
        if k == 5 and isart(tgt[i]): continue
        if k == 0 and tgt[i][0].lower() in ('the', 'a', 'an'):
            if old >= 0: new[i] = -1; ch.append((i, old, -1, 0, 'removed'))
            continue
        j, x = row[0] if row else (-1, 0); so = dict(map(tuple, row)).get(old, .05 if row else 0) if old >= 0 else 0
        if j == old: continue
        if old < 0:
            if x >= ADD[k]: new[i] = j; ch.append((i, old, j, x, 'added'))
        elif j >= 0 and x >= MOVE[k] and x - so >= MARGIN:
            # not onto a word another one already holds, leaving its own word with none
            if k and x < .85 and content(k, tgt[i], V) and any(q != i and cur[q] == j and content(k, tgt[q], V) for q in range(len(tgt))) \
               and not any(q != i and cur[q] == old and content(k, tgt[q], V) for q in range(len(tgt))): continue
            new[i] = j; ch.append((i, old, j, x, 'moved'))
        elif so <= .05 and top.get(old, (0, i))[1] != i and top[old][0] >= .8 and x < .2:     # the other word is surely someone else's
            if k == 0 and (tgt[i][0].lower() in STOP or not (src[old][0][:1].isupper() and old and tgt[i][0][:1].islower())): continue
            new[i] = -1; ch.append((i, old, -1, so, 'removed'))
    if k == 5:      # a Greek article goes with its own noun: the next word in the same case and number, within three words
        for i, g in enumerate(tgt):
            if not isart(g): continue
            a = g[2].split('-')[-1]; j = None
            for q in range(i + 1, min(i + 4, len(tgt))):
                if isart(tgt[q]): break
                p = str(tgt[q][2]).split('-'); t = p[-1]
                if len(p) > 1 and len(t) == 3 and (t == a or q == i + 1 and t[0] == a[0] and t[2:] == a[2:] and p[0] == 'N'): j = q; break
                if len(p) > 1 and len(t) == 3 and q == i + 1 and t[1:] and t[0] == a[0] and p[0] == 'N': j = q; break
            if j is None and i + 1 < len(tgt) and not isart(tgt[i+1]) and not tgt[i+1][2]: j = i + 1      # a word without parsing (a name)
            if j is not None and new[j] >= 0 and new[i] != new[j]: ch.append((i, new[i], new[j], 1, 'article')); new[i] = new[j]
    if k == 0:      # “of the deep”: “of” goes with the genitive it stands for (abyssi), unless it has a preposition of its own
        for i, w in enumerate(tgt):
            if w[0].lower() != 'of': continue
            if new[i] >= 0:
                e = lat_entry(V, src[new[i]])
                if e and e[1].startswith('preposition'): continue
            q = i + 1
            while q < len(tgt) and q < i + 4 and tgt[q][0].lower() in SKIP: q += 1
            if q >= len(tgt) or new[q] < 0 or new[q] == new[i]: continue
            fm = forms(V, src[new[q]])
            if 'genitive' in fm or not fm and src[new[q]][0][:1].isupper(): ch.append((i, new[i], new[q], 1, 'genitive')); new[i] = new[q]
    return new, ch
