"""doubt.py [write | show CODE | apply CODE]
The last step of the link tools (run it again after any other tool has changed a link). For every verse it
1. puts in the links corrected by hand (build/links/hand/CODE.txt);
2. V.lg: Vulgate words tied directly to a Septuagint word, where the way through the Hebrew shows none: [latin, greek, latin, greek, ...];
3. V.uq: links that little supports, which the word card calls uncertain: {d: Douay words, l: Vulgate words, g: Septuagint words, x: Vulgate words of lg}.
Needs c0-c3.json of combine.py in LINKS_WORK. Without "write" it only counts. "show" prints a book for reading, doubtful links marked ?.
"apply" needs nothing but the hand file: it puts the hand corrections of one book into data/ and leaves its other verses alone"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import collections, multiprocessing; from glosses import *
S = os.path.join(os.environ.get('LINKS_WORK', '.'), ''); HAND = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hand', '')
LOW, DIRECT, SURE = .3, .6, .75      # tried on the 100 verses of testset/: links under .3 are about one in seven, and hold four in five of the wrong ones
def hand(code):      # "1:4 D5>7 L3>- G4>2 X6>9 D8?": verse read by hand; new links by word number; ? = still doubtful. A verse alone: read, nothing wrong
    out = {}
    try: rows = open(f'{HAND}{code}.txt', encoding='utf8').read().split('\n')
    except FileNotFoundError: return out
    for r in rows:
        r = r.split('#')[0].split()
        if r: c, v = r[0].split(':'); out[int(c), int(v)] = r[1:]
    return out
def fix(V, todo):
    D, L, H, G = words(V['d']), words(V['l']), V.get('hb') or [], V.get('g') or []; hub = H or G; keep = {'d': [], 'l': [], 'g': [], 'x': []}; direct = {}
    for t in todo:
        m = re.fullmatch(r'([DLGX])(\d+)(?:>(-|\d+))?(\?)?', t); k, i = m[1], int(m[2]); j = None if m[3] is None else -1 if m[3] == '-' else int(m[3])
        tgt, src = {'D': (D, L), 'L': (L, hub), 'G': (G, H), 'X': (L, G)}[k]
        if i >= len(tgt) or j is not None and j >= len(src): raise SystemExit(f"{V['v']} {t}: no such word")
        if j is not None:
            if k == 'D': D[i][1] = j
            elif k == 'L': L[i][2] = j
            elif k == 'G':
                if j >= 0 and V['gh'][i] < 0: del G[i][3:]      # its gloss now comes from the Hebrew word
                V['gh'][i] = j
            else: direct[i] = j
        if m[4]: keep[k.lower()].append(i)
    for w in L: w[4] = []
    for i, w in enumerate(D):
        if w[1] >= 0: L[w[1]][4].append(i)
    if V.get('ga') is not None and hub:
        V['ga'] = [[] for _ in hub]
        for i, w in enumerate(L):
            if w[2] is not None and w[2] >= 0: V['ga'][w[2]].append(i)
    return keep, direct
def judge(V, o, read=None):      # -> lg, uq
    D, L, H, G = words(V['d']), words(V.get('l') or []), V.get('hb') or [], V.get('g') or []; gh = V.get('gh') or []
    sc = lambda k, i, j: dict(map(tuple, (o.get(k) or {i: []})[i])).get(j, 0) if o.get(k) is None or i < len(o[k]) else 0
    lg = {}; uq = {'d': [], 'l': [], 'g': [], 'x': []}; keep, direct = read or (None, {})
    if H and G:
        reach = set(gh)
        for i, w in enumerate(L):
            if w[2] is not None and w[2] >= 0 and w[2] in reach: continue
            if read: 
                if i in direct and direct[i] >= 0: lg[i] = direct[i]; continue
                if i in direct: continue
            r = (o.get('2') or [])[i:i+1]; r = r and r[0]
            if r and r[0][1] >= DIRECT and not isart(G[r[0][0]]):
                lg[i] = r[0][0]
                if r[0][1] < SURE: uq['x'].append(i)
    if read: uq.update({k: sorted(x) for k, x in keep.items() if k != 'x'}); uq['x'] = sorted(set(uq['x']) | set(keep['x']))
    else:
        for i, w in enumerate(D):
            if w[1] < 0 or sc('0', i, w[1]) >= LOW: continue
            if w[0].lower() == 'of' and any(D[q][1] == w[1] for q in range(i + 1, min(i + 4, len(D)))): continue      # “of the deep”: goes with its noun by rule
            uq['d'].append(i)
        for i, w in enumerate(L):
            if w[2] is not None and w[2] >= 0 and sc('1' if H else '2', i, w[2]) < LOW: uq['l'].append(i)
        for i, h in enumerate(gh):
            if h < 0 or sc('5', i, h) >= LOW or isart(G[i]) and any(gh[q] == h for q in range(i + 1, min(i + 4, len(G)))): continue
            uq['g'].append(i)
    return [x for i in sorted(lg) for x in (i, lg[i])], {k: x for k, x in uq.items() if x}
def apply(code):
    f = f'{R}book_{code}.js'; raw = open(f, encoding='utf8').read(); a0, z0 = raw.index('(') + 1, raw.rindex(')'); b = json.loads(raw[a0:z0]); before = bare_text(json.loads(raw[a0:z0])); hd = hand(code); n = 0
    for ci, cc in enumerate(b['chapters']):
        for V in cc:
            todo = hd.pop((ci + 1, V['v']), None)
            if todo is None: continue
            keep, direct = fix(V, todo); V.pop('uq', None)
            if V.get('hb'):      # Old Testament: a direct Greek link stays only where the Hebrew leads to none
                old = V.pop('lg', []); L = words(V['l']); reach = set(V.get('gh') or []); lg = {**dict(zip(old[::2], old[1::2])), **direct}
                lg = [x for i in sorted(lg) if lg[i] >= 0 and not (L[i][2] is not None and L[i][2] >= 0 and L[i][2] in reach) for x in (i, lg[i])]
                if lg: V['lg'] = lg
            uq = {k: sorted(set(x)) for k, x in keep.items() if x}; n += 1
            if uq: V['uq'] = uq
    if hd: raise SystemExit(f'{code}: no such verses {sorted(hd)}')
    text = raw[:a0] + json.dumps(b, ensure_ascii=False, separators=(',', ':')) + raw[z0:]
    if bare_text(b) != before: raise SystemExit(f'{f}: something other than links changed')      # bare_text empties b: only after text is made
    if text != raw: open(f, 'w', encoding='utf8').write(text)
    print(f"{n} verses read by hand; {f} {'changed' if text != raw else 'already up to date'}")
def part(a):
    p, write, show = a; new = collections.defaultdict(dict); C = collections.Counter(); out = []
    for c, ci, vi, o in json.load(open(f'{S}c{p}.json')): new[c][ci, vi] = o
    for code in sorted(new):
        if show and code != show: continue
        f = f'{R}book_{code}.js'; raw = open(f, encoding='utf8').read(); a0, z0 = raw.index('(') + 1, raw.rindex(')'); b = json.loads(raw[a0:z0]); before = bare_text(json.loads(raw[a0:z0])); hd = hand(code)
        for ci, cc in enumerate(b['chapters']):
            for vi, V in enumerate(cc):
                V.pop('lg', None); V.pop('uq', None); o = new[code].get((ci, vi))
                if not o or not V.get('l'): continue
                rd = hd.get((ci + 1, V['v'])); read = fix(V, rd) if rd is not None else None; lg, uq = judge(V, o, read)
                if lg: V['lg'] = lg
                if uq: V['uq'] = uq
                C['verses read by hand'] += rd is not None; C['direct Latin-Greek links'] += len(lg) // 2
                D, L, H, G = words(V['d']), words(V['l']), V.get('hb') or [], V.get('g') or []
                C['Douay links'] += sum(w[1] >= 0 for w in D); C['Vulgate links'] += sum(w[2] is not None and w[2] >= 0 for w in L); C['Septuagint links'] += sum(h >= 0 for h in V.get('gh') or [])
                for k in uq: C['uncertain ' + k] += len(uq[k])
                if show:
                    n = lambda s: re.sub('[\u0591-\u05bd\u05bf-\u05c7]', '', s); q = lambda k, i: '?' if i in uq.get(k, ()) else ''; x = lambda j: '-' if j is None or j < 0 else j; hub = H or G
                    out.append(f"## {ci+1}:{V['v']}\nD " + ' '.join(w[0] if w[1] < 0 and w[0].lower() in ('the', 'a', 'an') else f"{i}{w[0]}>{x(w[1])}{q('d', i)}" for i, w in enumerate(D))
                        + '\nL ' + ' '.join(f"{i}{w[0]}>{x(w[2])}{q('l', i)}" + (f"=G{lg[lg[::2].index(i)*2+1]}{q('x', i)}" if i in lg[::2] else '') for i, w in enumerate(L))
                        + ('\nH ' + ' '.join(f'{i}{n(h[0])}({h[4]})' for i, h in enumerate(H)) if H else '') + '\nG ' + ' '.join(f"{i}{g[0]}" + (f">{x(V['gh'][i])}{q('g', i)}" if V.get('gh') else '') for i, g in enumerate(G)))
        if write:
            text = raw[:a0] + json.dumps(b, ensure_ascii=False, separators=(',', ':')) + raw[z0:]
            if bare_text(json.loads(text[a0:text.rindex(')')])) != before: raise SystemExit(f'{f}: something other than links changed')
            if text != raw: open(f, 'w', encoding='utf8').write(text); C['books changed'] += 1
    return C, out
if __name__ == '__main__':
    A = sys.argv[1:]; show = A[1] if A[:1] == ['show'] else ''
    if A[:1] == ['apply']: apply(A[1]); raise SystemExit
    with multiprocessing.Pool(4) as P: T = P.map(part, [(p, A == ['write'], show) for p in range(4)])
    if show: print('\n'.join(x for _, o in T for x in o))
    else:
        for k, n in sorted(sum((c for c, _ in T), collections.Counter()).items()): print(n, k)
