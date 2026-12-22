"""tighten.py <folder with the books as they were before apply.py> <folder with the books now> [write]
Takes back Latin-Hebrew links that only the aligner proposed (there was none before) and that nothing else supports.
Needs c0-c3.json of combine.py in LINKS_WORK. Prints the counts; "write" changes the books in the second folder."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import collections, multiprocessing; from glosses import *
S = os.path.join(os.environ.get('LINKS_WORK', '.'), '')
LETTERS = set('aleph beth ghimel gimel daleth he vau zain heth teth jod caph lamed mem nun samech ain phe sade coph res sin tau thau'.split())
CONNECT = set('et ac atque at autem vero porro itaque igitur ergo sed cumque rursumque statimque dixitque quoque etiam nam enim deinde interea verumtamen necnon neque nec tandem postquam cum ut'.split())
ASK = set('num numquid utrum an ne nonne ergone'.split())
def trust(r):
    l = r['l'].lower(); h = re.sub('[^א-ת]', '', r['h']); x, n, pl = r['x'], r['n'], r['pl']
    if l in LETTERS and r['pos'] in ('noun', '?', 'proper') and r['ref'][:3] in ('LAM', 'PSA'): return False      # the letters of the acrostic poems are not in the Hebrew text
    if h in ('את', 'ואת') and r['c']: return False                           # the object marker has no Latin word of substance
    if r['ev']: return True                                                  # the English of both sides agrees
    if not r['c']:
        if l in ('et', 'ac', 'atque') and h[:1] != 'ו': return n >= 3 and x >= .9
        if l in CONNECT and h[:1] == 'ו' or l in ASK and h[:1] == 'ה': return True      # written as a prefix of the Hebrew word
        return x >= .58 if n >= 3 and pl >= .01 else x >= .85
    if re.match('(me|tu|su|nost|vest)', l) and r['pos'] == 'adjective': return bool(r['hk'])      # “his” is an ending of the Hebrew noun: only with that noun
    if n >= 3 and pl >= .02: return x >= .58
    return x >= (.74 if r['hk'] else .66)

def features(a):      # one quarter of the books: every added link, and how often each Latin and Hebrew word were linked before
    old, now, p = a; new = collections.defaultdict(dict); pair = collections.Counter(); lc = collections.Counter(); out = []
    for c, ci, vi, o in json.load(open(f'{S}c{p}.json')): new[c][ci, vi] = o.get('1')
    for code in sorted(new):
        b, o = load(f'{now}/book_{code}.js'), load(f'{old}/book_{code}.js')
        for ci, cc in enumerate(b['chapters']):
            for vi, V in enumerate(cc):
                H = V.get('hb') or []
                if not H: continue
                L, D, OL = words(V['l']), words(V['d']), words(o['chapters'][ci][vi]['l']); rows = new[code].get((ci, vi)) or [[]] * len(L)
                for i, w in enumerate(L):
                    was = OL[i][2] if OL[i][2] is not None else -1; j = w[2] if w[2] is not None else -1; e = lat_entry(V, w); k = e[0] if e else w[0].lower(); lc[k] += 1
                    if j < 0: continue
                    if was >= 0: pair[k, str(H[j][1])] += 1; continue
                    others = [q for q in range(len(L)) if q != i and L[q][2] == j]; seg = ' '.join(s['t'] for s in V.get('e') or [] if s.get('g') == j)
                    E = {stem(D[q][0].lower()) for q in w[4] if D[q][0].lower() not in STOP}
                    out.append(dict(at=(code, ci, vi, i), ref=f"{code} {ci+1}:{V['v']}", l=w[0], h=H[j][0], hg=H[j][4], pos=e[1].split()[0] if e else '?', c=bool(content(1, w, V)), x=round(dict(map(tuple, rows[i])).get(j, 0), 2), k=k, s=str(H[j][1]),
                        en=' '.join(D[q][0] for q in w[4]), ev=len(E & (stems(H[j][4]) | stems(seg))), co=[L[q][0] for q in others], hk=sum(content(1, L[q], V) for q in others),
                        ctx=' '.join(f'[{t[0]}]' if q == i else t[0] for q, t in list(enumerate(L))[max(0, i-3):i+4]), hc=' '.join(t[4] for t in H[max(0, j-2):j+3])))
    return pair, lc, out
def remove(a):
    f, at = a; raw = open(f, encoding='utf8').read(); a0, z0 = raw.index('(') + 1, raw.rindex(')'); b = json.loads(raw[a0:z0]); before = bare_text(json.loads(raw[a0:z0])); n = 0
    for (ci, vi), ix in at.items():
        V = b['chapters'][ci][vi]; D, L, H, G = words(V['d']), words(V['l']), V['hb'], V.get('g') or []; hit = set()
        for i in ix: hit.add(L[i][2]); V['ga'][L[i][2]].remove(i); L[i][2] = -1; n += 1
        for i, g in enumerate(G):      # a gloss that came through this Hebrew word
            h = V['gh'][i] if V.get('gh') else -1
            if h not in hit or re.search('[A-Za-z]', H[h][4]): continue
            t = gloss(D, sorted({q for l in V['ga'][h] for q in L[l][4]})); del g[3:]
            if t and not (isart(g) and all(x in STOP for x in t.lower().split())): g += ['', t]
    text = raw[:a0] + json.dumps(b, ensure_ascii=False, separators=(',', ':')) + raw[z0:]
    if bare_text(json.loads(text[a0:text.rindex(')')])) != before: raise SystemExit(f'{f}: something other than links and glosses changed')
    open(f, 'w', encoding='utf8').write(text); return n
if __name__ == '__main__':
    old, now = sys.argv[1:3]
    with multiprocessing.Pool(4) as P:
        pair, lc, F = collections.Counter(), collections.Counter(), []
        for a, b, o in P.imap(features, [(old, now, p) for p in range(4)]): pair += a; lc += b; F += o
        for r in F: r['n'] = pair[r['k'], r['s']]; r['pl'] = round(r['n'] / max(1, lc[r['k']]), 3); r['keep'] = trust(r)
        json.dump(F, open(S + 'tighten.json', 'w'), ensure_ascii=False); print(len(F), 'links were added; kept', sum(r['keep'] for r in F), 'taken back', sum(not r['keep'] for r in F))
        if sys.argv[3:] == ['write']:
            at = collections.defaultdict(lambda: collections.defaultdict(list))
            for r in F:
                if not r['keep']: code, ci, vi, i = r['at']; at[f'{now}/book_{code}.js'][ci, vi].append(i)
            print('removed', sum(P.imap(remove, [(f, {k: v for k, v in d.items()}) for f, d in at.items()])))
