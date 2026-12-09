// Old Testament Vulgate → Hebrew links through the Septuagint ("triangulation").
//   osascript -l JavaScript build/septuagint_bridge.js <data dir> <out dir> [apply]   (run after align_links.js; seconds; then copy <out dir>/book_*.js to data/)
// Also: an "and" (Latin et/atque/ac, Greek καί) linked to a Hebrew word with no conjunction moves to a free Hebrew "and" nearby or is unlinked.
// A Latin→Greek dictionary is learnt from the New Testament's Vulgate→Greek links (Latin dictionary entry → Strong's number).
// In each OT verse with a Septuagint, a Latin content word whose dictionary entry is a known rendering of a Septuagint content
// word's Strong's number, where that Greek word is linked to a Hebrew word, gives a Hebrew candidate. It is used
//   - where the Latin word has no Hebrew link, and
//   - where the current link is not supported by the Hebrew word's English gloss but the candidate is.
// Without "apply", only counts and samples are reported.
ObjC.import('Foundation');
const read = p => $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null).js;
const write = (p, s) => $(s).writeToFileAtomicallyEncodingError(p, true, $.NSUTF8StringEncoding, null);
const parseData = s => JSON.parse(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')));
const STOP = new Set('the a an and of to in that he him his it is was be for with as by on not they them their i me my thou thee thy you your we us our she her this which who what shall will unto upon from at or but all are were had have hath so then there when said saith one'.split(' '));
const stems = s => new Set(String(s || '').toLowerCase().replace(/\[[^\]]*\]/g, ' ').split(/[^a-z]+/).filter(w => w.length > 2 && !STOP.has(w)).map(w => w.replace(/(est|eth|ed|ing|es|s)$/, '').replace(/(.)\1$/, '$1').slice(0, 6)));
const meets = (a, b) => { for (const x of a) if (b.has(x)) return true; return false; };
const CONTENT = new Set(['N', 'V', 'Adj']);   // Septuagint parsing codes of content words
const NOT_CONTENT = new Set(['846', '1438', '1473', '4771', '3739', '3778', '1565', '3588', '2532', '1161', '1510', '1096']);   // pronouns, article, "and", "be" (sometimes mistagged)
const LATIN_OK = /^(noun|verb|adjective)/;   // Latin parts of speech of content words
const EMPTY = g => !/[a-z]/i.test(String(g || ''));   // a Hebrew word the BSB leaves untranslated ("-", ". . .")

function run(argv) {
  const [dir, outDir, apply] = argv;
  const LEX = parseData(read(dir + '/lexicon.js')), LOT = parseData(read(dir + '/lexicon_ot.js')), N0 = LOT.n0;
  const entryOf = (L, w) => { const f = L.latinForms[w[1]]; const c = f && f[1].length ? f[1][w[3] || 0] : null; return c ? c[0] : null; };
  const keyOf = (L, w) => { const e = entryOf(L, w); return e !== null && L.latinEntries[e] ? L.latinEntries[e].slice(0, 2).join('|') : null; };
  const meanOf = (L, w) => { const e = entryOf(L, w); return e !== null && L.latinEntries[e] ? L.latinEntries[e].join(' ') : ''; };
  const fm = $.NSFileManager.defaultManager;
  const names = ObjC.deepUnwrap(fm.contentsOfDirectoryAtPathError(dir, null)).filter(n => /^book_.*\.js$/.test(n)).sort();
  const books = names.map(n => [n, parseData(read(dir + '/' + n))]);
  // 1. Latin entry → Strong's counts from the New Testament
  const pair = new Map(), lat = new Map();
  for (const [, B] of books) for (const ch of B.chapters) for (const V of ch) {
    if (V.n >= N0 || !V.l || !V.g) continue;
    for (const w of V.l) {
      if (!Array.isArray(w) || w[2] < 0) continue;
      const k = keyOf(LEX, w), G = V.g[w[2]]; if (!k || !G) continue;
      const s = String(G[1]); lat.set(k, (lat.get(k) || 0) + 1);
      const pk = k + '#' + s; pair.set(pk, (pair.get(pk) || 0) + 1);
    }
  }
  const prob = (k, s) => { const n = lat.get(k) || 0, c = pair.get(k + '#' + s) || 0; return n ? c / n : 0; };
  // how often each Latin entry is linked to each Hebrew Strong's number across the Old Testament now: a pairing seen
  // three or more times is an established rendering (pauper ↔ ʾevyôn "needy"), never replaced
  const otPair = new Map();
  for (const [, B] of books) for (const ch of B.chapters) for (const V of ch) {
    if (V.n < N0 || !V.l || !V.hb) continue;
    for (const w of V.l) { if (!Array.isArray(w) || w[2] < 0 || !V.hb[w[2]]) continue; const k = keyOf(LOT, w); if (!k) continue; const pk = k + '#' + V.hb[w[2]][1]; otPair.set(pk, (otPair.get(pk) || 0) + 1); }
  }
  // 2. Old Testament
  let content = 0, unlinked = 0, filled = 0, replaced = 0, kept = 0; const samples = [];
  let conjL = 0, conjG = 0, conjMoved = 0;
  const hasC = h => /(^| )Conj/.test(String(h[2]));
  const ALSO = new Set(['1571', '637']);   // גַּם, אַף "also, even": an "and" may render them
  // An "and" (Latin et/atque/ac, Greek καί) linked to a Hebrew word with no conjunction in it is wrong: it moves to an
  // unclaimed Hebrew "and" within three words, or is left unlinked.
  const fixConj = (V, links, isAnd, claimed) => {
    let n = 0;
    links.forEach((h, j) => {
      if (h < 0 || !isAnd(j) || !V.hb[h] || hasC(V.hb[h]) || ALSO.has(String(V.hb[h][1]))) return;
      let to = -1;
      for (let d = 1; d <= 3 && to < 0; d++) for (const i of [h - d, h + d]) if (to < 0 && V.hb[i] && hasC(V.hb[i]) && !claimed(i)) to = i;
      links[j] = to; n++; if (to >= 0) conjMoved++;
    });
    return n;
  };
  for (const [n, B] of books) {
    let changed = false;
    for (const ch of B.chapters) for (const V of ch) {
      if (V.n < N0 || !V.l || !V.hb) continue;
      let vch = false;
      const lw = V.l.filter(Array.isArray);
      if (V.g && V.gh) lw.forEach((w, j) => {
        const k = keyOf(LOT, w); if (!k) return;
        const e = entryOf(LOT, w), E = LOT.latinEntries[e];
        if (!E || !LATIN_OK.test(E[1]) || /^sum, esse/.test(E[0])) return;
        // best Septuagint word for this Latin word
        let best = -1, bp = 0, tie = false;
        V.g.forEach((G, i) => {
          if (!CONTENT.has(String(G[2] || '').split('-')[0]) || NOT_CONTENT.has(String(G[1])) || V.gh[i] < 0) return;
          const p = prob(k, String(G[1]));
          if (p > bp + 1e-9) { bp = p; best = i; tie = false; } else if (p > 0 && Math.abs(p - bp) < 1e-9 && V.gh[i] !== V.gh[best]) tie = true;
        });
        if (best < 0 || tie || bp < 0.15 || (lat.get(k) || 0) < 3) return;
        content++;
        const h = V.gh[best], cur = w[2];
        if (String(V.hb[h][1]) === '5002') return;   // נְאֻם “declares (the LORD)”, which the Septuagint renders λέγει
        if (cur === h) { kept++; return; }
        const mean = stems(meanOf(LOT, w)), gl = x => stems(V.hb[x] && V.hb[x][4]);
        const hv = /^V-/.test(String(V.hb[h][2] || ''));   // the parts of speech must agree: a Latin verb with a Hebrew verb, a noun with a noun
        if ((/^verb/.test(E[1]) && !hv) || (/^noun/.test(E[1]) && hv)) return;
        const orphan = !lw.some(x => { if (x[2] !== h) return false; const X = LOT.latinEntries[entryOf(LOT, x)]; return X && LATIN_OK.test(X[1]); });   // no Latin content word is linked to that Hebrew word yet
        const good = meets(mean, gl(h)) || (EMPTY(V.hb[h][4]) && bp >= 0.7);   // the Hebrew word's gloss agrees (or says nothing)
        let act = null;
        if (cur < 0 && (good || (orphan && bp >= 0.5))) act = 'fill';
        else if (cur >= 0 && good && bp >= 0.4 && (otPair.get(k + '#' + V.hb[cur][1]) || 0) < 3 && String(V.hb[cur][1]) !== String(V.hb[h][1]) && !meets(mean, gl(cur))) act = 'replace';   // a different Hebrew word, and the current one's gloss disagrees
        if (!act) return;
        if (act === 'fill') filled++; else replaced++;
        if (samples.length < 70 && Math.random() < 0.3) samples.push(`${B.code} ${B.chapters.indexOf(ch) + 1}:${V.v} ${act} ${w[0]} → ${V.hb[h][0]} “${V.hb[h][4]}” via ${V.g[best][0]} (p ${bp.toFixed(2)})${cur >= 0 ? ' was ' + V.hb[cur][0] + ' “' + V.hb[cur][4] + '”' : ''}`);
        w[2] = h; vch = true;
      });
      // "and"
      const ll = lw.map(w => w[2]);
      const nl = fixConj(V, ll, j => /^(et|atque|ac)$/i.test(lw[j][0]), i => ll.includes(i));
      if (nl) { conjL += nl; lw.forEach((w, j) => { w[2] = ll[j]; }); vch = true; }
      if (V.g && V.gh) {
        const ng = fixConj(V, V.gh, i => String(V.g[i][1]) === '2532', i => V.gh.includes(i));
        if (ng) { conjG += ng; vch = true; }
      }
      if (vch) {   // rebuild ga: each Hebrew word's list of Latin words
        changed = true;
        V.ga = V.hb.map(() => []);
        lw.forEach((w, j) => { if (w[2] >= 0 && V.ga[w[2]]) V.ga[w[2]].push(j); });
      }
    }
    if (apply && changed) {
      const src = read(dir + '/' + n);
      write(outDir + '/' + n, src.slice(0, src.indexOf('(') + 1) + JSON.stringify(B) + src.slice(src.lastIndexOf(')')));
    }
  }
  // where Latin content words are still without a Hebrew link
  const gap = {}; let tot = 0, un = 0;
  for (const [, B] of books) for (const ch of B.chapters) for (const V of ch) {
    if (V.n < N0 || !V.l || !V.hb) continue;
    for (const w of V.l) { if (!Array.isArray(w)) continue; const e = entryOf(LOT, w), E = LOT.latinEntries[e]; if (!E || !/^(noun|verb|adjective)/.test(E[1]) || /^sum, esse/.test(E[0])) continue; tot++; gap[B.code] = gap[B.code] || [0, 0]; gap[B.code][0]++; if (w[2] < 0) { un++; gap[B.code][1]++; } }
  }
  const worst = Object.entries(gap).map(([b, [t, u]]) => [b, Math.round(1000 * u / t) / 10]).sort((a, b) => b[1] - a[1]).slice(0, 12);
  samples.unshift('unlinked Latin content words in books with Hebrew: ' + un + ' of ' + tot + '; worst: ' + worst.map(x => x.join(' ') + '%').join(', '));
  return JSON.stringify({ dict: lat.size, consideredAgreeing: kept, filled, replaced, latinAndFixed: conjL, greekKaiFixed: conjG, andMovedToNearbyAnd: conjMoved }, null, 1) + '\n' + samples.join('\n');
}
