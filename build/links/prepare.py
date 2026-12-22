"""prep.py <part 0-3> <out.bin>: the texts of a quarter of the books as numbers for align.c, with dictionary evidence.
Per verse: nD nL nH nG, then per word: key, number of parts, parts; then the evidence: count, (pair, i, j, strength)...
Pairs (target, source): 0 D-L, 1 L-H, 2 L-G, 3 D-H, 4 D-G, 5 G-H."""
import os, sys, zlib, array; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from functools import lru_cache
part, out = int(sys.argv[1]), sys.argv[2]
H32 = lru_cache(None)(lambda s: zlib.crc32(s.encode()) or 1)
GR = dict(zip('αβγδεζηθικλμνξοπρσςτυφχψω', ['a','b','g','d','e','z','e','t','i','c','l','m','n','x','o','p','r','s','s','t','u','f','c','ps','o']))
@lru_cache(None)
def name_key(s):
    x = ''.join(ch for ch in unicodedata.normalize('NFD', s) if not unicodedata.combining(ch)).lower()
    x = ''.join(GR.get(c, c) for c in x)
    for a, b in (('ph','f'),('th','t'),('ch','c'),('kh','c'),('k','c'),('q','c'),('sh','s'),('tz','s'),('ts','s'),('j','i'),('y','i'),('w','u'),('v','u'),('æ','e'),('œ','e'),('h','')): x = x.replace(a, b)
    x = re.sub(r'[^a-z]', '', x); return re.sub(r'(.)\1', r'\1', x)
@lru_cache(None)
def pairs2(s): return frozenset(s[i:i+2] for i in range(min(len(s), 7) - 1))
@lru_cache(None)
def name_sim(a, b):
    if len(a) < 3 or len(b) < 3: return 0
    A, B = pairs2(a), pairs2(b); return 2 * len(A & B) / (len(A) + len(B))
st = lru_cache(None)(lambda s: frozenset(stems(s)))

def lat_parts(V, w):
    f = lexv(V)['latinForms'][w[1]]; c = f[1][w[3] if len(w) > 3 and w[3] else 0] if f and len(f[1]) else None
    if not c: return 'l:' + w[0].lower().replace('j', 'i').replace('v', 'u'), [], '', ''
    e = lexv(V)['latinEntries'][c[0]]; key = 'L:' + e[0] + '|' + e[1][:4]; tags = []
    ps = [p for p in c[1:] if isinstance(p, str)]
    if ps and 'person' in ps[0]:
        m = re.match(r'(\S+) (\S+) (\S+) (\d)\S* person (\w)', ps[0])
        if m: tags = ['LV:' + m[1] + m[2] + m[3], 'LP:' + m[4] + m[5]]
    else:
        cs = sorted({m[1][:3] + m[2][0] for p in ps for m in [re.match(r'.*?(nominative|genitive|dative|accusative|ablative) (\w)', p)] if m})
        if cs: tags = ['LC:' + ','.join(cs)]
        if ps and ps[0].startswith(('present', 'perfect', 'future')): tags.append('LX:' + ' '.join(ps[0].split()[:3]))
    return key, tags, e[2], e[1]
def grc_parts(g):
    key = 'G' + str(g[1]) if g[1] not in ('', None) else 'g:' + re.sub(r'[^\w]', '', g[0].lower()); tags = []
    p = (g[2] or '').split('-')
    if p[0] == 'V' and len(p) > 1:
        tags = ['GV:' + p[1]]
        if len(p) > 2: tags.append(('GP:' if p[2][:1].isdigit() else 'GC:') + p[2][:2])
    elif len(p) > 1 and p[0] != 'Art': tags = ['GC:' + p[1][:1] + p[1][-1:]]
    return key, tags
def heb_parts(h):
    ps = [x.strip() for x in str(h[2] or '').split('|') if x.strip()]; suf = [bool(re.match(r'^[123][mfc][sp]$', p)) for p in ps]
    main = max([i for i, s in enumerate(suf) if not s], default=-1)
    key = 'H' + str(h[1]) if h[1] not in ('', None) else 'h:' + h[0]; tags = []
    for k, p in enumerate(ps):
        if k < main: tags += ['HP:' + x.strip() for x in p.split(',')]
        elif k > main: tags.append('HS:' + p)
        else:
            q = p.split('-')
            if q[0] == 'V': tags += ['HV:' + '-'.join(q[2:3]), 'HN:' + q[-1]]
            elif len(q) > 1 and q[-1].endswith('c') and q[0] == 'N': tags.append('HC')
            elif q[0] == 'N' and 'proper' in p: tags.append('HPN')
    return key, tags
files = sorted(glob.glob(R + 'book_*.js'), key=lambda f: -os.path.getsize(f))
mine = files[part::4]
buf = array.array('I'); order = []
GL = lru_cache(None)(lambda ot, k: (lambda e: ((e[2] or '') + ' ' + (e[3] or '')) if e else '')((LOT if ot else LEX)['greek'].get(k)))
HL = lru_cache(None)(lambda k: (lambda e: (e[2] or '') + ' ' + (e[3] or '') if e else '')(LOT['hebrew'].get(k)))
for f in mine:
    b = load(f)
    for ci, ch in enumerate(b['chapters']):
        for vi, V in enumerate(ch):
            D, L = words(V['d']), words(V['l']) if V.get('l') else []; ot = V['n'] >= LOT['n0']; H = V.get('hb') or []; G = V.get('g') or []
            nt = not ot
            if not D: continue
            order.append((b['code'], ci, vi))
            buf.extend((len(D), len(L), len(H), len(G)))
            meanL = []; keyL = []
            for w in D: k = H32('E:' + (stem(w[0].lower()) if w[0].lower() not in STOP else w[0].lower())); buf.extend((k, 1, k))
            for w in L:
                k, t, m, pos = lat_parts(V, w); ks = [k] + t; buf.extend((H32(k), len(ks), *map(H32, ks))); meanL.append(st(m)); keyL.append(pos)
            for h in H: k, t = heb_parts(h); ks = [k] + t; buf.extend((H32(k), len(ks), *map(H32, ks)))
            for g in G: k, t = grc_parts(g); ks = [k] + t; buf.extend((H32(k), len(ks), *map(H32, ks)))
            # evidence: English stems of each word; 2 = a translator's own rendering of that very word, 1 = a dictionary meaning
            glH = [set(st(h[4] if len(h) > 4 else '')) for h in H]; glG = [set(st(g[4])) if nt else set() for g in G]
            for s in V.get('e') or []:
                q = s.get('g')
                if q is not None and q >= 0:
                    if H and q < len(H): glH[q] |= st(s['t'])
                    elif nt and q < len(G): glG[q] |= st(s['t'])
            dH = [st(HL(str(h[1]))) for h in H]; dG = [st(GL(ot, str(g[1]))) or st(GL(False, str(g[1]))) for g in G]
            sD = [st(w[0]) for w in D]; ev = {}
            def add(p, A, B, s):
                ix = {}
                for j, x in enumerate(B):
                    for q in x: ix.setdefault(q, []).append(j)
                for i, x in enumerate(A):
                    for q in x:
                        for j in ix.get(q, ()): ev[p, i, j] = max(s, ev.get((p, i, j), 0))
            add(0, sD, meanL, 1); add(1, meanL, dH, 1); add(1, meanL, glH, 1); add(3, sD, dH, 1); add(3, sD, glH, 2)
            add(2, meanL, dG, 1); add(2, meanL, glG, 1); add(4, sD, dG, 1); add(4, sD, glG, 2); add(5, dG, glH, 1); add(5, dG, dH, 1)
            nD = [name_key(w[0]) if w[0][0].isupper() and w[0].lower() not in STOP else '' for w in D]
            nL = [name_key(w[0]) if w[0][0].isupper() and not re.match('conj|prep|adv|pron|interj', keyL[j]) else '' for j, w in enumerate(L)]
            nH = [name_key(h[3]) if len(h) > 3 and 'proper' in (h[2] or '') else '' for h in H]
            nG = [name_key(g[0]) if g[0][:1].isupper() and (g[2] or 'N').startswith('N') else '' for g in G]
            for p, A, B in ((0, nD, nL), (1, nL, nH), (2, nL, nG), (3, nD, nH), (4, nD, nG), (5, nG, nH)):
                for i, a in enumerate(A):
                    if a:
                        for j, c in enumerate(B):
                            if c and name_sim(a, c) >= .5: ev[p, i, j] = 3
            buf.append(len(ev))
            for (p, i, j), s in ev.items(): buf.extend((p, i, j, s))
open(out, 'wb').write(buf.tobytes()); json.dump(order, open(out + '.json', 'w'))
print(part, len(order), 'verses', len(buf) * 4 >> 20, 'MB')
