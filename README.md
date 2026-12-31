# Biblia — Catholic Bible Study

A study edition of the whole Bible for Catholic readers, with the books in the Catholic order and the Old and New Testaments kept separate (the **OT / NT** buttons switch between them; **Mass** shows the readings of the day). Its texts are shown side by side and linked word by word:

| Text | What it is | Licence |
|---|---|---|
| **Douay-Rheims** (default) | The Challoner Douay-Rheims, 1899 American edition: the traditional Catholic English Bible, translated from the Vulgate | Public domain |
| **Latin** | The Clementine Vulgate (1592/1598) | Public domain |
| **Hebrew** (Old Testament) | The Westminster Leningrad Codex, with parsing and Strong's numbers from the Berean interlinear tables | Public domain |
| **Greek** (Old Testament) | The Septuagint, in Brenton's edition (1851) of the Sixtine text, which follows Codex Vaticanus; lemmas and parsing from the Morpheus analysis of Swete's Septuagint | Text public domain; analysis CC BY-SA 4.0 |
| **Greek** (New Testament) | The Greek New Testament, base text of the Berean Interlinear, with parsing and Strong's numbers | Public domain |
| **BSB** | The Berean Standard Bible: modern English translated from the Hebrew and Greek, linked word for word to them (it has no deuterocanonical books) | Public domain |

The Revised Standard Version (and the RSV–Catholic Edition) is still under copyright, so it can't be included.

## How to open it

**Online:** <https://biblia-catholica.com/>, hosted on Cloudflare Pages (www.biblia-catholica.com and bibliacatholica.pages.dev forward there). The old address, <https://calebstickney.github.io/biblia/>, is retired: it forwards to the new one, except in a browser that still has notes, bookmarks or flashcards saved there, where a bar explains how to export them and import them on the new site. Keep GitHub Pages turned on, or those readers lose the way to their notes. On a phone, install the app (Android: browser menu → *Install app*; iPhone: Safari → Share → *Add to Home Screen*). Once installed it saves everything on the device in the background (the New Testament first, then the Old), so it then works with no signal.

**From the folder:** Double-click **`index.html`**. It opens in your web browser and needs no installation or internet connection. With an internet connection, nicer fonts are loaded automatically.

Keep the `app` and `data` folders next to `index.html`.

## What it does

- **Click any word** in any language to open the word study panel. It shows:
  - the matching **Hebrew** word (Old Testament), with its lexical form, transliteration, parsing, Strong's definition, and how the KJV and BSB render it
  - the matching **Greek** word, with its lexical form, transliteration, full parsing and definition (Strong's, or Liddell–Scott–Jones for Septuagint words that are not in the New Testament)
  - the matching **Latin** word, with its dictionary form, part of speech, parsing and meaning (from Whitaker's *Words*), plus other possible analyses
  - the matching **English** words in both the Douay-Rheims and the BSB
  - the linked words are highlighted in every column that is showing
- **Book, chapter and verse are always marked.** Each book opens with its title (in English, Hebrew, Greek or Latin, depending on the text), each chapter has a large heading (Chapter 3 / פֶּרֶק ג׳ / ΚΕΦΑΛΑΙΟΝ Γʹ / Caput III), and every verse is numbered. The bar under the toolbar always shows where you are.
- **Reading** mode shows one text. **Parallel** mode shows any combination of the texts, verse by verse.
- **Interlinear** (in Settings) puts an English gloss and the parsing code under every Hebrew, Greek and Latin word.
- **Concordance:** every Hebrew, Greek or Latin word has an "All N verses with …" button that lists each verse of that Testament using that word, in any inflected form.
- **Search** any text of the current Testament. Searches ignore vowel points, accents and Latin spelling variants. You can also search by Strong's number (`H430`, `G26`) or by Hebrew or Greek dictionary form (`אֱלֹהִים`, `ἀγάπη`).
- **Passages** opens a curated list for each Testament: the Creation, the Passover, the Ten Commandments, the messianic prophecies, favourite Psalms, the Benedicite, Tobit and Maccabees; and in the New Testament the Hail Mary verses, the Magnificat, Benedictus and Nunc Dimittis, *Tu es Petrus*, the institution of the Eucharist, the scriptural basis of each sacrament, and Marian passages.
- **Notes and bookmarks:** click a verse number to bookmark it, write a note, or copy it in every text. Notes are saved in your browser, and you can export or import them from the Notes window.
- Light, sepia and dark themes, and an adjustable text size.
- **Challoner’s notes:** the Douay-Rheims book introductions, chapter summaries and notes for both Testaments (marked ‡ after a verse). Can be turned off in Settings.
- **Catena Aurea:** for any verse of the Gospels, open St. Thomas Aquinas’s chain of comments from the Fathers (verse menu, or the word panel), in the Newman translation.
- **Parsing tables:** every Hebrew, Greek and Latin word card has a *Conjugation*, *Declension* or *Inflection table* button. Latin tables are generated in full from Whitaker’s stems and endings. Hebrew and Greek tables show every form of the word that occurs in that Testament.
- **Flashcards:** Hebrew, Septuagint Greek, New Testament Greek or Latin vocabulary, either the words you have clicked while reading or the 100 / 300 / 1000 most frequent words, with spaced repetition. The number of new cards per day is set separately for each language, and “Keep studying” goes on past the daily limit. Each word has one review record whichever deck it is studied in: the 100 / 300 / 1000 decks share it, and so do the two Testaments (Septuagint and New Testament Greek by Strong’s number, Vulgate Old and New Testament Latin by dictionary entry), so a word learned in one deck is not new in another. Progress is saved in the browser and included in the Notes export.
- **Mass readings:** the **Mass** button (beside OT / NT) shows the day’s readings from the Lectionary for Mass, in whichever text you choose or in parallel, with every word clickable as elsewhere. Pick any date, or step a day at a time with ‹ ›. The calendar is the General Roman Calendar with the proper calendar of the United States (Epiphany, Ascension and Corpus Christi on Sundays); it is worked out for any year, and was checked against the USCCB’s liturgical calendars for 2011–2028. Where a memorial has proper readings they replace the weekday’s; where a reading has a longer and shorter form, or a choice, buttons switch between them. Lectionary citations use the New American Bible’s verse numbers; the app converts them to this edition’s and says so when they differ (Psalm titles, Malachi 3:19 = 4:1, the Greek numbering of Sirach). A few days’ Responsorial Psalms are missing from the data and are noted.
- **About:** the About button (☰ → About on a phone) repeats the description from the loading screen, says that the app is a personal project and not an official publication of the Church, explains what is kept on the device (no account, no cookies; visits are counted anonymously by Cloudflare Web Analytics), and links to the sources and licences in Settings.
- **Grammar notes:** on a word card, the grammar terms of the parsing are underlined with dots (Aorist, Middle or Passive, Genitive; Qal, Piel, Consecutive imperfect, construct; ablative, subjunctive, deponent, the declensions and conjugations). Click one for a few sentences explaining it, with an example from Scripture that links to its verse; click it again, or ×, to close the note. The notes are in `app/grammar.js`.
- **Prayers:** the common Catholic and biblical prayers (☰ → Prayers), each in the languages it has been prayed in: the Our Father, the Glory Be and the Jesus Prayer in English, Greek and Latin; the Hail Mary in English, Latin and Greek; the Creeds, the Marian antiphons, the Angelus, the prayers of the Mass and the Te Deum. The prayer page has its own buttons for the language (or, for a prayer that is Scripture, the text) and for setting them side by side; the Bible’s text tabs and Reading/Parallel are hidden there and are not changed by it, and **‹ Back to the Bible** returns to the chapter you were reading. Clicking a Hebrew, Greek or Latin word opens its word-study card (dictionary form, parsing, meaning, every verse that uses it): from the same form in Scripture where there is one, otherwise parsed from Whitaker’s Latin endings or, for the few words found in no Scripture (ὁμοούσιον, Θεοτόκε, consubstantialem…), from a short table in `app/prayers.js`. Each prayer’s note links to its sources in Scripture. The search box at the top of the Prayers window finds prayers by any words of their titles, notes or text, in any language (accents and Latin spelling variants ignored); a match in Latin, Greek or Hebrew opens the prayer in that language. Prayers that are Scripture itself (the Shema, the Priestly Blessing, the Psalms and Canticles, the Magnificat, Benedictus and Nunc Dimittis) are shown straight from the Hebrew, Septuagint, Greek New Testament, Vulgate and English texts. English is given in the traditional public-domain forms (the Nicene Creed as in the 1916 Roman Missal for the laity); the Nicene Creed’s Greek is the text of Constantinople (381). The texts were checked against the Compendium of the Catechism (Latin and English), the Church of England’s 1662 Book of Common Prayer (Te Deum) and the Latin, Greek and English Wikipedia texts of each prayer. Texts are in `app/prayers.js`.
- **Offline:** installable as an app. The installed app saves all the texts, notes, the Catena, the tables and the fonts on the device by itself (about 35 MB to download, 125 MB of space). In a browser tab, books are saved as they are opened; “Save everything for offline use” in Settings saves the rest, and a bar offers it once, from the second day the app is used.
- **Search:** words or a phrase (punctuation ignored) in any text, a Strong’s number, or a reference such as `John 3:16`, `1 Cor 13` or `Ps 23`, which opens the passage. The usual abbreviations and the Douay-Rheims book names work.
- **Fonts:** EB Garamond, Gentium Book Plus and Noto Serif Hebrew are served from `fonts/` (SIL Open Font License, `fonts/OFL.txt`), so no request goes to Google.
- Keyboard: `←` / `→` change chapter, `/` opens search, `Esc` closes panels. The browser’s (or phone’s) Back and Forward step through the chapters, Mass days and prayers you have visited. While a window, a menu or (on a phone) a word card is open, Back closes that first. Tabs, history and bookmarks are named after the page (“John 3 — Biblia”).

## Verse numbers

- **Old Testament:** the books found in the Hebrew Bible follow the Hebrew and English verse numbers, as the Catholic lectionary and modern Catholic Bibles do (Psalm 23 is “The Lord is my shepherd”). The Vulgate and Douay-Rheims number most Psalms one lower; a note under the chapter heading gives their number. Tobit, Judith, Esther, 1–2 Maccabees, Wisdom, Sirach, Baruch and Daniel follow the Vulgate and Douay-Rheims numbering, which includes the parts found only in Greek (Esther 10:4–16:24, Daniel 3:24–90 and chapters 13–14, Baruch 6 = the Letter of Jeremiah).
- **New Testament:** the Greek and English numbering. The Vulgate numbers some verses differently (Mark 8:39 = 9:1, John 6:52 = 6:51b, Matthew 5:4 and 5:5 in the opposite order).
- In every book the build lines the verses of each text up **by content**, not by number, so every Latin, Douay-Rheims and Septuagint verse sits beside the verse it translates, even where the Septuagint orders a book differently (Jeremiah, the end of Exodus, parts of Proverbs and 1 Kings). Where one verse of a text covers two, the second shows a short note instead of text.

## How the word links were made

- **BSB ↔ Hebrew** and **BSB ↔ Greek NT:** taken directly from the Berean interlinear tables, which were made by hand.
- **Vulgate ↔ Hebrew**, **Septuagint ↔ Hebrew**, **Vulgate ↔ Greek** and **Douay-Rheims ↔ Vulgate:** computed with statistical word alignment (IBM Model 1, trained in both directions over each Testament). For alignment each Hebrew word is split into its parts (“and”, “in”, “the”, the word itself, a pronoun ending), since Latin and Greek write those as separate words. Rare words are then matched by comparing the Latin dictionary meaning with the Hebrew or Greek definition.
- **Refined with word order and the dictionaries:** IBM Model 1 ignores word order, so where a verse has two words of like meaning it could join a word to the wrong one (in John 21:15 Peter’s “I love thee” was joined to *diligis* instead of *amo*, so ἀγαπᾷς lit up both “lovest” and “love”). `build/align_links.js` realigns the Douay-Rheims ↔ Vulgate, Vulgate ↔ Greek/Hebrew and Septuagint ↔ Hebrew links with a position-aware HMM aligner trained on the whole Bible (each translation is expected to follow its source’s word order closely; Hebrew words are split into prefixes, word and pronoun ending). Dictionary evidence decides close cases: a link is preferred where the Latin, Greek or English word’s dictionary meaning shares a word with the other word’s gloss, or where two names are spelt alike; and a word whose source has no counterpart (Luke 1:28 *benedicta tu in mulieribus*, not in the Greek critical text) is left unlinked rather than forced onto a neighbour. The earlier link is kept wherever the word statistics clearly prefer it.
- **Audited:** `build/audit_links.js` checks every verse for three clear-cut faults and repairs them: a name joined to a word that is not that name while the verse has the name; a Douay-Rheims content word left unlinked with one dictionary-confirmed Latin partner where the word order expects it; and an unconfirmed link with a confirmed partner nearer its place (the last two for Douay-Rheims ↔ Vulgate only; the Hebrew and Greek glosses cover too much for them to be safe). Each kind of repair was hand-checked on random samples before it was applied.
- **Verses:** in thirteen passages the Latin source divides verses differently from the Douay-Rheims, and the build had put the Latin one verse early or late (1 Thessalonians 4:12–18, 2 Thessalonians 2:11–17, Judith 4:5–17, Sirach 29:16–35, Tobit 7:3–8, Isaiah 45:23–25, Genesis 5:31–32, Psalms 16:10–11, 39:10–11 and 126:5–6, John 11:56–57, Acts 8:7–9, 2 Corinthians 1:23–24). They were found by checking every verse’s Douay-Rheims against its own and its neighbours’ Latin, and `build/fix_verses.js` puts each Latin verse back where it belongs (the same words in the same order, only redistributed) before those verses are relinked.
- **Order of the link tools after a rebuild:** `align_links.js` (dra, lat, lxx), `audit_links.js` (dra, lat, lxx), `fix_verses.js`, then `align_links.js` dra and lat again with the list of moved verses it writes and a strictness of 0.01.
- The Septuagint's Greek has no parsing of its own here: each word takes the lemma and parsing of the same form in Swete's Septuagint (the same Codex Vaticanus tradition), as analysed by Morpheus, or of the same form in the New Testament.
- **Retrained with all the texts together (December 2026):** `build/links/` trains a new aligner on every pair of texts, in both directions. It knows each word’s grammar as well as its dictionary form (so “of” goes with a Latin genitive), takes the Berean translators’ own links as evidence, and lets the texts confirm each other: a Douay-Rheims word and a Latin word that lead to the same Hebrew word support each other. About 148,000 links were added, moved or removed. Where the Berean translation uses the same English word and so can judge, the share of Douay-Rheims words that reach the right Greek or Hebrew word rose from 89% to 93% in the New Testament and from 86% to 89% in the Old. Only confident changes were accepted; small random samples (about a dozen of each kind) were read by hand and the rules tightened: roughly nine in ten changes were right for most kinds, but only about three in four newly added Septuagint–Hebrew links. The newly added Latin–Hebrew links were weaker still, so `tighten.py` then took back 3,954 of the 9,452 that nothing but the aligner supported; of 60 kept ones read by hand, about 55 were right (some of those taken back, perhaps a quarter, were right too). How to run it: `build/links/README.md`.
- **Vulgate ↔ Septuagint directly:** the two used to meet only through the Hebrew. Where that way shows no Greek word, `build/links/doubt.py` now ties the Vulgate word to the Septuagint itself: about 10,600 words, 4,000 of them marked uncertain. In samples read by hand all 26 of the confident ones and about 21 of 26 of the uncertain ones were acceptable.
- **Uncertain links are marked:** a link the aligner scores under .3 (about one in nine) carries the note “Uncertain link” on the word card. In the 100 test verses of `build/links/testset/`, which were also used to choose that limit, about one in three marked links was wrong, and about one in sixty of the others; the note covers about four in five of the wrong links. In the freely translated book of Ruth, read more strictly, about three in four marked links and one in twenty of the others were changed.
- **Ruth was read link by link** by Claude, the AI that built these tools, not by a scholar: all 85 verses, with about 1,160 links added, moved or taken away. The corrections are in `build/links/hand/RUT.txt`, and a rebuild puts them back.
- **Mark, every link:** Claude also read every Douay-Rheims–Vulgate and Vulgate–Greek link of Mark (678 verses) and corrected them by one set of rules: a helping word (“he”, “shall”, “had”) goes with its Latin verb, “of” and “to” with their noun, “his” with *ejus* or *suus*, and a word with nothing behind it is left unlinked. About 3,010 of some 25,200 words were given a new link, or none: 1,597 of the 2,113 links marked uncertain, and 1,418 words that had no mark. No link in Mark is marked uncertain now, but this is one AI’s reading, not a scholar’s. The BSB–Greek links are the Berean translators’ own; they were checked against the Berean glosses and left as they were. The corrections are in `build/links/hand/MRK.txt`; after a rebuild, `python3 build/links/doubt.py apply MRK` puts them back.
- **Matthew, every link:** the same was done for Matthew (1,071 verses) by the same rules. About 4,420 of some 39,850 words were given a new link, or none: 2,367 of the 3,148 links marked uncertain, and 2,053 words that had no mark. The Douay-Rheims words with a Vulgate link went from 87.9% to 91.3%; the Vulgate words with a Greek link from 97.8% to 96.9%, since links to unrelated Greek words were taken away. As a test, the English words that the Douay-Rheims and the BSB share in a verse were followed to the Greek: 4,642 of 4,767 reach the same Greek word, and the other 125 were read and explained by different wording. Six Douay-Rheims misprints and one in the Vulgate (25:42 *desistis* for *dedistis*) were corrected in `build/text_fixes.js`. The corrections are in `build/links/hand/MAT.txt` (`python3 build/links/doubt.py apply MAT`).
- **Luke, every link:** the same was done for Luke (1,151 verses) by the same rules. About 5,470 of some 43,600 words were given a new link, or none: 3,084 of the 4,018 links marked uncertain, and 2,389 words that had no mark. The Douay-Rheims words with a Vulgate link went from 88.0% to 91.5%; the Vulgate words with a Greek link from 97.4% to 95.7%, since links to unrelated Greek words were taken away. In the test with the BSB, 4,698 of 4,817 shared words reach the same Greek word; the other 119 were looked through and come from different wording. The Douay-Rheims text was compared with drbo.org: eleven misprints were corrected, and four in the Vulgate (3:1, 3:27, 8:2, 8:40). The corrections are in `build/links/hand/LUK.txt`.
- **John, every link:** the same was done for John (879 verses) by the same rules. About 1,630 of some 33,250 words were given a new link, or none: 752 of the 1,300 links marked uncertain, and 878 words that had no mark. The Douay-Rheims words with a Vulgate link went from 91.4% to 92.8%; the Vulgate words with a Greek link from 98.4% to 97.5%. In the test with the BSB, 3,718 of 3,805 shared words reach the same Greek word; the other 87 were looked through and come from different wording. The Douay-Rheims text was compared with drbo.org: seven misprints were corrected, among them a missing sentence in 15:9 (“Abide in my love”), and three in the Vulgate (6:10, 10:3, 15:4). About 120 Vulgate words that can belong to several dictionary entries were given the right one (*opera* “works”, not “care”; *peccato* “sin”, the noun). The corrections are in `build/links/hand/JHN.txt`.
- **Acts, every link:** the same was done for the Acts of the Apostles (1,007 verses) by the same rules. About 3,740 of some 40,800 words were given a new link, or none: 1,706 of the 2,671 links marked uncertain, and 2,032 words that had no mark. The Douay-Rheims words with a Vulgate link went from 86.8% to 90.1%; the Vulgate words with a Greek link from 96.8% to 95.9%. In the test with the BSB, 4,792 of 4,920 shared words reach the same Greek word; the other 128 were looked through. In some places the Vulgate and the Greek divide the verses differently (7:55–56, 13:38–39, 19:40–41, 24:18–19), and a word whose Greek stands in the next verse is left unlinked. The Douay-Rheims text was compared with drbo.org: seven misprints were corrected, and one in the Vulgate (2:9). About 170 Vulgate words that can belong to several dictionary entries were given the right one (*optime* “most excellent”, not “very well”), and *Æneas* (9:33–34) is now a name, not a bronze pot. The corrections are in `build/links/hand/ACT.txt`.
- **Romans, every link:** the same was done for the Epistle to the Romans (433 verses) by the same rules. 1,383 of some 16,050 words were given a new link, or none: 577 of the 979 links marked uncertain, and 806 words that had no mark. The Douay-Rheims words with a Vulgate link went from 88.0% to 90.3%; the Vulgate words with a Greek link from 97.4% to 95.7%. In the test with the BSB, 1,802 of 1,864 shared words reach the same Greek word; the other 62 were looked through. Where the two divide the verses differently (3:3–6, 3:25–26, 5:8–9, 7:9–10, 16:10–11) a word whose Greek stands in the next verse is left unlinked, and 16:24 has no Greek in this edition. One misprint in the Douay-Rheims text (9:8 “buy” for “but”) and two in the Vulgate (13:7 *tribulatum* for *tributum*, 13:9 *adultabis* for *adulterabis*) were corrected. About 120 Vulgate words that can belong to several dictionary entries were given the right one, and six people greeted or named in chapter 16 are now names (*Urbanus* was “city wit”, *Tertius* “third”). A last look at Latin words left without an English word also found four links to put right in Matthew 11:23, Mark 14:24 and 14:68 and John 13:14. The corrections are in `build/links/hand/ROM.txt`.
- **1 and 2 Corinthians, every link:** the same was done for both Epistles to the Corinthians (437 and 257 verses) by the same rules. In 1 Corinthians 1,411 of some 15,880 words were given a new link, or none: 563 of the 976 links marked uncertain, and 848 words that had no mark; in 2 Corinthians 956 of some 10,280 words: 397 of 663 marked, and 559 unmarked. The Douay-Rheims words with a Vulgate link went from 87.0% to 90.6% and from 88.9% to 92.0%; the Vulgate words with a Greek link from 97.0% to 95.0% and from 96.8% to 94.9%, since a word with no Greek behind it is now left unlinked. In the test with the BSB, 1,594 of 1,654 and 879 of 915 shared words reach the same Greek word; the others were looked through. Where the two divide the verses differently (among them 1 Cor 3:2–5, 6:9–10, 7:33–34, 15:26–27; 2 Cor 6:8–9, 8:14–15, 10:4–5) a word whose Greek stands in the next verse is left unlinked. Five misprints in the Douay-Rheims text (1 Cor 2:10 “this” for “his”, 3:8 “ate” for “are”, 3:22 “some” for “come”, 13:12 “I know I part”; 2 Cor 7:12 “that I did the wrong”) and one in the Vulgate (2 Cor 1:24 *vestæ* for *vestræ*) were corrected. 146 Vulgate words that can be read as more than one dictionary entry were given the right one, and eighteen words and six names that had no entry were given one.
- **Galatians to Jude, every link:** the same was done for the other eighteen Epistles (1,640 verses) by the same rules, so that every link of the Gospels, Acts and the Epistles has been read. Of some 60,120 words 4,847 were given a new link, or none: 2,107 of the 3,489 links marked uncertain, and 2,740 words that had no mark. The Douay-Rheims words with a Vulgate link went from 87.6% to 90.8%; the Vulgate words with a Greek link from 97.2% to 95.4%, since a word with no Greek behind it is now left unlinked. In the test with the BSB, 7,012 of 7,203 shared words reach the same Greek word; the others were looked through. Seven misprints in the Douay-Rheims text (Gal 5:26 “on another”, Eph 1:12 “hoped Christ”, 6:12 “power” for “powers”, Phil 1:20 “wither” for “whether”, 3:12 “has” for “had”, Col 4:10 “Barnabus”, Heb 11:38 “caved” for “caves”) and four in the Vulgate (Col 1:24 *passionem* for *passionum*, 1 Thess 4:11 *opera* for *operam*, 1 Tim 2:9 *margaritas* for *margaritis*, 2 Tim 2:2 *erant* for *erunt*) were corrected. The Latin was compared with a second edition, since the usual one shares the misprints of the source. 435 Vulgate words that can be read as more than one dictionary entry were given the right one; the adjective *prior* was missing and was added, also for the books read before; and about ninety words and names that had no entry were given one.
- **The Apocalypse, every link:** the same was done for the Apocalypse (404 verses), so that every link of the New Testament has been read. Of its 20,522 words 1,134 were given a new link, or none: 561 of the 912 links marked uncertain, and 573 words that had no mark. The Douay-Rheims words with a Vulgate link went from 87.0% to 88.2%; the Vulgate words with a Greek link from 97.8% to 96.5%. In the test with the BSB, 2,823 of 2,880 shared words reach the same Greek word; the others were looked through. One misprint in the Douay-Rheims text was corrected (17:2 “whine” for “wine”); the Latin, compared with a second edition, had none. 128 Vulgate words were given the right one of several dictionary entries; *post*, which had the sense of the adverb in 87 places of nine other books, has that of the preposition; and 32 words and names that had no entry were given one, among them Joseph, Sion and Simeon in the Gospels.
- **Genesis, every link:** Genesis (1,533 verses) is the first long book of the Old Testament read this way; before, only the uncertain links of chapters 1–11 had been. Here three sets of links were read: Douay-Rheims–Vulgate, Vulgate–Hebrew and Septuagint–Hebrew, with the direct Vulgate–Septuagint links where the Hebrew does not lead there. Of its 94,542 words 10,117 were given a new link, or none: 4,155 of the 7,160 links marked uncertain, and 5,962 words that had no mark. The Douay-Rheims words with a Vulgate link went from 87.1% to 90.3%, the Vulgate words with a Hebrew link from 91.7% to 92.5%, the Septuagint words with one from 93.4% to 94.4%. In the test with the BSB, 6,065 of 6,457 shared words reach the same Hebrew word; the others were looked through, and most come from a Berean gloss that stands under a neighbouring Hebrew word. The Douay-Rheims text, compared with drbo.org, had no misprints; one was corrected in the Vulgate (33:15 *socri* for *socii*) and one in the Septuagint (43:20 κατέβηεν for κατέβημεν). 758 Vulgate words were given the right one of several dictionary entries, and 363 names and 16 other words without a proper entry were given one, the names with their modern spelling. Another 55 Septuagint words had scanning mistakes (ἐτιδών for ἐπιδών, γἱοὶ for υἱοὶ), or a spelling the dictionary list did not know (ὥρκισέ με, λήψομαι), and so mostly no dictionary entry; they were put right (`GREEK_FIX` in `build/text_fixes.js`).
- **Exodus, every link:** Exodus (1,213 verses) was read in the same way as Genesis. Of its 75,594 words 9,320 were given a new link, or none: 3,972 of the 6,502 links marked uncertain, and 5,348 words that had no mark. The Douay-Rheims words with a Vulgate link went from 84.6% to 87.7%, the Vulgate words with a Hebrew link from 92.0% to 92.9%; the Septuagint words with one went from 91.9% to 90.8%, because its text of the tabernacle chapters (36–40) often has no Hebrew behind it and guessed links there were taken out. In the test with the BSB, 5,110 of 5,383 shared words reach the same Hebrew word; the others were looked through, and most come from a Berean gloss that stands under a neighbouring Hebrew word. Misprints of the sources were corrected: 27 in the Douay-Rheims text (compared with drbo.org; for example 17:5 *God before* for *Go before*), two in the Vulgate (29:17 *frustra* for *frusta*, 30:6 *arcum* for *arcam*) and 35 in the Septuagint. 560 Vulgate words were given the right one of several dictionary entries, and 50 names and 21 other words without a proper entry were given one.
- **Leviticus, every link:** Leviticus (859 verses) was read in the same way as Exodus. Of its 54,639 words 7,045 were given a new link, or none: 3,086 of the 4,953 links marked uncertain, and 3,959 words that had no mark. The Douay-Rheims words with a Vulgate link went from 82.8% to 85.8%; the Vulgate words with a Hebrew link went from 90.5% to 87.1% and the Septuagint words from 94.5% to 94.1%, because the Vulgate shortens the laws freely and guessed links on words with no Hebrew behind them were taken out. In the test with the BSB, 3,168 of 3,399 shared words reach the same Hebrew word; the others were looked through, and most come from a Berean gloss that stands under a neighbouring Hebrew word. Misprints of the sources were corrected: 43 in the Douay-Rheims text (compared with drbo.org; for example 23:11 *shed* for *sheaf*, 14:21 *hour* for *flour*; four of them stand on drbo.org too and were judged from the Vulgate: 13:51 *is grown*, 24:2 and 24:7 *clearest*, 27:11 *any man*) and 42 in the Septuagint. 489 Vulgate words were given the right one of several dictionary entries, and 3 names and 13 other words without a proper entry were given one.
- **Capitals in the interlinear:** the English under a Latin word is copied from the Douay-Rheims sentence, so *autem*, second in its clause, read “And”. A capital that only opens a sentence is now printed small under a Latin word written small (about 17,000 places, `smallCaps` in `app/app.js`); names, titles, “O” and “I” keep theirs.
- **Repeated English words:** in every book, one Latin word was often given the same English word from several parts of its verse, so that the interlinear read “et: And And and”. A model trained on the books read by hand (`build/links/repeats.py`) gave about 69,000 Douay-Rheims words in 69 books a better link; the repeats fell from about 55,000 words to 5,400, and those left are shown once. On books it had not seen, it raised the words rightly linked from 82.9% to 94.3% in Mark and from 77.2% to 85.3% in Ruth; Genesis 1–11, already read by hand under looser rules, hardly changed. The changes in the other books were sampled, not read: of 60 taken at random about 55 were right, one was worse than before, and the rest had been wrong before too.
- Most of these links are machine-made. They are reliable for most words, but an occasional link may be wrong, marked or not.
- The Vulgate and the Septuagint sometimes follow a different text from the Hebrew or the modern Greek New Testament, or translate freely. In such places a word may have no counterpart, and the app says so.

## Rebuilding the data (optional)

The `build/` folder holds the Perl scripts that produced `data/`. To rebuild, put the source files in one folder and run (the New Testament first, since the Old Testament numbering continues after it):

```
perl build/build.pl <source-folder> data
perl build/build_ot.pl <source-folder> data
```

The Open Scriptures edition of Strong’s Greek dictionary drops every Greek word that has no Strong’s number of its own (“perhaps from (much)” for “perhaps from ἄγαν (much)”) and prints Hebrew references as Greek ones; put the MorphGNT edition (`strongsgreek.xml`, <https://github.com/morphgnt/strongs-dictionary-xml>) in the source folder and `build/strongs_fill.pm` restores them, changing an entry only where the two editions otherwise agree word for word. Spelling mistakes in the source dictionaries are corrected by the table in `build/typos.pm`, which both scripts apply to the lexicon files they write; add new corrections there rather than editing `data/` by hand.

After the books and dictionaries are built and linked, run this from the app folder. It chooses the right dictionary entry for each Vulgate word (*Paulus* the Apostle, not *paulus* “little”), using the Douay-Rheims words linked to it, adds common words Whitaker's list lacks (numbers, *quidam*, *quicumque*…), and rebuilds the Latin concordances. Running it again changes nothing more:

```
osascript -l JavaScript build/latin_senses.js        # add "dry" to see the changes without writing them
```

Then put right the typing mistakes in the Douay-Rheims source (“Buy my held” for “Buy my field”, Jeremiah 32:8), keeping their links to the Vulgate, and the scanning mistakes in Challoner’s notes and the Catena Aurea (“C leo patra”, “tberefore”); add new ones to the lists in the script:

```
osascript -l JavaScript build/text_fixes.js          # add "dry" to see the changes without writing them
```

The notes and the Catena have their own scripts:

```
perl build/challoner.pl <1581-0.txt> data
perl build/catena.pl <folder with CAMatthew.htm, CAMark.htm, CALuke.htm, CAJohn.htm> data
```

After rebuilding anything in `data/`, change `DATA_CACHE` in both `sw.js` and `app/app.js` (and `SHELL_CACHE` in `sw.js` if `lexicon.js` or `books_ot.js` changed), so installed copies fetch the new files.

The Mass readings (`data/lectionary.js`) are built from the USCCB’s yearly liturgical calendars (<https://www.usccb.org/resources/2011cal.pdf> … `2028cal.pdf`) and, for the Responsorial Psalms, the daily readings of <https://github.com/cpbjr/catholic-readings-api> and the Sunday tables of <https://github.com/asachs01/lectio-api> (both MIT). From the folder holding the PDFs and those two repositories:

```
for y in 2011 … 2028; do osascript -l JavaScript build/lectionary/pdftext.js ${y}cal.pdf > $y.txt; done
perl build/lectionary/parse_cal.pl 20??.txt > days.tsv          # one line per day (later calendars win where years overlap)
perl -F'\t' -lane '$h{$F[0]}=$_; END { print $h{$_} for sort keys %h }' days.tsv > days1.tsv
perl build/lectionary/parse_days.pl days1.tsv > days.jsonl       # celebration, rank, Masses and readings with Lectionary numbers
perl build/lectionary/build_lect.pl days.jsonl catholic-readings-api/readings data expected.json lectio-api/src/data
osascript -l JavaScript build/lectionary/corrections.js                 # known mistakes in the source citations, put right
```

`pdftext.js` uses macOS's PDFKit. `expected.json` lists each day's Lectionary numbers, for checking `app/mass.js` against the calendars.

The source files are:

- `bsb_tables.tsv`, from <https://bereanbible.com/bsb_tables.tsv>
- the Vulgate, from <https://ebible.org/Scriptures/latVUC_vpl.zip>, unzipped into `vuc/`
- the Douay-Rheims, from <https://ebible.org/Scriptures/engDRA_vpl.zip>, unzipped into `dra/`
- `brenton_grc.txt`, the Greek Septuagint (`grcbrent_vpl.txt` in <https://ebible.org/Scriptures/grcbrent_vpl.zip>)
- `brenton_eng.txt`, Brenton's English Septuagint (`eng-Brenton_vpl.txt` in <https://ebible.org/Scriptures/eng-Brenton_vpl.zip>), used only to match Septuagint verses to the other texts
- `morpheus/`, the `data/morph-morpheus` folder of <https://github.com/QuantForgeSoftware/lxx>
- `lsj/`, the LSJ XML files from <https://github.com/PerseusDL/lexica> (`CTS_XML_TEI/perseus/pdllex/grc/lsj`)
- `strongs-greek-dictionary.js` and `strongs-hebrew-dictionary.js`, from <https://github.com/openscriptures/strongs>
- `DICTLINE.GEN`, `INFLECTS.LAT`, `UNIQUES.LAT` and `ADDONS.LAT`, from <https://github.com/mk270/whitakers-words>
- `1581-0.txt` (Douay-Rheims with Challoner’s notes), Project Gutenberg ebook #1581
- `CAMatthew.htm`, `CAMark.htm`, `CALuke.htm`, `CAJohn.htm`, from <https://isidore.co/aquinas/english/>

## Checks before each release

Every push publishes the site, so the release checks run before each push. They need macOS (they use the built-in
`osascript` and `ruby`) and Google Chrome.

```sh
build/check.sh           # everything, sampling chapters and Mass days (about 4 minutes)
build/check.sh --full    # every chapter of every book and a year of Mass readings (longer)
build/check.sh --fast    # no browser: about 30 seconds
```

- **Syntax** (`build/checks/syntax.js`): every script parses.
- **Data integrity** (`build/checks/data_integrity.js`): in every verse, every word link points at a word that exists,
  and the links kept in both directions agree.
- **Mass readings** (`build/checks/readings.js`): every citation in the Lectionary is found in this edition by the
  app's own code, with no part lost and no Responsorial Psalm cut short.
- **Grammar notes** (`build/checks/grammar.js`): every term in `app/grammar.js` has a note, and every note's example
  is real: its verse exists, the quoted words are in it, and one of them is parsed with the term the note explains.
- **Word links** (`build/checks/word_links.js`): links verified by hand still hold, so a rebuild cannot undo them.
- **Offline copy** (`build/checks/offline.js`): the files `sw.js` saves exist and its cache names match the app's.
- **Release bookkeeping**: if the app's files changed since the last push, `SHELL_CACHE` in `sw.js` must be raised.
  If data files changed, `sw.js` needs a new `DATA_REFRESH` entry naming them. Otherwise installed copies keep the old
  files.
- **App self-test** (`build/selftest.html`, run in a hidden Chrome window): drives the real app through the following
  and fails on a script error, a timeout, or text a reader should never see ("undefined", HTML shown as text, "Could
  not load"):
  - every book: its chapters, every text, Parallel and word cards;
  - search, the word-card buttons, verse options, notes and bookmarks, and flashcards;
  - every prayer in every language;
  - Mass days, Back/Forward, and settings;
  - the phone layout.

  The app runs with `?selftest`, so it keeps its saved data apart from a reader's. To watch it run, serve the folder
  (`ruby -run -e httpd . -p 8790`) and open `http://localhost:8790/build/selftest.html`.

To run them automatically before every `git push` (and refuse the push if one fails), enable the hook once per clone:

```sh
git config core.hooksPath build/hooks
```

`git push --no-verify` skips them in an emergency.

## Credits

- Berean Standard Bible and Berean Interlinear tables (Hebrew and Greek): Berean Bible / Bible Hub (public domain)
- Clementine Vulgate, Douay-Rheims and Brenton Septuagint texts: eBible.org (public domain)
- Septuagint lemmas and parsing: QuantForge *lxx* (Swete's Septuagint, First1KGreek transcription, analysed with Morpheus), CC BY-SA 4.0
- Liddell–Scott–Jones Greek–English Lexicon: Perseus Digital Library, CC BY-SA 4.0
- Strong's Hebrew and Greek Dictionaries: Open Scriptures, CC BY-SA
- Latin dictionary and inflection data: William Whitaker's *WORDS*
- Challoner’s notes: from the Project Gutenberg Douay-Rheims (public domain)
- Mass readings: Lectionary citations from the USCCB liturgical calendars (Lectionary for Mass, second typical edition, USA); Responsorial Psalm citations from catholic-readings-api (MIT) and lectio-api (MIT)
- Catena Aurea: St. Thomas Aquinas, translated under John Henry Newman (Oxford, 1841–45; public domain), text from isidore.co

The data files derived from CC BY-SA sources (`data/lexicon.js`, `data/lexicon_ot.js`, `data/book_*.js` for the Septuagint parsing, `data/paradigms*.js`) are shared under the same licence.
