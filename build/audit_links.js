// Audit (and optionally repair) the word links between the texts, verse by verse, for three clear-cut kinds of error:
//   name    a name linked to a word that is not that name, while the verse has the name (Abraham → Abraham, not "terra")
//   missing a content word left unlinked, with one dictionary-confirmed partner where the word order expects it
//   swap    a link the dictionaries do not confirm, with a confirmed partner nearer the expected place, not already taken
// "Dictionary-confirmed": the two words' dictionary meanings / glosses share a word (see align_links.js).
// Tasks as in align_links.js: dra (Douay-Rheims → Vulgate), lat (Vulgate → Greek/Hebrew), lxx (Septuagint → Hebrew).
//   osascript -l JavaScript build/audit_links.js <task> <in dir> <out dir|-> [sample size]
// With an out dir the repairs are written there (only the link fields change); with "-" it only reports, with samples.
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null).js;
const write = (p, s) => $(s).writeToFileAtomicallyEncodingError(p, true, $.NSUTF8StringEncoding, null);
const parseData = s => JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')));

function run(argv) {
  const [task, dir, outDir, sampleArg, rulesArg] = argv;
  const SAMPLE = +(sampleArg || 25);
  // which repairs to make: by default all for dra; names only for lat and lxx (their glosses cover whole phrases and their
  // dictionaries list many renderings, so a shared meaning word proves too little there)
  const RULES = new Set((rulesArg || (task === "dra" ? "name,missing,swap" : "name")).split(","));
  const LEX = parseData(read(dir + '/lexicon.js')), LOT = parseData(read(dir + '/lexicon_ot.js')), N0 = LOT.n0;
  const STOP = new Set('the a an and of to in that he him his it is was be for with as by on not they them their i me my thou thee thy you your we us our she her this which who what shall will unto upon from at or but all are were had have hath so then there when said saith one make made into out up also any even'.split(' '));
  const stemW = w => w.replace(/(ings|ing|edst|est|eth|ed|es|s)$/, '').replace(/(.)\1$/, '$1').replace(/e$/, '').slice(0, 6);
  const stemsOf = s => { const o = new Set(); for (const w of String(s || '').toLowerCase().replace(/\[[^\]]*\]/g, ' ').replace(/\([^)]*\)/g, ' ').split(/[^a-z]+/)) if (w.length > 2 && !STOP.has(w)) o.add(stemW(w)); return o; };
  const GR = { α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'e', θ: 't', ι: 'i', κ: 'c', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'u', φ: 'f', χ: 'c', ψ: 'ps', ω: 'o' };
  const nameKey = s => { let x = String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); x = [...x].map(c => GR[c] || c).join(''); return x.replace(/ph/g, 'f').replace(/th/g, 't').replace(/ch|kh|k|q/g, 'c').replace(/sh|ts|tz/g, 's').replace(/[jy]/g, 'i').replace(/[vw]/g, 'b').replace(/h/g, '').replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1'); };
  const pairs = s => { const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; };
  const nameSim = (a, b) => { if (!a || !b || a.length < 3 || b.length < 3) return 0; const A = pairs(a.slice(0, 7)), B = pairs(b.slice(0, 7)); let n = 0; for (const x of A) if (B.has(x)) n++; return 2 * n / (A.size + B.size); };
  // words too general to be placed by a dictionary match (they match many Latin words of unrelated sense)
  const VAGUE = /^(things?|according|while|very|how|about|toward|towards|man|men|come|came|cometh|go|went|goeth|pass|passed|make|made|do|did|doth|done|let|now|thus|like|manner|way|part|place|time|times|day|days|over|under|before|after|again|also|both|each|every|many|much|more|most|other|others|same|such|whole|own)$/i;
  const meet = (A, B) => { for (const x of A) if (B.has(x)) return true; return false; };
  const latMeaning = (L, w) => { const f = L.latinForms[w[1]]; const c = f && f[1].length ? f[1][w[3] || 0] : null; const e = c && L.latinEntries[c[0]]; return e ? e[2] : ''; };
  const latPos = (L, w) => { const f = L.latinForms[w[1]]; const c = f && f[1].length ? f[1][w[3] || 0] : null; const e = c && L.latinEntries[c[0]]; return e ? e[1] : ''; };
  const grcInfo = (L, g) => { const e = L.greek[g[1]]; return { text: (g[4] || '') + ' ' + (e ? e[2] + ' ' + e[3] + ' ' + (e[5] || '') : ''), tr: g[3] || (e ? e[1] : '') }; };
  // Per task: target words (each linked to one source word or none) and source words, with dictionary stems and name keys.
  const TASKS = {
    dra: {
      ok: V => V.d && V.l,
      view(V, L) {
        const lw = V.l.filter(Array.isArray), dw = V.d.filter(Array.isArray);
        return {
          tgt: dw.map((w, i) => ({ w: w[0], st: stemsOf(w[0]), nm: /^[A-Z]/.test(w[0]) && i > 0 && !STOP.has(w[0].toLowerCase()) ? nameKey(w[0]) : '', link: w[1], content: !STOP.has(w[0].toLowerCase()) && w[0].length > 2 })),
          src: lw.map(w => ({ w: w[0], st: stemsOf(latMeaning(L, w)), nm: /^[A-Z]/.test(w[0]) || /proper|name/i.test(latPos(L, w)) ? nameKey(w[0]) : nameKey(w[0]), isName: /^[A-Z]/.test(w[0]) })),
          set(links) { dw.forEach((w, i) => { w[1] = links[i]; }); lw.forEach(w => { w[4] = []; }); dw.forEach((w, i) => { if (w[1] >= 0) lw[w[1]][4].push(i); }); },
        };
      },
    },
    lat: {
      ok: V => V.l && (V.hb ? V.hb.length : V.g && V.g.length),
      view(V, L) {
        const lw = V.l.filter(Array.isArray), H = V.hb || V.g, heb = !!V.hb;
        return {
          tgt: lw.map((w, j) => ({ w: w[0], st: stemsOf(latMeaning(L, w)), nm: /^[A-Z]/.test(w[0]) && j > 0 && !/^(conjunction|preposition|adverb|pronoun|interjection)/.test(latPos(L, w)) ? nameKey(w[0]) : '', link: w[2] ?? -1, content: stemsOf(latMeaning(L, w)).size > 0 && !/^(conjunction|preposition|pronoun)/.test(latPos(L, w)) })),
          src: H.map(h => { if (heb) return { w: h[0], st: stemsOf(h[4]), nm: nameKey(h[3]), isName: /proper/.test(h[2]) }; const x = grcInfo(L, h); return { w: h[0], st: stemsOf(x.text), nm: nameKey(x.tr), isName: /^\p{Lu}/u.test(h[0]) }; }),
          set(links) { lw.forEach((w, j) => { w[2] = links[j]; }); V.ga = H.map(() => []); lw.forEach((w, j) => { if (w[2] >= 0) V.ga[w[2]].push(j); }); },
        };
      },
    },
    lxx: {
      ok: V => V.hb && V.hb.length && V.g && V.g.length && V.gh,
      view(V, L) {
        return {
          tgt: V.g.map((g, i) => { const x = grcInfo(L, g); return { w: g[0], st: stemsOf(x.text), nm: /^\p{Lu}/u.test(g[0]) && i > 0 && !/^(Art|Conj|Prep|Prtcl|Adv|PPro|DPro|RelPro|IPro)/.test(g[2] || '') ? nameKey(x.tr || g[0]) : '', link: V.gh[i], content: stemsOf(x.text).size > 0 && !/^(Art|Conj|Prep|Prtcl|PPro|RelPro)/.test(g[2] || '') }; }),
          src: V.hb.map(h => ({ w: h[0], st: stemsOf(h[4]), nm: nameKey(h[3]), isName: /proper/.test(h[2]) })),
          set(links) { V.gh = links; },
        };
      },
    },
  };
  const T = TASKS[task]; if (!T) return 'unknown task';
  const fm = $.NSFileManager.defaultManager;
  const names = ObjC.deepUnwrap(fm.contentsOfDirectoryAtPathError(dir, null)).filter(n => /^book_.*\.js$/.test(n)).sort();
  const count = { name: 0, missing: 0, swap: 0 }, samples = { name: [], missing: [], swap: [] }, seen = { name: 0, missing: 0, swap: 0 };
  let seed = 17; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const note = (kind, s) => { seen[kind]++; if (samples[kind].length < SAMPLE) samples[kind].push(s); else { const k = Math.floor(rnd() * seen[kind]); if (k < SAMPLE) samples[kind][k] = s; } };
  let words = 0;
  for (const n of names) {
    const B = parseData(read(dir + '/' + n));
    B.chapters.forEach((ch, ci) => ch.forEach(V => {
      if (!T.ok(V)) return;
      const x = T.view(V, V.n >= N0 ? LOT : LEX), I = x.tgt.length, J = x.src.length;
      if (!I || !J) return;
      const rp = (i, n) => n > 1 ? i / (n - 1) : 0.5;
      const sup = (i, k) => k >= 0 && meet(x.tgt[i].st, x.src[k].st);
      const links = x.tgt.map(t => t.link);
      // source words already taken by a confirmed partner
      const taken = new Set(); links.forEach((k, i) => { if (k >= 0 && sup(i, k)) taken.add(k); });
      const ref = `${n.slice(5, 8)} ${ci + 1}:${V.v}`;
      const show = k => k >= 0 ? x.src[k].w : '·';
      for (let i = 0; i < I; i++) {
        words++;
        const t = x.tgt[i], cur = links[i];
        // names
        if (t.nm && t.nm.length >= 3 && (cur < 0 || (!x.src[cur].isName && nameSim(t.nm, x.src[cur].nm) < 0.4))) {   // never moves a name from one name to another
          let best = -1, bs = 0.7, bd = 9;
          for (let k = 0; k < J; k++) { if (!x.src[k].isName) continue; const s = nameSim(t.nm, x.src[k].nm); const d = Math.abs(rp(i, I) - rp(k, J)); if (s >= 0.7 && (s > bs + 0.05 || (Math.abs(s - bs) <= 0.05 && d < bd))) { best = k; bs = s; bd = d; } }
          if (RULES.has('name') && best >= 0 && best !== cur) { count.name++; note('name', `${ref}  ${t.w}: ${show(cur)} ⇒ ${show(best)}`); links[i] = best; continue; }
        }
        if (!RULES.has('missing') && !RULES.has('swap')) continue;
        if (!t.content || !t.st.size || VAGUE.test(t.w)) continue;
        const cands = []; for (let k = 0; k < J; k++) if (sup(i, k)) cands.push([k, Math.abs(rp(i, I) - rp(k, J))]);
        if (!cands.length) continue;
        cands.sort((a, b) => a[1] - b[1]);
        const free = cands.filter(([k]) => !taken.has(k) || k === cur);
        // missing: unlinked, one confirmed partner where the word order expects it
        if (cur < 0) {
          if (RULES.has('missing') && free.length && free[0][1] <= 0.3 && (free.length === 1 || free[1][1] - free[0][1] > 0.15)) { count.missing++; note('missing', `${ref}  ${t.w}: · ⇒ ${show(free[0][0])}`); links[i] = free[0][0]; taken.add(free[0][0]); }
          continue;
        }
        // swap: unconfirmed link, a free confirmed partner clearly nearer the expected place
        if (RULES.has('swap') && !sup(i, cur) && free.length) {
          const dCur = Math.abs(rp(i, I) - rp(cur, J)), [k, d] = free[0];
          if (d <= 0.25 && d < dCur && (free.length === 1 || free[1][1] - d > 0.15)) { count.swap++; note('swap', `${ref}  ${t.w}: ${show(cur)} ⇒ ${show(k)}`); links[i] = k; taken.add(k); }
        }
      }
      if (outDir !== '-') x.set(links);
    }));
    if (outDir !== '-') { const orig = read(dir + '/' + n); write(outDir + '/' + n, orig.slice(0, orig.indexOf('(') + 1) + JSON.stringify(B) + orig.slice(orig.lastIndexOf(')'))); }
  }
  const out = [`${task}: ${words} words; repairs — name ${count.name}, missing ${count.missing}, swap ${count.swap}`];
  if (outDir === '-') for (const k of ['name', 'missing', 'swap']) out.push(`--- ${k} (sample)`, ...samples[k]);
  return out.join('\n');
}
