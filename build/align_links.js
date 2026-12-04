// Word alignment between the texts, with a position-aware HMM (Vogel, Ney & Tillmann 1996) trained on the whole Bible.
//
// The build (build.pl, build_ot.pl) links the texts with IBM Model 1, which ignores word order: where a verse has two words of
// like meaning it can join a word to the wrong one (John 21:15: Peter's "I love thee" was joined to diligis, not amo). This
// realigns the links on the built data, expecting each translation to follow its source's word order closely, and keeps
// the earlier link wherever the word statistics clearly prefer it.
//
// Tasks (each links every word of the first text to one word of the second, or to none):
//   dra  Douay-Rheims word → Vulgate word              (d[i][1]; the Vulgate words' lists l[j][4] are rebuilt)
//   lat  Vulgate word → Greek (NT) / Hebrew (OT) word  (l[j][2]; ga, each original word's list of Vulgate words, is rebuilt)
//   lxx  Septuagint word → Hebrew word                 (gh[i])
// Hebrew words are split into their parts ("and", "in", "the", the word itself), as Latin and Greek write those separately.
//
// Run after build.pl and build_ot.pl (macOS; JavaScriptCore through osascript, no Node needed), one task at a time, each
// reading the previous task's output:
//   osascript -l JavaScript build/align_links.js <task> <in dir> <out dir> train <ratio> <floor>
//   (about 12 minutes a task; then copy <out dir>/book_*.js to data/). "decode" instead of "train" reuses <out dir>/../model-<task>.json.
// ratio: an existing link is kept when the word table prefers it by more than this; floor: a new link needs at least this
// word-table probability; strict (a 7th argument): what a new link needs where there was none and the dictionaries do not
// support it. Used, in this order: dra 2 0.01 0.1, lat 2 0.01 0.4, lxx 2 0.01 0.4. Run each task once on freshly built data:
// the existing links are its fallback.
// Dictionary evidence (a target word whose dictionary meaning shares a word with the source word’s gloss or meaning, or a
// name spelt alike) decides between the HMM’s choice and the existing link, and can supply a link the HMM is unsure of.
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null).js;
const write = (p, s) => $(s).writeToFileAtomicallyEncodingError(p, true, $.NSUTF8StringEncoding, null);
const parseData = s => JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')));
const log = [];

function run(argv) {
  const [task, dir, outDir, mode, ratioArg, floorArg] = argv;
  // optional 8th argument: a JSON file listing the only verses to relink ("1TH 4:13"); every other verse is left as it is
  const only = argv[7] ? new Set(JSON.parse(read(argv[7]))) : null;
  const t0 = Date.now();
  const LEX = parseData(read(dir + '/lexicon.js')), LOT = parseData(read(dir + '/lexicon_ot.js'));
  const N0 = LOT.n0;
  // Dictionary evidence: the English words of a dictionary meaning or interlinear gloss (stemmed), and for names a spelling
  // skeleton (Abraham / Ἀβραάμ / ’av·rā·hām all become "abraam"-like strings compared by letter pairs).
  const STOP = new Set('the a an and of to in that he him his it is was be for with as by on not they them their i me my thou thee thy you your we us our she her this which who what shall will unto upon from at or but all are were had have hath so then there when said saith one make made into out up also any even'.split(' '));
  const stemW = w => w.replace(/(ings|ing|edst|est|eth|ed|es|s)$/, '').replace(/(.)\1$/, '$1').replace(/e$/, '').slice(0, 6);
  const stemsOf = s => { const o = new Set(); for (const w of String(s || '').toLowerCase().replace(/\[[^\]]*\]/g, ' ').replace(/\([^)]*\)/g, ' ').split(/[^a-z]+/)) if (w.length > 2 && !STOP.has(w)) o.add(stemW(w)); return o; };
  const GR = { α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'e', θ: 't', ι: 'i', κ: 'c', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'u', φ: 'f', χ: 'c', ψ: 'ps', ω: 'o' };
  const nameKey = s => { let x = String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); x = [...x].map(c => GR[c] || c).join(''); return x.replace(/ph/g, 'f').replace(/th/g, 't').replace(/ch|kh|k|q/g, 'c').replace(/sh|ts|tz/g, 's').replace(/[jy]/g, 'i').replace(/[vw]/g, 'b').replace(/h/g, '').replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1'); };
  const pairs = s => { const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; };
  const nameSim = (a, b) => { if (!a || !b || a.length < 3 || b.length < 3) return 0; const A = pairs(a.slice(0, 7)), B = pairs(b.slice(0, 7)); let n = 0; for (const x of A) if (B.has(x)) n++; return 2 * n / (A.size + B.size); };
  const meet = (A, B) => { for (const x of A) if (B.has(x)) return true; return false; };
  const latMeaning = (L, w) => { const f = L.latinForms[w[1]]; const c = f && f[1].length ? f[1][w[3] || 0] : null; const e = c && L.latinEntries[c[0]]; return e ? e[2] : ''; };
  const grcInfo = (L, g) => { const e = L.greek[g[1]]; return { text: (g[4] || '') + ' ' + (e ? e[2] + ' ' + e[3] + ' ' + (e[5] || '') : ''), tr: g[3] || (e ? e[1] : '') }; };
  const latKey = (L, w) => { const f = L.latinForms[w[1]]; const c = f && f[1].length ? f[1][w[3] || 0] : null; const e = c && L.latinEntries[c[0]]; return e ? 'E:' + e.join('|') : 'W:' + w[0].toLowerCase().replace(/j/g, 'i').replace(/v/g, 'u'); };
  const engKey = w => w.toLowerCase().replace(/[’']/g, '');
  const grcKey = (g, ot) => (g[1] !== '' && g[1] !== undefined ? 'G' + g[1] : 'g:' + g[0].toLowerCase().replace(/[^\p{L}]/gu, ''));
  // a Hebrew word's parts: its prefixes from the parsing ("Conj-w | Prep-b | N-fs") and the word itself
  const hebParts = h => {
    // "Conj-w | Prep-b | N-fs | 3ms": prefixes, the word itself (the last part that is not a pronoun ending), its pronoun ending
    const parts = String(h[2] || '').split('|').map(x => x.trim()).filter(Boolean);
    const isSuffix = p => /^[123][mfc][sp]$/.test(p);
    const main = parts.map(isSuffix).lastIndexOf(false);
    const out = [];
    parts.forEach((p, k) => { if (k < main) out.push('P:' + p); });   // e.g. "P:Conj-w", "P:Prep-b", "P:Art"
    out.push(h[1] !== '' && h[1] !== undefined ? 'H' + h[1] : 'h:' + h[0]);
    parts.forEach((p, k) => { if (k > main) out.push('S:' + p); });   // e.g. "S:1cs" (my, me)
    return out;
  };
  // per task: the two word lists of a verse (keys), how source positions map to original words, old links, and how to store new ones
  const TASKS = {
    dra: {
      ok: V => V.d && V.l,
      collect(V, L) {
        const lw = V.l.filter(Array.isArray), dw = V.d.filter(Array.isArray);
        return { E: dw.map(w => engKey(w[0])), F: lw.map(w => latKey(L, w)), fmap: lw.map((_, j) => j), old: dw.map(w => w[1]), skip: dw.map(w => /^(the|a|an)$/i.test(w[0])),
          tgt: dw.map(w => ({ st: stemsOf(w[0]), nm: /^[A-Z]/.test(w[0]) ? nameKey(w[0]) : '' })), src: lw.map(w => ({ st: stemsOf(latMeaning(L, w)), nm: nameKey(w[0]) })) };
      },
      apply(V, links) {
        const lw = V.l.filter(Array.isArray), dw = V.d.filter(Array.isArray);
        dw.forEach((w, i) => { w[1] = links[i]; });
        lw.forEach(w => { w[4] = []; });
        dw.forEach((w, i) => { if (w[1] >= 0) lw[w[1]][4].push(i); });
      },
    },
    lat: {
      ok: V => V.l && (V.hb ? V.hb.length : V.g && V.g.length),
      collect(V, L) {
        const lw = V.l.filter(Array.isArray), ot = !!V.hb;
        const F = [], fmap = [];
        if (ot) V.hb.forEach((h, k) => hebParts(h).forEach(p => { F.push(p); fmap.push(k); }));
        else V.g.forEach((g, k) => { F.push(grcKey(g)); fmap.push(k); });
        const src = ot ? V.hb.map(h => ({ st: stemsOf(h[4]), nm: nameKey(h[3]) })) : V.g.map(g => { const x = grcInfo(L, g); return { st: stemsOf(x.text), nm: nameKey(x.tr) }; });
        return { E: lw.map(w => latKey(L, w)), F, fmap, old: lw.map(w => w[2] ?? -1), skip: lw.map(() => false),
          tgt: lw.map(w => ({ st: stemsOf(latMeaning(L, w)), nm: /^[A-Z]/.test(w[0]) ? nameKey(w[0]) : '' })), src };
      },
      apply(V, links) {
        const lw = V.l.filter(Array.isArray), n = V.hb ? V.hb.length : V.g.length;
        lw.forEach((w, j) => { w[2] = links[j]; });
        V.ga = Array.from({ length: n }, () => []);
        lw.forEach((w, j) => { if (w[2] >= 0) V.ga[w[2]].push(j); });
      },
    },
    lxx: {
      ok: V => V.hb && V.hb.length && V.g && V.g.length && V.gh,
      collect(V) {
        const F = [], fmap = [];
        V.hb.forEach((h, k) => hebParts(h).forEach(p => { F.push(p); fmap.push(k); }));
        const L = arguments[1];
        return { E: V.g.map(g => grcKey(g, true)), F, fmap, old: V.gh.slice(), skip: V.g.map(() => false),
          tgt: V.g.map(g => { const x = grcInfo(L, g); return { st: stemsOf(x.text), nm: /^\p{Lu}/u.test(g[0]) ? nameKey(x.tr || g[0]) : '' }; }),
          src: V.hb.map(h => ({ st: stemsOf(h[4]), nm: nameKey(h[3]) })) };
      },
      apply(V, links) { V.gh = links; },
    },
  };
  const T_ = TASKS[task]; if (!T_) return 'unknown task ' + task;
  const fv = new Map(), ev = new Map();
  const id = (m, k) => { let v = m.get(k); if (v === undefined) { v = m.size; m.set(k, v); } return v; };
  const fm = $.NSFileManager.defaultManager;
  const names = ObjC.deepUnwrap(fm.contentsOfDirectoryAtPathError(dir, null)).filter(n => /^book_.*\.js$/.test(n)).sort();
  const books = [], C = [];
  for (const n of names) {
    const B = parseData(read(dir + '/' + n)); books.push([n, B]);
    for (const [ci, ch] of B.chapters.entries()) for (const V of ch) {
      V._key = `${n.slice(5, -3)} ${ci + 1}:${V.v}`;
      if (!T_.ok(V)) continue;
      const c = T_.collect(V, V.n >= N0 ? LOT : LEX);
      if (!c.E.length || !c.F.length) continue;
      C.push({ V, E: Int32Array.from(c.E.map(k => id(ev, k))), F: Int32Array.from(c.F.map(k => id(fv, k))), fmap: c.fmap, old: c.old, skip: c.skip, tgt: c.tgt, src: c.src });
    }
  }
  log.push(`${task}: ${C.length} verses, ${fv.size} source words, ${ev.size} target words; read in ${Date.now() - t0} ms`);
  const NULLF = fv.size;
  const key = (f, e) => f * 1048576 + e;
  let t = new Map();
  const uni = 1 / ev.size;
  const T = (f, e) => t.get(key(f, e)) ?? 1e-7;
  const modelFile = outDir + `/../model-${task}.json`;
  const saved = mode === 'decode' ? JSON.parse(read(modelFile)) : null;
  // ---------- IBM Model 1 (initialises the word table)
  for (let it = 0; it < (saved ? 0 : 5); it++) {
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
  // ---------- HMM: hidden state = source position (0..J-1) or "no word" (J..2J-1, remembering the last position)
  const MAXJ = 12;
  let jump = new Float64Array(2 * MAXJ + 1).map((_, k) => Math.exp(-Math.abs(k - MAXJ - 1)));
  let p0 = 0.2;
  { const s = jump.reduce((a, b) => a + b, 0); jump = jump.map(x => x / s); }
  if (saved) { t = new Map(saved.t); jump = Float64Array.from(saved.jump); p0 = saved.p0; log.push('model loaded'); }
  const jp = d => jump[Math.max(-MAXJ, Math.min(MAXJ, d)) + MAXJ];
  function posteriors(E, F, wantCounts, cnt, tot, jc) {
    const I = E.length, J = F.length, S = 2 * J;
    const em = new Float64Array(I * S);
    for (let i = 0; i < I; i++) { const e0 = T(NULLF, E[i]); for (let j = 0; j < J; j++) { em[i * S + j] = T(F[j], E[i]); em[i * S + J + j] = e0; } }
    const tr = new Float64Array(J * J);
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
  for (let it = 0; it < (saved ? 0 : 4); it++) {
    const cnt = new Map(), tot = new Float64Array(NULLF + 1), jc = { j: new Float64Array(2 * MAXJ + 1), null: 0 };
    for (const { E, F } of C) posteriors(E, F, true, cnt, tot, jc);
    t = new Map(); for (const [k, c] of cnt) t.set(k, c / tot[Math.floor(k / 1048576)]);
    const sj = jc.j.reduce((a, b) => a + b, 0); jump = jc.j.map(x => (x + 0.1) / (sj + 0.1 * jc.j.length)); p0 = Math.min(0.4, Math.max(0.05, jc.null / (jc.null + sj)));
    log.push(`HMM iteration ${it + 1}: p(no word) ${p0.toFixed(3)}, p(next word) ${jump[MAXJ + 1].toFixed(3)} (${Date.now() - t0} ms)`);
  }
  if (!saved) write(modelFile, JSON.stringify({ t: [...t].filter(([, p]) => p > 1e-4), jump: [...jump], p0 }));
  // ---------- decode, and weigh against the existing link
  const THRESH = 0.3, RATIO = +(ratioArg || 2), FLOOR = +(floorArg || 0.01), STRICT = +(argv[6] || 0.1);
  let changed = 0, linked = 0, total = 0;
  let bySup = 0;
  for (const { V, E, F, fmap, old, skip, tgt, src } of C) {
    if (only && !only.has(V._key)) continue;
    const I = E.length, J = F.length, S = 2 * J;
    const post = posteriors(E, F, false);
    // the word-table probability of linking target word i to original word k: its best part
    const tw = (i, k) => { let b = 0; for (let j = 0; j < J; j++) if (fmap[j] === k) b = Math.max(b, T(F[j], E[i])); return b; };
    const links = [];
    for (let i = 0; i < I; i++) {
      // posterior per original word (summing its parts)
      const byWord = new Map();
      for (let j = 0; j < J; j++) byWord.set(fmap[j], (byWord.get(fmap[j]) || 0) + post[i * S + j]);
      let n = -1, bp = 0; for (const [k, p] of byWord) if (p > bp) { bp = p; n = k; }
      if (bp < THRESH) n = -1;
      const o = old[i] ?? -1;
      const to = o >= 0 ? tw(i, o) : 0, tn = n >= 0 ? tw(i, n) : 0;
      // dictionary support: shared meaning words, or (names) similar spelling
      const sup = k => k >= 0 && !!src[k] && (meet(tgt[i].st, src[k].st) || (tgt[i].nm && nameSim(tgt[i].nm, src[k].nm) >= 0.5));
      const so = sup(o), sn = sup(n);
      let pick;
      if (o === n) pick = o;
      else if (sn && !so) pick = n;
      else if (so && !sn) pick = o;
      else if (o >= 0 && to > RATIO * tn) pick = o;
      else if (n >= 0 && tn >= (o < 0 && !sn ? STRICT : FLOOR)) pick = n;   // a link where there was none needs strong evidence
      else pick = to >= FLOOR ? o : -1;
      // nothing chosen, or an unsupported choice: a dictionary-supported word the HMM finds plausible
      if (pick < 0 || !sup(pick)) {
        let d = -1, dp = 0.08; for (const [k, p] of byWord) if (p > dp && sup(k)) { dp = p; d = k; }
        if (d >= 0 && d !== pick) { pick = d; bySup++; }
      }
      if (skip[i]) pick = -1;
      links.push(pick);
      total++; if (pick >= 0) linked++; if (pick !== o) changed++;
    }
    T_.apply(V, links);
  }
  log.push(`decoded: ${linked}/${total} words linked, ${changed} links changed, ${bySup} chosen by dictionary evidence (${Date.now() - t0} ms)`);
  for (const [, B] of books) for (const ch of B.chapters) for (const V of ch) delete V._key;
  for (const [n, B] of books) {
    const orig = read(dir + '/' + n);
    write(outDir + '/' + n, orig.slice(0, orig.indexOf('(') + 1) + JSON.stringify(B) + orig.slice(orig.lastIndexOf(')')));
  }
  return log.join('\n');
}
