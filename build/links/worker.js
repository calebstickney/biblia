// One training job: IBM Model 1, then a position-aware HMM, for one pair of texts in one direction; or the final combination.
'use strict';
const TG = [0, 1, 1, 0, 0, 3], SR = [1, 2, 3, 2, 3, 2], EVW = [0, .01, .06, .25], J = 10, NULLK = 7, MAXN = 400;
let U = null, VO = null;   // all the numbers; each verse's offset
function index(b) {
  U = b; const o = []; let q = 0;
  while (q < U.length) { o.push(q); let n = U[q] + U[q + 1] + U[q + 2] + U[q + 3]; q += 4; while (n--) q += 2 + U[q + 1]; q += 1 + 4 * U[q]; }
  VO = o;
}
function toks(q) {   // [[offset of each word] x 4, offset of the evidence]
  const n = [U[q], U[q + 1], U[q + 2], U[q + 3]]; q += 4; const t = [[], [], [], []];
  for (let k = 0; k < 4; k++) for (let i = 0; i < n[k]; i++) { t[k].push(q); q += 2 + U[q + 1]; }
  return [t, q];
}
function digamma(x) { let r = 0; while (x < 6) { r -= 1 / x; x += 1; } const f = 1 / (x * x); return r + Math.log(x) - .5 / x - f * (1 / 12 - f * (1 / 120 - f / 252)); }
function train(pair, dir, opt) {
  const ti = dir ? SR[pair] : TG[pair], si = dir ? TG[pair] : SR[pair];
  const VV = []; let cells = 0, outN = 0;
  for (const o of VO) { const [t, e] = toks(o), n = t[ti].length, m = t[si].length; if (!n || !m || n > MAXN || m > MAXN) continue; let np = 0; for (const s of t[si]) np += U[s + 1]; cells += n * (np + 1); outN += n * m; VV.push([t[ti], t[si], e]); }
  // word table: open addressing, source part and target word
  const cap = 1 << 24, mask = cap - 1, KS = new Uint32Array(cap), KT = new Uint32Array(cap); let used = 0;
  const slot = (s, t) => { let h = Math.imul(s, 0x9E3779B1) ^ Math.imul(t, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 13; let i = h & mask; while (KS[i]) { if (KS[i] === s && KT[i] === t) return i; i = (i + 1) & mask; } if (++used > cap * .93) throw new Error('table full'); KS[i] = s; KT[i] = t; return i; };
  const S = new Uint32Array(cells); let c = 0;
  for (const [A, B] of VV) for (const a of A) { const e = U[a]; for (const b of B) for (let p = 0, np = U[b + 1]; p < np; p++) S[c++] = slot(U[b + 2 + p], e); S[c++] = slot(NULLK, e); }
  const ids = new Map(), sid = new Uint32Array(cap); for (let i = 0; i < cap; i++) if (KS[i]) { let x = ids.get(KS[i]); if (x === undefined) ids.set(KS[i], x = ids.size); sid[i] = x; }
  const TN = new Float64Array(ids.size), TT = new Float64Array(ids.size), T = new Float32Array(cap).fill(1e-4), C = new Float32Array(cap);
  for (let i = 0; i < cap; i++) if (KS[i]) TN[sid[i]]++;
  let jump = new Float64Array(2 * J + 1); for (let d = -J; d <= J; d++) jump[d + J] = 1 / (1 + Math.abs(d - 1));
  const jb = d => (d < -J ? -J : d > J ? J : d) + J, out = new Uint8Array(outN); let op = 0;
  const W = MAXN + 1, em = new Float64Array(MAXN * W), ev = new Float64Array(MAXN * W), po = new Float64Array(MAXN * W), al = new Float64Array(MAXN * 2 * W), be = new Float64Array(MAXN * 2 * W), tr = new Float64Array(W * W), sc = new Float64Array(MAXN), p0 = .12;
  const I1 = 5, IH = 6;
  for (let it = 0; it <= I1 + IH; it++) {
    const last = it === I1 + IH, hmm = it >= I1, jc = new Float64Array(2 * J + 1); let c = 0;
    for (const [A, B, eo] of VV) {
      const n = A.length, m = B.length, base = c;
      for (let i = 0; i < n; i++) ev.fill(0, i * W, i * W + m);
      if (!opt.noev) for (let k = 0, q = eo + 1; k < U[eo]; k++, q += 4) if (U[q] === pair) { const a = dir ? U[q + 2] : U[q + 1], b = dir ? U[q + 1] : U[q + 2]; ev[a * W + b] = EVW[U[q + 3]]; }
      for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) { const np = U[B[j] + 1]; let x = T[S[c++]]; for (let p = 1; p < np; p++) x += .5 * T[S[c++]]; em[i * W + j] = x / (1 + .5 * (np - 1)) + ev[i * W + j] + 1e-7; } em[i * W + m] = T[S[c++]] + 1e-7; }
      if (!hmm) for (let i = 0; i < n; i++) { let z = 0; for (let j = 0; j < m; j++) z += po[i * W + j] = em[i * W + j] * (1 - p0) / m; z += po[i * W + m] = em[i * W + m] * p0; for (let j = 0; j <= m; j++) po[i * W + j] /= z; }
      else {
        const M = 2 * W;
        for (let a = 0; a <= m; a++) { let z = 0; for (let j = 0; j < m; j++) z += tr[a * W + j] = jump[jb(j - a + 1)]; for (let j = 0; j < m; j++) tr[a * W + j] = (1 - p0) * (.96 * tr[a * W + j] / z + .04 / m); }
        for (let i = 0; i < n; i++) { let z = 0;
          for (let j = 0; j < m; j++) { let x = 0, y; if (!i) { x = tr[j]; y = p0 / m; } else { const pr = (i - 1) * M; for (let a = 0; a < m; a++) x += (al[pr + a] + al[pr + W + a]) * tr[(a + 1) * W + j]; y = p0 * (al[pr + j] + al[pr + W + j]); }
            z += al[i * M + j] = x * em[i * W + j]; z += al[i * M + W + j] = y * em[i * W + m]; }
          sc[i] = z; for (let j = 0; j < m; j++) { al[i * M + j] /= z; al[i * M + W + j] /= z; } }
        for (let j = 0; j < m; j++) be[(n - 1) * M + j] = be[(n - 1) * M + W + j] = 1;
        for (let i = n - 2; i >= 0; i--) for (let a = 0; a < m; a++) { let x = 0; const nx = (i + 1) * M; for (let j = 0; j < m; j++) x += tr[(a + 1) * W + j] * em[(i + 1) * W + j] * be[nx + j]; x += p0 * em[(i + 1) * W + m] * be[nx + W + a]; be[i * M + a] = be[i * M + W + a] = x / sc[i + 1]; }
        for (let i = 0; i < n; i++) { let z = 0, nu = 0; for (let j = 0; j < m; j++) { z += po[i * W + j] = al[i * M + j] * be[i * M + j]; nu += al[i * M + W + j] * be[i * M + W + j]; } z += nu; po[i * W + m] = nu; for (let j = 0; j <= m; j++) po[i * W + j] /= z; }
        if (!last) for (let i = 1; i < n; i++) for (let a = 0; a < m; a++) { const x = (al[(i - 1) * M + a] + al[(i - 1) * M + W + a]) / sc[i]; if (x < 1e-6) continue; for (let j = 0; j < m; j++) jc[jb(j - a)] += x * tr[(a + 1) * W + j] * em[i * W + j] * be[i * M + j]; }
      }
      if (last) { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) out[op++] = Math.round(po[i * W + j] * 255); continue; }
      c = base;
      for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) { const np = U[B[j] + 1], P = po[i * W + j]; if (P > 1e-5) { const e = ev[i * W + j] * (1 + .5 * (np - 1)); let z = e + T[S[c]]; for (let p = 1; p < np; p++) z += .5 * T[S[c + p]]; C[S[c]] += P * (T[S[c]] + e) / z; for (let p = 1; p < np; p++) C[S[c + p]] += P * .5 * T[S[c + p]] / z; } c += np; } C[S[c++]] += po[i * W + m]; }
    }
    if (last) break; if (!(TT.every(x => x === x)) || jc.some(x => x !== x)) throw new Error('not a number');
    TT.fill(0); const A = .003;
    for (let i = 0; i < cap; i++) if (KS[i]) TT[sid[i]] += C[i];
    for (let i = 0; i < TT.length; i++) TT[i] = digamma(TT[i] + A * TN[i]);
    for (let i = 0; i < cap; i++) if (KS[i]) { T[i] = Math.max(1e-9, C[i] < 1e-6 ? 0 : Math.exp(digamma(C[i] + A) - TT[sid[i]])); C[i] = 0; }
    if (hmm) { let z = 0; for (const x of jc) z += x; jump = jc.map((x, k) => x / z / (k === 0 || k === 2 * J ? 4 : 1) + 1e-4); }
  }
  let hi = 0; for (const x of out) if (x > 127) hi++; if (hi < VV.length) throw new Error('hardly any links: ' + hi); return out;
}
onmessage = async e => {
  const { id, pair, dir, opt } = e.data, t0 = Date.now();
  try {
    if (!U) { const parts = await Promise.all([0, 1, 2, 3].map(async p => new Uint32Array(await (await fetch(`p${p}.bin`)).arrayBuffer()))); const b = new Uint32Array(parts.reduce((a, x) => a + x.length, 0)); let o = 0; for (const x of parts) { b.set(x, o); o += x.length; } index(b); }
    const out = train(pair, dir, opt); await fetch(`/out/pf${pair}${dir}${opt.noev ? 'n' : ''}.post`, { method: 'POST', body: out });
    postMessage({ id, msg: `pair ${pair} dir ${dir}: ${Math.round((Date.now() - t0) / 1000)} s` });
  } catch (x) { postMessage({ id, msg: `pair ${pair} dir ${dir} FAILED ${x.message}` }); }
};
