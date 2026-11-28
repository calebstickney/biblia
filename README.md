# Novum Testamentum — Study Edition

A New Testament study app for Catholic readers. It shows four texts side by side, all linked word by word:

| Text | What it is | Licence |
|---|---|---|
| **Douay-Rheims** (default) | The Challoner Douay-Rheims, 1899 American edition: the traditional Catholic English Bible, translated from the Vulgate | Public domain |
| **Latin** | The Clementine Vulgate (1592/1598) | Public domain |
| **Greek** | The Greek New Testament, base text of the Berean Interlinear, with parsing and Strong's numbers | Public domain |
| **BSB** | The Berean Standard Bible: modern English translated from the Greek, linked word for word to it | Public domain |

The Revised Standard Version (and the RSV–Catholic Edition) is still under copyright, so it can't be included.

## How to open it

**Online:** <https://calebstickney.github.io/new-testament-study/>. On a phone, install it (Android: browser menu → *Install app*; iPhone: Safari → Share → *Add to Home Screen*). The first visit saves everything on the device, so it then works with no signal.

**From the folder:** Double-click **`index.html`**. It opens in your web browser and needs no installation or internet connection. With an internet connection, nicer fonts are loaded automatically.

Keep the `app` and `data` folders next to `index.html`.

## What it does

- **Click any word** in any language to open the word study panel. It shows:
  - the matching **Greek** word, with its lexical form, transliteration, full parsing, Strong's definition, and how the KJV and BSB render it
  - the matching **Latin** word, with its dictionary form, part of speech, parsing and meaning (from Whitaker's *Words*), plus other possible analyses
  - the matching **English** words in both the Douay-Rheims and the BSB
  - the linked words are highlighted in every column that is showing
- **Book, chapter and verse are always marked.** Each book opens with its title (in English, Greek or Latin, depending on the text), each chapter has a large heading (Chapter 3 / ΚΕΦΑΛΑΙΟΝ Γʹ / Caput III), and every verse is numbered. The bar under the toolbar always shows where you are.
- **Reading** mode shows one text. **Parallel** mode shows any combination of the four texts, verse by verse.
- **Interlinear** (in Settings) puts an English gloss and the parsing code under every Greek and Latin word.
- **Concordance:** every Greek or Latin word has an "All N verses with …" button that lists each verse using that word, in any inflected form.
- **Search** any of the four texts. Searches ignore accents and Latin spelling variants. You can also search by Strong's number (`G26`) or by Greek lexical form (`ἀγάπη`).
- **Passages** opens a curated list, including the Hail Mary verses, the Magnificat, Benedictus and Nunc Dimittis, *Tu es Petrus*, the institution of the Eucharist, the scriptural basis of each sacrament, and Marian passages.
- **Notes and bookmarks:** click a verse number to bookmark it, write a note, or copy it in all four texts. Notes are saved in your browser, and you can export or import them from the Notes window.
- Light, sepia and dark themes, and an adjustable text size.
- **Challoner’s notes:** the Douay-Rheims book introductions, chapter summaries and notes (marked ‡ after a verse). Can be turned off in Settings.
- **Catena Aurea:** for any verse of the Gospels, open St. Thomas Aquinas’s chain of comments from the Fathers (verse menu, or the word panel), in the Newman translation.
- **Parsing tables:** every Greek and Latin word card has a *Conjugation table* or *Declension table* button. Latin tables are generated in full from Whitaker’s stems and endings. Greek tables show every form of the word that occurs in the New Testament.
- **Flashcards:** Greek or Latin vocabulary, either the words you have clicked while reading or the 100 / 300 / 1000 most frequent words, with spaced repetition. Progress is saved in the browser and included in the Notes export.
- **Mass readings:** opens today’s readings on the USCCB site (needs a connection).
- **Offline:** installable as an app. All texts, notes, the Catena and the tables are saved on the device after the first visit.
- Keyboard: `←` / `→` change chapter, `/` opens search, `Esc` closes panels.

## How the word links were made

- **BSB ↔ Greek:** taken directly from the Berean interlinear tables, which were made by hand.
- **Verse numbering:** the Vulgate (and the Douay-Rheims) number some verses differently from the Greek and English Bibles, for example Mark 8:39 = 9:1, John 6:52 = 6:51b, and Matthew 5:4 and 5:5 in the opposite order. The build lines the verses up by content, so every Latin and Douay-Rheims verse sits beside the Greek it translates. Where one Vulgate verse covers two Greek verses, the second shows a short note instead of text.
- **Vulgate ↔ Greek** and **Douay-Rheims ↔ Vulgate:** computed with statistical word alignment (IBM Model 1, trained in both directions over the whole New Testament). Rare words are then matched by comparing the Latin dictionary meaning with the Greek definition. About 91% of Latin words are linked to a Greek word.
- These links are machine-made. They are reliable for most words, but an occasional link may be wrong.
- The Vulgate sometimes follows a different manuscript tradition from the modern Greek text. Luke 1:28, "blessed art thou among women", is one example. In such places the Latin and Douay-Rheims words have no Greek counterpart, and the app says so.

## Rebuilding the data (optional)

The `build/` folder holds the Perl scripts that produced `data/`. To rebuild, put the source files in one folder and run:

```
perl build/build.pl <source-folder> data
```

The notes and the Catena have their own scripts:

```
perl build/challoner.pl <1581-0.txt> data
perl build/catena.pl <folder with CAMatthew.htm, CAMark.htm, CALuke.htm, CAJohn.htm> data
```

After rebuilding anything in `data/`, change `DATA_CACHE` in both `sw.js` and `app/app.js` (and `SHELL_CACHE` in `sw.js` if `lexicon.js` changed), so installed copies fetch the new files.

The source files are:

- `bsb_tables.tsv`, from <https://bereanbible.com/bsb_tables.tsv>
- the Vulgate, from <https://ebible.org/Scriptures/latVUC_vpl.zip>, unzipped into `vuc/`
- the Douay-Rheims, from <https://ebible.org/Scriptures/engDRA_vpl.zip>, unzipped into `dra/`
- `strongs-greek-dictionary.js`, from <https://github.com/openscriptures/strongs>
- `DICTLINE.GEN`, `INFLECTS.LAT` and `UNIQUES.LAT`, from <https://github.com/mk270/whitakers-words>
- `1581-0.txt` (Douay-Rheims with Challoner’s notes), Project Gutenberg ebook #1581
- `CAMatthew.htm`, `CAMark.htm`, `CALuke.htm`, `CAJohn.htm`, from <https://isidore.co/aquinas/english/>

## Credits

- Berean Standard Bible and Berean Interlinear tables: Berean Bible / Bible Hub (public domain)
- Clementine Vulgate and Douay-Rheims texts: eBible.org (public domain)
- Strong's Greek Dictionary: Open Scriptures, CC BY-SA
- Latin dictionary and inflection data: William Whitaker's *WORDS*
- Challoner’s notes: from the Project Gutenberg Douay-Rheims (public domain)
- Catena Aurea: St. Thomas Aquinas, translated under John Henry Newman (Oxford, 1841–45; public domain), text from isidore.co
