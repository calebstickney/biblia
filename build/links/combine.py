"""combine.py <part>: join the twelve probability tables into scores per possible link -> c<part>.json
c = [[code, ch, v, {pair: [[(j, score) best first, up to 3] per target word]}], ...] for pairs 0 D-L, 1 L-H, 2 L-G, 5 G-H"""
import os, sys, array, json
S = os.path.join(os.environ.get('LINKS_WORK', '.'), '')
part = int(sys.argv[1]); WT = float(sys.argv[2]) if len(sys.argv) > 2 else .4
TG = [0, 1, 1, 0, 0, 3]; SR = [1, 2, 3, 2, 3, 2]; MAXN = 400
def sizes(p):
    a = array.array('I'); a.frombytes(open(f'{S}p{p}.bin', 'rb').read()); q = 0; o = []
    while q < len(a):
        n = a[q:q+4]; q += 4
        for _ in range(sum(n)): q += 2 + a[q+1]
        q += 1 + 4 * a[q]; o.append(tuple(n))
    return o
off = [0] * 6; ok = lambda n, p: 0 < n[TG[p]] <= MAXN and 0 < n[SR[p]] <= MAXN
for p in range(part):
    for n in sizes(p):
        for k in range(6):
            if ok(n, k): off[k] += n[TG[k]] * n[SR[k]]
P = [[open(f'{S}pf{k}{d}.post', 'rb') for d in (0, 1)] for k in range(6)]
for k in range(6):
    for d in (0, 1): P[k][d].seek(off[k])
order = json.load(open(f'{S}p{part}.bin.json')); res = []
for (code, c, v), n in zip(order, sizes(part)):
    A = [None] * 6; B = [None] * 6      # target -> {source: p}; and the reverse
    for k in range(6):
        if not ok(n, k): continue
        N, M = n[TG[k]], n[SR[k]]; f = P[k][0].read(N * M); r = P[k][1].read(N * M); a = [{} for _ in range(N)]; b = [{} for _ in range(M)]
        for i in range(N):
            for j, x in enumerate(f[i*M:(i+1)*M]):
                if x > 7: a[i][j] = .55 * x / 255
        for j in range(M):
            for i, x in enumerate(r[j*N:(j+1)*N]):
                if x > 7: a[i][j] = a[i].get(j, 0) + .45 * x / 255
        for i, q in enumerate(a):
            for j, x in q.items(): b[j][i] = x
        A[k], B[k] = a, b
    def path(X, Y, i):    # target i -> pivot -> source
        t = {}
        if X and Y and i < len(X):
            for h, x in X[i].items():
                for j, y in Y[h].items(): t[j] = t.get(j, 0) + x * y
        return t
    out = {}
    for k, ways in ((0, ((A[3], B[1]), (A[4], B[2]))), (1, ((B[0], A[3]), (A[2], A[5]))), (2, ((B[0], A[4]), (A[1], B[5]))), (5, ((B[2], A[1]), (B[4], A[3])))):
        if not A[k]: continue
        rows = []
        for i, a in enumerate(A[k]):
            have = [w for w in ways if w[0] and w[1]]; ts = [path(X, Y, i) for X, Y in have]; sc = {}
            for j in set(a).union(*ts) if ts else a:
                t = min(1, max((q.get(j, 0) for q in ts), default=0)); sc[j] = (1 - WT) * a.get(j, 0) + WT * t if have else a[j]
            rows.append([[j, round(x, 3)] for j, x in sorted(sc.items(), key=lambda z: -z[1])[:3] if x > .05])
        out[k] = rows
    res.append([code, c, v, out])
json.dump(res, open(f'{S}c{part}.json', 'w')); print(part, len(res))
