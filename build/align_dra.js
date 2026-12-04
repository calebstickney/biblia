// Douay-Rheims ↔ Vulgate word alignment with a position-aware HMM (Vogel, Ney & Tillmann 1996), trained on the whole Bible.
// Run after build.pl and build_ot.pl (macOS; JavaScriptCore through osascript, no Node needed):
//   osascript -l JavaScript build/align_dra.js data <out dir> train 2 0.01     (about 12 minutes), then copy <out dir>/book_*.js to data/
// The trained model is kept in <out dir>/../model.json; "decode" instead of "train" reuses it. The two numbers: an existing
// (order-blind, IBM Model 1) link is kept when the word table prefers it by more than this ratio; a new link needs at least
// this word-table probability. Run it once on freshly built data: the existing links are its fallback.
// Each Douay-Rheims word (d) is linked to one Vulgate word (l) or to none; the Vulgate words' lists of Douay-Rheims words
// (l[i][4]) are rebuilt from those links. Nothing else in the book files changes.
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null).js;
const write = (p, s) => $(s).writeToFileAtomicallyEncodingError(p, true, $.NSUTF8StringEncoding, null);
const parseData = s => JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')));
const log = [];

function run(argv) {
  const [dir, outDir, mode] = argv;
  const t0 = Date.now();
  const LEX = parseData(read(dir + '/lexicon.js')), LOT = parseData(read(dir + '/lexicon_ot.js'));
  const N0 = LOT.n0;
  // a Latin word's dictionary entry, the same key in both Testaments (form, part of speech and meaning)
  const lemmaKey = (L, w) => { const f = L.latinForms[w[1]]; const c = f && f[1].length ? f[1][w[3] || 0] : null; const e = c && L.latinEntries[c[0]]; return e ? 'E:' + e.join('|') : 'W:' + w[0].toLowerCase().replace(/j/g, 'i').replace(/v/g, 'u'); };
  const engKey = w => w.toLowerCase().replace(/[’']/g, '');
  const SKIP = new Set(['the', 'a', 'an']);   // left unlinked, as the build does
  const fv = new Map(), ev = new Map();
  const id = (m, k) => { let v = m.get(k); if (v === undefined) { v = m.size; m.set(k, v); } return v; };
  // corpus
  const fm = $.NSFileManager.defaultManager;
  const names = ObjC.deepUnwrap(fm.contentsOfDirectoryAtPathError(dir, null)).filter(n => /^book_.*\.js$/.test(n)).sort();
  const books = [], C = [];   // C: {E: Int32Array, F: Int32Array, V, eIdx: positions in d}
  for (const n of names) {
    const B = parseData(read(dir + '/' + n)); books.push([n, B]);
    for (const ch of B.chapters) for (const V of ch) {
      if (!V.d || !V.l) continue;
      const L = V.n >= N0 ? LOT : LEX;
      const lw = V.l.filter(Array.isArray), dw = V.d.filter(Array.isArray);
      if (!lw.length || !dw.length) continue;
      C.push({ V, F: Int32Array.from(lw.map(w => id(fv, lemmaKey(L, w)))), E: Int32Array.from(dw.map(w => id(ev, engKey(w[0])))), skip: dw.map(w => SKIP.has(engKey(w[0]))) });
    }
  }
  log.push(`${C.length} verses, ${fv.size} Latin words, ${ev.size} English words; read in ${Date.now() - t0} ms`);
  const NULLF = fv.size;   // the empty word
  const key = (f, e) => f * 1048576 + e;
  // ---------- IBM Model 1 (initialises the word table)
  let t = new Map();
  const uni = 1 / ev.size;
  const T = (f, e) => t.get(key(f, e)) ?? 1e-7;
  for (let it = 0; it < (mode === 'decode' ? 0 : 5); it++) {
    const cnt = new Map(), tot = new Float64Array(NULLF + 1);
    for (const { E, F } of C) {
      for (let i = 0; i < E.length; i++) {
        const e = E[i]; let z = it ? T(NULLF, e) : uni; const ps = new Float64Array(F.length);
        for (let j = 0; j < F.length; j++) { ps[j] = it ? T(F[j], e) : uni; z += ps[j]; }
        for (let j = 0; j < F.length; j++) { const p = ps[j] / z, k = key(F[j], e); cnt.set(k, (cnt.get(k) || 0) + p); tot[F[j]] += p; }
        const p0 = (it ? T(NULLF, e) : uni) / z, k0 = key(NULLF, e); cnt.set(k0, (cnt.get(k0) || 0) + p0); tot[NULLF] += p0;
      }
    }
    t = new Map(); for (const [k, c] of cnt) t.set(k, c / tot[Math.floor(k / 1048576)]);
    log.push(`IBM1 iteration ${it + 1} done (${Date.now() - t0} ms)`);
  }
  // ---------- HMM: hidden state = Vulgate position (0..J-1) or "no word" (J..2J-1, remembering the last position)
  const MAXJ = 12;   // jumps are bucketed to -MAXJ..MAXJ
  let jump = new Float64Array(2 * MAXJ + 1).map((_, k) => Math.exp(-Math.abs(k - MAXJ - 1)));   // initial: prefer +1
  let p0 = 0.2;
  const normJ = () => { const s = jump.reduce((a, b) => a + b, 0); jump = jump.map(x => x / s); };
  normJ();
  const jp = d => jump[Math.max(-MAXJ, Math.min(MAXJ, d)) + MAXJ];
  function posteriors(E, F, wantCounts, cnt, tot, jc) {
    const I = E.length, J = F.length, S = 2 * J;
    // emissions
    const em = new Float64Array(I * S);
    for (let i = 0; i < I; i++) { const e0 = T(NULLF, E[i]); for (let j = 0; j < J; j++) { em[i * S + j] = T(F[j], E[i]); em[i * S + J + j] = e0; } }
    // transition from state a to b: real b: (1-p0)*jump(b - pos(a)) normalised over b; null copy of pos(a): p0
    const tr = new Float64Array(J * J);   // by previous position
    for (let a = 0; a < J; a++) { let z = 0; for (let b = 0; b < J; b++) z += jp(b - a); for (let b = 0; b < J; b++) tr[a * J + b] = (1 - p0) * jp(b - a) / z; }
    const init = new Float64Array(J); { let z = 0; for (let b = 0; b < J; b++) { init[b] = jp(b + 1); z += init[b]; } for (let b = 0; b < J; b++) init[b] = (1 - p0) * init[b] / z; }
    const al = new Float64Array(I * S), be = new Float64Array(I * S), sc = new Float64Array(I);
    for (let s = 0; s < J; s++) { al[s] = init[s] * em[s]; al[J + s] = (p0 / J) * em[J + s]; }
    let z = 0; for (let s = 0; s < S; s++) z += al[s]; sc[0] = z || 1e-300; for (let s = 0; s < S; s++) al[s] /= sc[0];
    for (let i = 1; i < I; i++) {
      const o = i * S, q = (i - 1) * S;
      for (let b = 0; b < J; b++) { let x = 0; for (let a = 0; a < J; a++) x += (al[q + a] + al[q + J + a]) * tr[a * J + b]; al[o + b] = x * em[o + b]; }
      for (let a = 0; a < J; a++) al[o + J + a] = (al[q + a] + al[q + J + a]) * p0 * em[o + J + a];
      z = 0; for (let s = 0; s < S; s++) z += al[o + s]; sc[i] = z || 1e-300; for (let s = 0; s < S; s++) al[o + s] /= sc[i];
    }
    for (let s = 0; s < S; s++) be[(I - 1) * S + s] = 1;
    for (let i = I - 2; i >= 0; i--) {
      const o = i * S, n = (i + 1) * S;
      for (let a = 0; a < J; a++) {
        let x = 0; for (let b = 0; b < J; b++) x += tr[a * J + b] * em[n + b] * be[n + b];
        x += p0 * em[n + J + a] * be[n + J + a];
        be[o + a] = x / sc[i + 1]; be[o + J + a] = x / sc[i + 1];
      }
    }
    const post = new Float64Array(I * S);
    for (let k = 0; k < I * S; k++) post[k] = al[k] * be[k];
    for (let i = 0; i < I; i++) { let zz = 0; for (let s = 0; s < S; s++) zz += post[i * S + s]; for (let s = 0; s < S; s++) post[i * S + s] /= zz || 1; }
    if (wantCounts) {
      for (let i = 0; i < I; i++) for (let s = 0; s < S; s++) {
        const p = post[i * S + s]; if (p < 1e-6) continue;
        const f = s < J ? F[s] : NULLF, k = key(f, E[i]); cnt.set(k, (cnt.get(k) || 0) + p); tot[f] += p;
      }
      // jump counts from pairwise posteriors between consecutive real positions
      for (let i = 1; i < I; i++) {
        const o = i * S, q = (i - 1) * S;
        for (let a = 0; a < J; a++) { const fa = al[q + a] + al[q + J + a]; if (fa < 1e-9) continue;
          for (let b = 0; b < J; b++) { const x = fa * tr[a * J + b] * em[o + b] * be[o + b] / sc[i]; if (x > 1e-6) jc.j[Math.max(-MAXJ, Math.min(MAXJ, b - a)) + MAXJ] += x; }
          jc.null += fa * p0 * em[o + J + a] * be[o + J + a] / sc[i];
        }
      }
    }
    return post;
  }
  const modelFile = outDir + '/../model.json';
  const saved = mode === 'decode' ? JSON.parse(read(modelFile)) : null;
  if (saved) { t = new Map(saved.t); jump = Float64Array.from(saved.jump); p0 = saved.p0; log.push('model loaded'); }
  for (let it = 0; it < (saved ? 0 : 4); it++) {
    const cnt = new Map(), tot = new Float64Array(NULLF + 1), jc = { j: new Float64Array(2 * MAXJ + 1), null: 0 };
    for (const { E, F } of C) posteriors(E, F, true, cnt, tot, jc);
    t = new Map(); for (const [k, c] of cnt) t.set(k, c / tot[Math.floor(k / 1048576)]);
    const sj = jc.j.reduce((a, b) => a + b, 0); jump = jc.j.map(x => (x + 0.1) / (sj + 0.1 * jc.j.length)); p0 = Math.min(0.4, Math.max(0.05, jc.null / (jc.null + sj)));
    log.push(`HMM iteration ${it + 1}: p(no word) ${p0.toFixed(3)}, p(next word) ${jump[MAXJ + 1].toFixed(3)} (${Date.now() - t0} ms)`);
  }
  if (!saved) write(modelFile, JSON.stringify({ t: [...t].filter(([, p]) => p > 1e-4), jump: [...jump], p0 }));
  // ---------- decode: each English word to its most probable Vulgate word, when probable enough
  const THRESH = 0.3, RATIO = +(argv[3] || 3), FLOOR = +(argv[4] || 0.005);
  let changed = 0, linked = 0, total = 0;
  for (const c of C) {
    const { E, F, V, skip } = c, I = E.length, J = F.length, S = 2 * J;
    const post = posteriors(E, F, false);
    const lw = V.l.filter(Array.isArray), dw = V.d.filter(Array.isArray);
    const links = [];
    for (let i = 0; i < I; i++) {
      let best = -1, bp = 0;
      for (let j = 0; j < J; j++) if (post[i * S + j] > bp) { bp = post[i * S + j]; best = j; }
      links.push(skip[i] || bp < THRESH ? -1 : best);
    }
    total += I;
    // The position model decides between near-equals; the old (order-blind) link stays where the word statistics clearly prefer
    // it, and a new link needs some word evidence of its own.
    dw.forEach((w, i) => {
      const o = w[1], n = links[i], e = E[i];
      const to = o >= 0 ? T(F[o], e) : 0, tn = n >= 0 ? T(F[n], e) : 0;
      let pick = o === n ? o : (o >= 0 && to > RATIO * tn) ? o : (n >= 0 && tn >= FLOOR) ? n : (to >= FLOOR ? o : -1);
      if (skip[i]) pick = -1;
      links[i] = pick;
    });
    dw.forEach((w, i) => { if (w[1] !== links[i]) changed++; if (links[i] >= 0) linked++; w[1] = links[i]; });
    lw.forEach((w, j) => { w[4] = []; });
    dw.forEach((w, i) => { if (w[1] >= 0) lw[w[1]][4].push(i); });
  }
  log.push(`decoded: ${linked}/${total} English words linked, ${changed} links changed (${Date.now() - t0} ms)`);
  if (mode !== 'report') for (const [n, B] of books) {
    const orig = read(dir + '/' + n);
    write(outDir + '/' + n, orig.slice(0, orig.indexOf('(') + 1) + JSON.stringify(B) + orig.slice(orig.lastIndexOf(')')));
  }
  return log.join('\n');
}
