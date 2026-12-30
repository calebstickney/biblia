# Word links

These tools relink the Douay-Rheims, Vulgate, Septuagint and Greek/Hebrew words, reading `data/` and writing changed books to a folder of your choice. They need only Python 3 and Google Chrome (which does the arithmetic). From the app folder:

```
export LINKS_WORK=/some/empty/folder
for p in 0 1 2 3; do python3 build/links/prepare.py $p $LINKS_WORK/p$p.bin & done; wait
python3 build/links/train.py "00 01 10 11 20 21 30 31 40 41 50 51"      # about 6 minutes
for p in 0 1 2 3; do python3 build/links/combine.py $p & done; wait
python3 build/links/apply.py $LINKS_WORK/new                             # nothing in data/ is changed
```

Copy `data/lexicon.js` and `data/lexicon_ot.js` beside the new books, run `build/audit_links.js` (dra, then lat) on them, compare, and copy the result to `data/`, keeping a copy of the books as they were. Then run `python3 build/links/tighten.py <old books> data write` and `build/latin_senses.js`, and last `python3 build/links/doubt.py write`: run it again after any other tool has changed a link.

- `prepare.py` turns each verse into numbers, with its evidence: a word whose dictionary meaning, or whose rendering by the Berean translators, is the word on the other side; names spelt alike.
- `worker.js` trains, for each pair of texts and in both directions, IBM Model 1 and then a word-order model (HMM). A word is known by its dictionary form and its grammar, so “of” can be learnt from the genitive and “shall” from the future.
- `combine.py` joins the two directions and asks the other texts: a Douay-Rheims word and a Latin word that go to the same Hebrew word support each other.
- `policy.py` decides which proposals are accepted. Existing links stay unless the new one is clearly better. A Greek article goes with its noun; “of” goes with its genitive.
- `apply.py` writes the links and the Douay-Rheims glosses of the Septuagint words that have no Hebrew behind them.
- `tighten.py` takes back new Latin–Hebrew links that nothing but the aligner supports: a low score, no shared English meaning, and a pair of words not linked elsewhere.
- `doubt.py` puts in the links corrected by hand, ties Vulgate words directly to the Septuagint where the Hebrew does not lead there (`V.lg`), and marks the links with little support (`V.uq`), which the word card calls uncertain.
- `repeats.py` learns from the books read by hand which Vulgate word a Douay-Rheims word belongs to, and repairs the places where one Latin word had the same English word from several parts of its verse. It comes after `doubt.py write`: `repeats.py learn`, then `repeats.py put 0 1` and `repeats.py twins`.
- `hand/` holds the books read by hand, one file each. `doubt.py show RUT` prints a book with every link numbered, for reading; the format of the corrections is explained in `doubt.py`. `doubt.py apply MRK` puts the hand file of one New Testament book into `data/` without the other steps (run `build/text_fixes.js` first).
- `testset/` holds 100 random verses (`test.json`), the number of wrong and missing links found in each (`judged.json`: DL Douay–Vulgate, LH Vulgate–Hebrew or Greek, GH Septuagint–Hebrew) and the links as they were then (`links-as-judged.txt`), so that a later version need only be read where it differs.
- `glosses.py` holds what the last tools share.
