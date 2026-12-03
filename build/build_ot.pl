#!/usr/bin/perl
# Builds the Old Testament data files (run after build.pl, which writes the New Testament).
#
#   perl build/build_ot.pl <source-dir> <output-dir>
#
# <source-dir> must contain:
#   bsb_tables.tsv                  Berean Standard Bible + Berean Interlinear tables: Hebrew/Aramaic text
#                                   (Westminster Leningrad Codex) with Strong's numbers, parsing and BSB English
#   vuc/latVUC_vpl.txt              Clementine Vulgate        https://ebible.org/Scriptures/latVUC_vpl.zip
#   dra/engDRA_vpl.txt              Douay-Rheims (Challoner)  https://ebible.org/Scriptures/engDRA_vpl.zip
#   brenton_grc.txt                 Greek Septuagint (Brenton's edition of the Sixtine text, public domain)
#                                   https://ebible.org/Scriptures/grcbrent_vpl.zip
#   brenton_eng.txt                 Brenton's English Septuagint (used only to match Greek verses to the others)
#                                   https://ebible.org/Scriptures/eng-Brenton_vpl.zip
#   morpheus/*.txt                  Swete's Septuagint with Morpheus lemmas and parsing (CC BY-SA 4.0)
#                                   https://github.com/QuantForgeSoftware/lxx (data/morph-morpheus)
#   lsj/*.xml                       Liddell-Scott-Jones Greek lexicon (Perseus, CC BY-SA 4.0)
#                                   https://github.com/PerseusDL/lexica (CTS_XML_TEI/perseus/pdllex/grc/lsj)
#   strongs-greek-dictionary.js, strongs-hebrew-dictionary.js   (Open Scriptures, CC BY-SA)
#   strongsgreek.xml                Strong's Greek, MorphGNT edition, to restore words the Open Scriptures edition drops
#                                   https://github.com/morphgnt/strongs-dictionary-xml
#   DICTLINE.GEN INFLECTS.LAT UNIQUES.LAT ADDONS.LAT              William Whitaker's WORDS
#
# Every Old Testament verse gets one global number after the New Testament's (the app numbers
# the NT first so New Testament links, notes and flashcards made before the OT existed keep working).
use strict;
use warnings;
use utf8;
use FindBin;
use lib $FindBin::Bin;
use JSON::PP;
use Unicode::Normalize;
require "$FindBin::Bin/latin_morph.pm";
require "$FindBin::Bin/typos.pm";
require "$FindBin::Bin/strongs_fill.pm";

binmode STDOUT, ':utf8';
binmode STDERR, ':utf8';
# The BSB tables write "vvv" for a word left untranslated; treat it like "-" (shown as an en dash, left out of renderings).
sub bsb_eng { my ($e) = @_; return $e unless defined $e && $e =~ /\bvvv\b/; $e =~ s/\s*\bvvv\b//; $e =~ /\S/ ? $e : q(-) }

my ($SRC, $OUT) = @ARGV;
die "usage: build_ot.pl <source-dir> <output-dir>\n" unless $SRC && $OUT;
my $json = JSON::PP->new->utf8->canonical;

# ---------------------------------------------------------------- books (Catholic order)
# kind: H = Hebrew Bible book, built on the Hebrew/BSB verse numbering;
#       V = Esther and Daniel, built on the Vulgate numbering (the Greek additions are part of the book);
#       D = deuterocanonical book (no Hebrew), built on the Vulgate numbering.
my @BOOKS = (
 # code  name             kind vulg  bsb name         Septuagint sources           Douay-Rheims title / Latin / Greek / Hebrew
 ['GEN','Genesis',        'H','GEN','Genesis',        [['GEN']], 'The Book of Genesis', 'Liber Genesis', 'ΓΕΝΕΣΙΣ', 'בְּרֵאשִׁית'],
 ['EXO','Exodus',         'H','EXO','Exodus',         [['EXO']], 'The Book of Exodus', 'Liber Exodus', 'ΕΞΟΔΟΣ', 'שְׁמוֹת'],
 ['LEV','Leviticus',      'H','LEV','Leviticus',      [['LEV']], 'The Book of Leviticus', 'Liber Leviticus', 'ΛΕΥΙΤΙΚΟΝ', 'וַיִּקְרָא'],
 ['NUM','Numbers',        'H','NUM','Numbers',        [['NUM']], 'The Book of Numbers', 'Liber Numeri', 'ΑΡΙΘΜΟΙ', 'בְּמִדְבַּר'],
 ['DEU','Deuteronomy',    'H','DEU','Deuteronomy',    [['DEU']], 'The Book of Deuteronomy', 'Liber Deuteronomii', 'ΔΕΥΤΕΡΟΝΟΜΙΟΝ', 'דְּבָרִים'],
 ['JOS','Joshua',         'H','JOS','Joshua',         [['JOS']], 'The Book of Josue', 'Liber Josue', 'ΙΗΣΟΥΣ', 'יְהוֹשֻׁעַ'],
 ['JDG','Judges',         'H','JDG','Judges',         [['JDG']], 'The Book of Judges', 'Liber Judicum', 'ΚΡΙΤΑΙ', 'שֹׁפְטִים'],
 ['RUT','Ruth',           'H','RUT','Ruth',           [['RUT']], 'The Book of Ruth', 'Liber Ruth', 'ΡΟΥΘ', 'רוּת'],
 ['1SA','1 Samuel',       'H','1SA','1 Samuel',       [['1SA']], 'The First Book of Samuel, otherwise called the First Book of Kings', 'Liber I Regum', 'ΒΑΣΙΛΕΙΩΝ Α', 'שְׁמוּאֵל א'],
 ['2SA','2 Samuel',       'H','2SA','2 Samuel',       [['2SA']], 'The Second Book of Samuel, otherwise called the Second Book of Kings', 'Liber II Regum', 'ΒΑΣΙΛΕΙΩΝ Β', 'שְׁמוּאֵל ב'],
 ['1KI','1 Kings',        'H','1KI','1 Kings',        [['1KI']], 'The Third Book of Kings', 'Liber III Regum', 'ΒΑΣΙΛΕΙΩΝ Γ', 'מְלָכִים א'],
 ['2KI','2 Kings',        'H','2KI','2 Kings',        [['2KI']], 'The Fourth Book of Kings', 'Liber IV Regum', 'ΒΑΣΙΛΕΙΩΝ Δ', 'מְלָכִים ב'],
 ['1CH','1 Chronicles',   'H','1CH','1 Chronicles',   [['1CH']], 'The First Book of Paralipomenon', 'Liber I Paralipomenon', 'ΠΑΡΑΛΕΙΠΟΜΕΝΩΝ Α', 'דִּבְרֵי הַיָּמִים א'],
 ['2CH','2 Chronicles',   'H','2CH','2 Chronicles',   [['2CH']], 'The Second Book of Paralipomenon', 'Liber II Paralipomenon', 'ΠΑΡΑΛΕΙΠΟΜΕΝΩΝ Β', 'דִּבְרֵי הַיָּמִים ב'],
 ['EZR','Ezra',           'H','EZR','Ezra',           [['EZR', 1, 10]], 'The First Book of Esdras', 'Liber I Esdræ', 'ΕΣΔΡΑΣ Β', 'עֶזְרָא'],
 ['NEH','Nehemiah',       'H','NEH','Nehemiah',       [['EZR', 11, 23]], 'The Book of Nehemias, which is called the Second of Esdras', 'Liber Nehemiæ, qui et Esdræ secundus dicitur', 'ΝΕΕΜΙΑΣ', 'נְחֶמְיָה'],
 ['TOB','Tobit',          'D','TOB','',               [['TOB']], 'The Book of Tobias', 'Liber Tobiæ', 'ΤΩΒΙΤ', ''],
 ['JDT','Judith',         'D','JDT','',               [['JDT']], 'The Book of Judith', 'Liber Judith', 'ΙΟΥΔΙΘ', ''],
 ['EST','Esther',         'V','EST','Esther',         [['ESG']], 'The Book of Esther', 'Liber Esther', 'ΕΣΘΗΡ', 'אֶסְתֵּר'],
 ['1MA','1 Maccabees',    'D','1MA','',               [['1MA']], 'The First Book of Machabees', 'Liber I Machabæorum', 'ΜΑΚΚΑΒΑΙΩΝ Α', ''],
 ['2MA','2 Maccabees',    'D','2MA','',               [['2MA']], 'The Second Book of Machabees', 'Liber II Machabæorum', 'ΜΑΚΚΑΒΑΙΩΝ Β', ''],
 ['JOB','Job',            'H','JOB','Job',            [['JOB']], 'The Book of Job', 'Liber Job', 'ΙΩΒ', 'אִיּוֹב'],
 ['PSA','Psalms',         'H','PSA','Psalm',          [['PSA', 1, 150]], 'The Book of Psalms', 'Liber Psalmorum', 'ΨΑΛΜΟΙ', 'תְּהִלִּים'],
 ['PRO','Proverbs',       'H','PRO','Proverbs',       [['PRO']], 'The Book of Proverbs', 'Liber Proverbiorum', 'ΠΑΡΟΙΜΙΑΙ', 'מִשְׁלֵי'],
 ['ECC','Ecclesiastes',   'H','ECC','Ecclesiastes',   [['ECC']], 'Ecclesiastes', 'Liber Ecclesiastes', 'ΕΚΚΛΗΣΙΑΣΤΗΣ', 'קֹהֶלֶת'],
 ['SNG','Song of Songs',  'H','SOL','Song of Solomon',[['SOL']], 'Canticle of Canticles', 'Canticum Canticorum', 'ΑΣΜΑ ΑΣΜΑΤΩΝ', 'שִׁיר הַשִּׁירִים'],
 ['WIS','Wisdom',         'D','WIS','',               [['WIS']], 'The Book of Wisdom', 'Liber Sapientiæ', 'ΣΟΦΙΑ ΣΑΛΩΜΩΝΟΣ', ''],
 ['SIR','Sirach',         'D','SIR','',               [['SIR']], 'Ecclesiasticus', 'Liber Ecclesiasticus', 'ΣΟΦΙΑ ΣΕΙΡΑΧ', ''],
 ['ISA','Isaiah',         'H','ISA','Isaiah',         [['ISA']], 'The Prophecy of Isaias', 'Prophetia Isaiæ', 'ΗΣΑΙΑΣ', 'יְשַׁעְיָהוּ'],
 ['JER','Jeremiah',       'H','JER','Jeremiah',       [['JER']], 'The Prophecy of Jeremias', 'Prophetia Jeremiæ', 'ΙΕΡΕΜΙΑΣ', 'יִרְמְיָהוּ'],
 ['LAM','Lamentations',   'H','LAM','Lamentations',   [['LAM']], 'The Lamentations of Jeremias', 'Lamentationes Jeremiæ Prophetæ', 'ΘΡΗΝΟΙ', 'אֵיכָה'],
 ['BAR','Baruch',         'D','BAR','',               [['BAR'], ['EPJ']], 'The Prophecy of Baruch', 'Prophetia Baruch', 'ΒΑΡΟΥΧ', ''],
 ['EZK','Ezekiel',        'H','EZE','Ezekiel',        [['EZE']], 'The Prophecy of Ezechiel', 'Prophetia Ezechielis', 'ΙΕΖΕΚΙΗΛ', 'יְחֶזְקֵאל'],
 ['DAN','Daniel',         'V','DAN','Daniel',         [['DNG'], ['SUS'], ['BEL']], 'The Prophecy of Daniel', 'Prophetia Danielis', 'ΔΑΝΙΗΛ', 'דָּנִיֵּאל'],
 ['HOS','Hosea',          'H','HOS','Hosea',          [['HOS']], 'The Prophecy of Osee', 'Prophetia Osee', 'ΩΣΗΕ', 'הוֹשֵׁעַ'],
 ['JOL','Joel',           'H','JOE','Joel',           [['JOE']], 'The Prophecy of Joel', 'Prophetia Joel', 'ΙΩΗΛ', 'יוֹאֵל'],
 ['AMO','Amos',           'H','AMO','Amos',           [['AMO']], 'The Prophecy of Amos', 'Prophetia Amos', 'ΑΜΩΣ', 'עָמוֹס'],
 ['OBA','Obadiah',        'H','OBA','Obadiah',        [['OBA']], 'The Prophecy of Abdias', 'Prophetia Abdiæ', 'ΑΒΔΙΟΥ', 'עֹבַדְיָה'],
 ['JON','Jonah',          'H','JON','Jonah',          [['JON']], 'The Prophecy of Jonas', 'Prophetia Jonæ', 'ΙΩΝΑΣ', 'יוֹנָה'],
 ['MIC','Micah',          'H','MIC','Micah',          [['MIC']], 'The Prophecy of Micheas', 'Prophetia Michææ', 'ΜΙΧΑΙΑΣ', 'מִיכָה'],
 ['NAM','Nahum',          'H','NAH','Nahum',          [['NAH']], 'The Prophecy of Nahum', 'Prophetia Nahum', 'ΝΑΟΥΜ', 'נַחוּם'],
 ['HAB','Habakkuk',       'H','HAB','Habakkuk',       [['HAB']], 'The Prophecy of Habacuc', 'Prophetia Habacuc', 'ΑΜΒΑΚΟΥΜ', 'חֲבַקּוּק'],
 ['ZEP','Zephaniah',      'H','ZEP','Zephaniah',      [['ZEP']], 'The Prophecy of Sophonias', 'Prophetia Sophoniæ', 'ΣΟΦΟΝΙΑΣ', 'צְפַנְיָה'],
 ['HAG','Haggai',         'H','HAG','Haggai',         [['HAG']], 'The Prophecy of Aggeus', 'Prophetia Aggæi', 'ΑΓΓΑΙΟΣ', 'חַגַּי'],
 ['ZEC','Zechariah',      'H','ZEC','Zechariah',      [['ZEC']], 'The Prophecy of Zacharias', 'Prophetia Zachariæ', 'ΖΑΧΑΡΙΑΣ', 'זְכַרְיָה'],
 ['MAL','Malachi',        'H','MAL','Malachi',        [['MAL']], 'The Prophecy of Malachias', 'Prophetia Malachiæ', 'ΜΑΛΑΧΙΑΣ', 'מַלְאָכִי'],
);
my %BOOK = map { $_->[0] => $_ } @BOOKS;
my %BSBNAME = map { $_->[4] => $_->[0] } grep { $_->[4] } @BOOKS;
my %VULG = map { $_->[3] => $_->[0] } @BOOKS;

# Number of New Testament verses (the OT numbering continues after them).
my $N0;
{
  open my $fh, '<:raw', "$OUT/lexicon.js" or die "$OUT/lexicon.js: $! (run build.pl first)\n";
  local $/; my $s = <$fh>;
  my ($v) = $s =~ /"verses":\[(.*?)\]/s or die "no verses in lexicon.js\n";
  $N0 = () = $v =~ /"/g; $N0 /= 2;
}
print STDERR "New Testament verses: $N0\n";

# ---------------------------------------------------------------- helpers
sub clean_html {
  my $s = shift // '';
  $s =~ s/\|/"/g; $s =~ s/<br \/>/ /g; $s =~ s/<[^>]+>//g;
  $s =~ s/&#(\d+);/chr($1)/ge; $s =~ s/&nbsp;/ /g; $s =~ s/&amp;/&/g; $s =~ s/&quot;/"/g;
  $s =~ s/\s+/ /g; $s =~ s/^ | $//g;
  return $s;
}
sub fn_html { my $s = shift // ''; $s =~ s/&#(\d+);/chr($1)/ge; $s =~ s/<(?!\/?i>)[^>]+>//g; $s =~ s/\s+/ /g; $s =~ s/^ | $//g; return $s; }
sub load_js_json {
  my ($file, $var) = @_;
  open my $fh, '<:utf8', $file or die "$file: $!";
  local $/; my $s = <$fh>;
  $s =~ s/^.*?var \Q$var\E = //s; $s =~ s/;\s*(module\.exports.*)?\s*$//s;
  utf8::encode($s);
  return $json->decode($s);
}
# Greek: fold to a lookup key (lower case, grave = acute) and to a bare key (no marks at all)
# (diaeresis and the breathings Brenton prints on double rho, ῤῥ, are dropped: Swete writes ἰσχύι, βορρᾶ)
sub gkey { my $w = NFD(lc shift); $w =~ s/\x{300}/\x{301}/g; $w =~ s/\x{308}//g; $w =~ s/(?<=ρ)[\x{313}\x{314}]//g; $w =~ s/[^\p{L}\p{M}]//g; $w =~ s/σ$/ς/; return NFC($w); }
sub gbare { my $w = NFD(lc shift); $w =~ s/\p{M}//g; $w =~ s/[^\p{L}]//g; $w =~ s/ς/σ/g; return $w; }
my %TR = (α=>'a',β=>'b',γ=>'g',δ=>'d',ε=>'e',ζ=>'z',η=>'ē',θ=>'th',ι=>'i',κ=>'k',λ=>'l',μ=>'m',ν=>'n',ξ=>'x',ο=>'o',π=>'p',ρ=>'r',σ=>'s',ς=>'s',τ=>'t',υ=>'y',φ=>'ph',χ=>'ch',ψ=>'ps',ω=>'ō');
sub gtranslit {
  my $w = NFD(shift);
  my $rough = $w =~ /\x{314}/;
  my $cap = $w =~ /^\p{Lu}/;
  $w = lc $w; $w =~ s/\p{M}//g; $w =~ s/[^\p{L}]//g;
  $w =~ s/γ(?=[γκξχ])/n/g;
  $w =~ s/(?<=[αεηο])υ/u/g;
  my $t = join '', map { $TR{$_} // $_ } split //, $w;
  $t =~ s/^r/rh/ if $rough && $t =~ /^r/;
  $t = "h$t" if $rough && $t !~ /^rh/;
  $t = ucfirst $t if $cap;
  return $t;
}
sub hstrip { my $w = shift; $w =~ s/[\x{0591}-\x{05AF}\x{05BD}\x{05C0}\x{05C3}\x{05C6}]//g; $w =~ s/־$//; return $w; }   # drop accents for tables

# ---------------------------------------------------------------- lexicons
my $SG = load_js_json("$SRC/strongs-greek-dictionary.js", 'strongsGreekDictionary');
strongs_fill($SG, "$SRC/strongsgreek.xml");   # restore the Greek words and Hebrew references that edition drops (MorphGNT edition)
my $SH = load_js_json("$SRC/strongs-hebrew-dictionary.js", 'strongsHebrewDictionary');
print STDERR "Strong's: ", scalar(keys %$SG), " Greek, ", scalar(keys %$SH), " Hebrew\n";
my %strong_of_lemma;   # bare Greek lemma -> Strong's number (lowest)
for my $k (keys %$SG) {
  my ($n) = $k =~ /^G(\d+)$/ or next;
  my $b = gbare($SG->{$k}{lemma} // '');
  $strong_of_lemma{$b} = $n if $b ne '' && (!$strong_of_lemma{$b} || $n < $strong_of_lemma{$b});
}

# ---------------------------------------------------------------- BSB Hebrew tables
my (%hv, %hv_order);   # "CODE c v" => { rows => [] } ; per book: list of refs
my %morph_desc;
{
  open my $fh, '<:utf8', "$SRC/bsb_tables.tsv" or die $!;
  my $hdr = <$fh>;
  my $cur;
  while (my $l = <$fh>) {
    $l =~ s/\r?\n$//;
    my @f = split /\t/, $l, -1;
    next unless $f[4] eq 'Hebrew' || $f[4] eq 'Aramaic';
    if ($f[12] ne '') {
      my ($bk, $c, $v) = $f[12] =~ /^(.+) (\d+):(\d+)$/ or die "bad ref $f[12]";
      my $code = $BSBNAME{$bk} or die "unknown book $bk";
      $cur = "$code $c $v";
      $hv{$cur} = { code => $code, c => $c + 0, v => $v + 0, rows => [] };
      push @{ $hv_order{$code} }, $cur;
    }
    next if $f[5] eq '';
    $morph_desc{ $f[8] } = $f[9] if $f[8] ne '';
    my ($st) = $f[10] =~ /(\d+)/;
    push @{ $hv{$cur}{rows} }, {
      hsort => $f[0] + 0, word => $f[5], translit => $f[7], morph => $f[8], strong => $st // '', aram => ($f[4] eq 'Aramaic' ? 1 : 0),
      hdg => clean_html($f[13]), xref => clean_html($f[14]), par => $f[15],
      begq => $f[17], eng => bsb_eng($f[18]), pnc => $f[19], endq => $f[20], fn => fn_html($f[21]), endt => $f[22],
    };
  }
}
print STDERR "BSB OT verses: ", scalar(keys %hv), "\n";

# Hebrew tokens (Hebrew order) and English segments (BSB order) for one BSB verse.
my %GHEB;   # strong => morph => form => count (parsing tables)
my %HV_CACHE;
sub heb_verse {
  my ($ref) = @_;
  return $HV_CACHE{$ref} if $HV_CACHE{$ref};
  my @rows = @{ $hv{$ref}{rows} };
  my @hidx = sort { $rows[$a]{hsort} <=> $rows[$b]{hsort} } 0 .. $#rows;
  my %row2h; $row2h{ $hidx[$_] } = $_ for 0 .. $#hidx;
  my @H;
  for my $r (map { $rows[$_] } @hidx) {
    my $eng = $r->{eng}; $eng =~ s/^\s+|\s+$//g;
    push @H, [ $r->{word}, ($r->{strong} eq '' ? '' : $r->{strong} + 0), $r->{morph}, $r->{translit}, $eng ];
    # parsing tables: forms without prefixes or suffixes, except the waw that belongs to wayyiqtol and weqatal forms
    my $tm = $r->{morph}; $tm =~ s/^Conj-w,? \|? ?(?=V-\w+-(Consec|Conj)(Imperf|Perf))//;
    if ($r->{strong} ne "" && $tm =~ /^(V|N|Adj|Number)-/ && $tm !~ /[|,]/) { $GHEB{ $r->{strong} + 0 }{$tm}{ hstrip($r->{word}) }++; }
  }
  my @E; my ($hdg, $xref) = ('', '');
  for my $ri (0 .. $#rows) {
    my $r = $rows[$ri];
    $hdg = $r->{hdg} if $r->{hdg} ne '' && $hdg eq '';
    $xref = $r->{xref} if $r->{xref} ne '' && $xref eq '';
    my $par = '';
    if ($r->{par} ne '') {
      my $p = $r->{par};
      if    ($p =~ /indent2|indentred2/) { $par = 'i2'; }
      elsif ($p =~ /indent1stline|tab1stline|list1stline/) { $par = 'p'; }
      elsif ($p =~ /indent1|indentred1|list1/) { $par = 'i1'; }
      elsif ($p =~ /<p /) { $par = 'p'; }
      elsif ($p =~ /<br/) { $par = 'br'; }
    }
    # the tables carry some HTML (verse-number spans after a psalm's title, paragraph tags, closing spans): keep it off the page
    my $txt = $r->{eng}; $txt =~ s/<[^>]+>/ /g; $txt =~ s/\s{2,}/ /g; $txt =~ s/^\s+|\s+$//g;
    my $post = $r->{pnc} . $r->{endq} . $r->{endt}; $post =~ s/<[^>]+>//g; $post =~ s/\s+$//;
    my $pre = $r->{begq}; $pre =~ s{<span class=\|reftext\|>.*?</span>}{}g; $pre =~ s/<[^>]+>//g;   # a verse-number marker goes with its number
    my $seg = { g => $row2h{$ri}, t => $txt };
    $seg->{pre} = $pre if $pre ne '';
    $seg->{post} = $post if $post ne '';
    $seg->{par} = $par if $par ne '';
    $seg->{fn} = $r->{fn} if $r->{fn} ne '';
    push @E, $seg;
  }
  return $HV_CACHE{$ref} = { H => \@H, E => \@E, hdg => $hdg, xref => $xref, eng => join(" ", map { $_->{t} } @E) };
}

# ---------------------------------------------------------------- Vulgate, Douay-Rheims, Septuagint (Greek + Brenton's English)
my (%vulg, %dra, %vg_order);   # "CODE c v" => text ; per book: refs in order
for my $src (["vuc/latVUC_vpl.txt", \%vulg], ["dra/engDRA_vpl.txt", \%dra]) {
  open my $fh, '<:utf8', "$SRC/$src->[0]" or die "$src->[0]: $!";
  while (my $l = <$fh>) {
    $l =~ s/\r?\n$//;
    my ($b, $c, $v, $t) = $l =~ /^(\S+) (\d+):(\d+) (.*)$/ or next;
    my $code = $VULG{$b} or next;
    $src->[1]{"$code $c $v"} = $t;
  }
}
for my $code (map { $_->[0] } @BOOKS) {
  my %r = map { $_ => 1 } grep { /^\Q$code\E / } (keys %vulg, keys %dra);
  $vg_order{$code} = [ sort { my @a = split / /, $a; my @b = split / /, $b; $a[1] <=> $b[1] || $a[2] <=> $b[2] } keys %r ];
}
my (%lxx, %lxx_eng, %lxx_order);   # "GRC c v" => text ; per Greek book: refs in file order
{
  open my $fh, '<:utf8', "$SRC/brenton_grc.txt" or die $!;
  while (my $l = <$fh>) {
    $l =~ s/\r?\n$//;
    my ($b, $c, $v, $t) = $l =~ /^(\S+) (\d+):(\d+[a-z]?) (.*)$/ or next;
    $lxx{"$b $c $v"} = $t; push @{ $lxx_order{$b} }, "$b $c $v";
  }
  open $fh, '<:utf8', "$SRC/brenton_eng.txt" or die $!;
  while (my $l = <$fh>) {
    $l =~ s/\r?\n$//;
    my ($b, $c, $v, $t) = $l =~ /^(\S+) (\d+):(\d+[a-z]?) (.*)$/ or next;
    if ($b eq 'NEH') { $b = 'EZR'; $c += 10; }   # the Greek has Ezra-Nehemiah as one book (2 Esdras)
    $lxx_eng{"$b $c $v"} = $t;
  }
}

# ---------------------------------------------------------------- verse matching (by content, allowing reordering)
# Each "base" verse sequence (the verses the app shows) is matched to a "candidate" sequence (the Vulgate or
# the Septuagint) by comparing their English: Douay-Rheims or Brenton against the BSB, or Brenton against the
# Douay-Rheims. A dynamic program over the base verses allows one candidate verse per base verse, two candidate
# verses in one base verse, one candidate verse spread over two base verses, skipped verses, and jumps to a far
# place in the candidate book (the Septuagint orders Jeremiah, the end of Exodus and parts of Proverbs differently).
my %STOPW = map { $_ => 1 } qw(the and that unto them they this with which shall have from were their there when said what came after into upon then also hath been your thou thee thy for him his you not but are was who all one will had she her its our out has did may let say says saith even before over against every made make like than those these thus things thing shalt wilt doth unto());
my %ARCH = (brethren => 'brothers', brother => 'brothers', begot => 'fathered', begat => 'fathered', ghost => 'spirit', saith => 'says',
  charity => 'love', pasch => 'passover', phase => 'passover', ancients => 'elders', ancient => 'elder', hearken => 'listen', behold => 'look', wherefore => 'therefore',
  iniquity => 'iniquity', iniquities => 'iniquity', justice => 'righteousness', just => 'righteous', sepulchre => 'tomb', raiment => 'clothes',
  wroth => 'angry', ye => 'you', slew => 'killed', slay => 'kill', smote => 'struck', smite => 'strike', begotten => 'born', bare => 'bore',
  holocaust => 'offering', holocausts => 'offerings', tabernacle => 'tabernacle', firmament => 'expanse', sanctuary => 'sanctuary',
  cubits => 'cubits', oblation => 'offering', victim => 'sacrifice', victims => 'sacrifices', jesse => 'jesse', moses => 'moses', pharao => 'pharaoh',
  josue => 'joshua', isaias => 'isaiah', jeremias => 'jeremiah', ezechias => 'hezekiah', noe => 'noah', abram => 'abram', juda => 'judah',
  israel => 'israel', jerusalem => 'jerusalem', sion => 'zion', idumea => 'edom', assyrians => 'assyria', chaldeans => 'chaldeans');
sub wset {
  my %w;
  for (split /[^a-z]+/, lc($_[0] // '')) { next if length($_) < 3 || $STOPW{$_}; my $x = $ARCH{$_} // $_; $w{ substr($x, 0, 5) } = 1; }
  return \%w;
}
sub dice { my ($a, $b) = @_; my $na = keys %$a; my $nb = keys %$b; return 0 unless $na && $nb; my $h = grep { $b->{$_} } keys %$a; 2 * $h / ($na + $nb) }
sub uni { my %u = (%{ $_[0] }, %{ $_[1] }); \%u }

# base: [ [num "c v", english] ], cand: same. Returns (\@assign, \@inprev): assign[i] = [cand indices], inprev[i] = 1 when
# base verse i's text sits in the candidate verse assigned to base verse i-1.
sub match_verses {
  my ($base, $cand, $ratio, $label, $nojump) = @_;
  my ($n, $m) = (scalar @$base, scalar @$cand);
  return ([ map { [] } 1 .. $n ], []) unless $m;
  my @bw = map { wset($_->[1]) } @$base;  my @bl = map { length($_->[1] // '') } @$base;
  my @cw = map { wset($_->[1]) } @$cand;  my @cl = map { length($_->[1] // '') } @$cand;
  my %inv; for my $c (0 .. $m - 1) { push @{ $inv{$_} }, $c for keys %{ $cw[$c] }; }
  my $dfmax = $m < 400 ? 40 : $m / 10;
  my $lp = sub { -0.3 * abs(log(($_[0] + 30) / ($_[1] * $ratio + 30))) };
  my %simc;
  my $sim1 = sub { my ($i, $c) = @_; $simc{"$i,$c"} //= dice($bw[$i], $cw[$c]) + $lp->($cl[$c], $bl[$i]) + ($base->[$i][0] eq $cand->[$c][0] ? 0.1 : 0) };
  # candidates worth a long jump: the verses sharing most vocabulary
  my @far;
  for my $i (0 .. $n - 1) {
    my %cnt;
    for my $w (keys %{ $bw[$i] }) { my $l = $inv{$w} or next; next if @$l > $dfmax; $cnt{$_}++ for @$l; }
    my @top = sort { $cnt{$b} <=> $cnt{$a} || $a <=> $b } grep { $cnt{$_} >= 2 } keys %cnt;
    splice @top, 8 if @top > 8;
    $far[$i] = \@top;
  }
  # A beam of the best 30 partial matches keeps the long books fast; the in-order matches (Hebrew of Esther and Daniel, whose
  # Greek additions leave long runs of verses with no Hebrew) are small enough to search exhaustively, which they need.
  my $SKIP = 0.35; my $JUMP = 2.2; my $BEAM = ($nojump // 0) == 1 ? 1e9 : 30;
  # a base verse with no counterpart: rare in general, but expected where the Vulgate has the Greek additions (Esther, Daniel)
  my $NONE = ($nojump // 0) == 1 ? 0.25 : 0.9;
  my @R;   # row i (base verses consumed) => { c (last cand consumed, -1 none) => [score, prev_i, prev_c, op] }
  $R[0] = { -1 => [0] };
  for my $i (1 .. $n) {
    my %row;
    my $put = sub { my ($c, $s, $pi, $pc, $op) = @_; return if $c >= $m; $row{$c} = [$s, $pi, $pc, $op] if !$row{$c} || $s > $row{$c}[0]; };
    my $bi = $i - 1;
    my ($bestc, $bests);
    for my $pc (keys %{ $R[$i - 1] }) {
      my $ps = $R[$i - 1]{$pc}[0];
      ($bestc, $bests) = ($pc, $ps) if !defined $bests || $ps > $bests;
      for my $s (0 .. 2) { my $c = $pc + 1 + $s; next if $c >= $m; $put->($c, $ps + $sim1->($bi, $c) - $SKIP * $s, $i - 1, $pc, '11'); }
      for my $s (0 .. 1) { my $c = $pc + 2 + $s; next if $c >= $m;
        $put->($c, $ps + 2 * dice($bw[$bi], uni($cw[$c - 1], $cw[$c])) - 0.6 + 2 * $lp->($cl[$c - 1] + $cl[$c], $bl[$bi]) - $SKIP * $s, $i - 1, $pc, '21'); }
      $put->($pc, $ps - $NONE, $i - 1, $pc, "10");   # base verse with no counterpart
    }
    if ($i >= 2) {
      for my $pc (keys %{ $R[$i - 2] }) {
        my $ps = $R[$i - 2]{$pc}[0];
        for my $s (0 .. 1) { my $c = $pc + 1 + $s; next if $c >= $m;
          $put->($c, $ps + 2 * dice(uni($bw[$bi - 1], $bw[$bi]), $cw[$c]) - 0.6 + 2 * $lp->($cl[$c], $bl[$bi - 1] + $bl[$bi]) - $SKIP * $s, $i - 2, $pc, '12'); }
      }
    }
    for my $c (($nojump // 0) == 1 ? () : @{ $far[$bi] }) { $put->($c, $bests + $sim1->($bi, $c) - $JUMP, $i - 1, $bestc, '11'); }
    my @keep = sort { $row{$b}[0] <=> $row{$a}[0] } keys %row;
    splice @keep, $BEAM if @keep > $BEAM;
    $R[$i] = { map { $_ => $row{$_} } @keep };
  }
  my ($c) = sort { $R[$n]{$b}[0] <=> $R[$n]{$a}[0] } keys %{ $R[$n] };
  my (@assign, @inprev); $assign[$_] = [] for 0 .. $n - 1;
  my $i = $n;
  my %stat;
  while ($i > 0) {
    my ($s, $pi, $pc, $op) = @{ $R[$i]{$c} };
    $stat{$op}++;
    $stat{jump}++ if $op eq '11' && ($c < $pc + 1 || $c > $pc + 3) && $pc >= -1;
    if ($op eq '11') { $assign[$i - 1] = [$c]; }
    elsif ($op eq '21') { $assign[$i - 1] = [$c - 1, $c]; }
    elsif ($op eq '12') { $assign[$i - 2] = [$c]; $inprev[$i - 1] = 1; }
    ($i, $c) = ($pi, $pc);
  }
  # Refine the places where the candidate text jumps (the dynamic program tends to put a jump a verse or two late, filling the
  # gap with weak matches): a base verse takes over a candidate verse that clearly fits it better than the candidate's current
  # verse, trying the candidate that continues a neighbour's sequence and its strongest vocabulary matches elsewhere.
  if (!$nojump && $stat{jump}) {   # only where the text really is reordered (the Psalms repeat themselves: Psalm 14 = 53)
    my $refined = 0;
    for my $pass (1 .. 4) {
      my %own; for my $k (0 .. $n - 1) { $own{$_} = $k for @{ $assign[$k] }; }
      my $changed = 0;
      for my $k (0 .. $n - 1) {
        my $cur = @{ $assign[$k] } ? (sort { $b <=> $a } map { $sim1->($k, $_) } @{ $assign[$k] })[0] : -0.2;
        my %try;
        $try{ $assign[$k + 1][0] - 1 } = 1 if $k < $n - 1 && @{ $assign[$k + 1] };
        $try{ $assign[$k - 1][-1] + 1 } = 1 if $k > 0 && @{ $assign[$k - 1] };
        my %near = %try;
        $try{$_} = 1 for @{ $far[$k] };
        my ($bc, $bs);
        for my $c (keys %try) {
          next if $c < 0 || $c >= $m || grep { $_ == $c } @{ $assign[$k] };
          my $s = $sim1->($k, $c);
          my $o = $own{$c}; my $os = defined $o ? $sim1->($o, $c) : -1;
          next unless $s > $cur + 0.2 && $s > $os + 0.2;
          next unless $near{$c} || ($os < 0.15 && $s > 0.35);   # a far candidate only from a verse it hardly fits
          ($bc, $bs) = ($c, $s) if !defined $bs || $s > $bs;
        }
        next unless defined $bc;
        if (defined(my $o = $own{$bc})) { $assign[$o] = [ grep { $_ != $bc } @{ $assign[$o] } ]; }
        delete $own{$_} for @{ $assign[$k] };
        $assign[$k] = [$bc]; $own{$bc} = $k; $inprev[$k] = 0;
        $changed++; $refined++;
      }
      last unless $changed;
    }
    $stat{refined} = $refined if $refined;
  }
  # A long jump can land on a candidate verse already used elsewhere: keep each candidate only where it fits best.
  my %owner;
  for my $k (0 .. $n - 1) {
    for my $c (@{ $assign[$k] }) {
      my $s = $sim1->($k, $c);
      $owner{$c} = [$k, $s] if !$owner{$c} || $s > $owner{$c}[1];
    }
  }
  my $dups = 0;
  for my $k (0 .. $n - 1) {
    my @keep = grep { $owner{$_}[0] == $k } @{ $assign[$k] };
    $dups += @{ $assign[$k] } - @keep;
    if (!@keep && @{ $assign[$k] }) { $inprev[$k] = 0; }
    $assign[$k] = \@keep;
  }
  $stat{dup} = $dups if $dups;
  # Candidate verses left over (pluses of the Vulgate or Septuagint): keep them with the verse holding their neighbour.
  my %used; for my $k (0 .. $n - 1) { $used{$_} = $k for @{ $assign[$k] }; }
  my $left = 0;
  for my $c (0 .. $m - 1) {
    next if exists $used{$c};
    my ($k, $after);
    for (my $d = 1; $d < $m; $d++) {
      if ($c - $d >= 0 && exists $used{ $c - $d }) { $k = $used{ $c - $d }; $after = 1; last; }
      if ($c + $d < $m && exists $used{ $c + $d }) { $k = $used{ $c + $d }; $after = 0; last; }
    }
    next unless defined $k;
    if ($after) { push @{ $assign[$k] }, $c; } else { unshift @{ $assign[$k] }, $c; }
    $used{$c} = $k; $left++;
  }
  @$_ = sort { $a <=> $b } @$_ for @assign;   # keep candidate order inside a verse
  printf STDERR "  %-14s %5d -> %5d verses: %s, %d leftover\n", $label, $m, $n, join(' ', map { "$_=$stat{$_}" } sort keys %stat), $left;
  return (\@assign, \@inprev);
}

# ---------------------------------------------------------------- base verses and their Vulgate / Hebrew / Greek counterparts
my @vorder;    # vid (= "CODE c v")
my %VB;        # vid => { code, c, v, lat => [refs], heb => [bsb refs], grc => [lxx refs], lp, hp, gp }
for my $bk (@BOOKS) {
  my ($code, $name, $kind) = @$bk;
  my (@base, @vids);
  if ($kind eq 'H') {
    @vids = @{ $hv_order{$code} };
    @base = map { [ "$hv{$_}{c} $hv{$_}{v}", heb_verse($_)->{eng} ] } @vids;
  } else {
    @vids = @{ $vg_order{$code} };
    @base = map { my (undef, $c, $v) = split / /; [ "$c $v", $dra{$_} // '' ] } @vids;
  }
  for my $vid (@vids) { my (undef, $c, $v) = split / /, $vid; $VB{$vid} = { code => $code, c => $c + 0, v => $v + 0 }; push @vorder, $vid; }
  # Latin / Douay-Rheims
  if ($kind eq 'H') {
    my @cand = map { my (undef, $c, $v) = split / /; [ "$c $v", $dra{$_} // '' ] } @{ $vg_order{$code} };
    my ($as, $ip) = match_verses(\@base, \@cand, 1.1, "$code Vulgate");
    for my $k (0 .. $#vids) { $VB{ $vids[$k] }{lat} = [ map { $vg_order{$code}[$_] } @{ $as->[$k] } ]; $VB{ $vids[$k] }{lp} = 1 if $ip->[$k]; }
  } else {
    $VB{$_}{lat} = [$_] for @vids;
  }
  # Hebrew for Esther and Daniel (Vulgate numbering)
  if ($kind eq 'V') {
    my @hrefs = @{ $hv_order{$code} };
    my @cand = map { [ "$hv{$_}{c} $hv{$_}{v}", heb_verse($_)->{eng} ] } @hrefs;
    my ($as, $ip) = match_verses(\@base, \@cand, 1 / 1.1, "$code Hebrew", 1);
    for my $k (0 .. $#vids) { $VB{ $vids[$k] }{heb} = [ map { $hrefs[$_] } @{ $as->[$k] } ]; $VB{ $vids[$k] }{hp} = 1 if $ip->[$k]; }
  } elsif ($kind eq 'H') {
    $VB{$_}{heb} = [$_] for @vids;
  }
  # Greek. In Tobit, Judith, Maccabees, Wisdom and Baruch the Greek runs in the Vulgate's order, so no long jumps there
  # (they only let a verse grab a look-alike from another chapter, e.g. Tobit 3:1's weeping put at Vulgate 2:15).
  my %INORDER = map { $_ => 1 } qw(TOB JDT 1MA 2MA WIS BAR);
  # Sara's prayer (Tobit 3) runs two verses later in the Vulgate; Greek 11:14 (Tobit blesses God on seeing again) had been
  # pulled into chapter 3
  my %GREEK_FIX = (TOB => { '3 11' => [], '3 13' => ['3 11'], '3 14' => ['3 12'], '3 15' => ['3 13'], '3 16' => ['3 14'],
    '3 17' => ['3 15'], '3 23' => [], '11 17' => ['11 14'] });
  my @grefs;
  for my $s (@{ $bk->[5] }) {
    my ($g, $c1, $c2) = @$s;
    push @grefs, grep { my (undef, $c) = split / /; (!defined $c1 || ($c >= $c1 && $c <= $c2)) } @{ $lxx_order{$g} // [] };
  }
  my @cand = map { my (undef, $c, $v) = split / /; [ "$c $v", $lxx_eng{$_} // '' ] } @grefs;
  my ($as, $ip) = match_verses(\@base, \@cand, $kind eq q(H) ? 1.1 : 1.0, "$code Greek");
  if ($INORDER{$code}) {
    # a weakly matched Greek verse placed outside the span of its two neighbours (verses c-1 and c+1, at most four verses apart) goes back
    # between them: into the empty verse just before c+1's, else after c-1
    my %own; for my $k (0 .. $#$as) { $own{$_} = $k for @{ $as->[$k] }; }
    my $moved = 0;
    for my $c (sort { $a <=> $b } keys %own) {
      my ($i, $j, $k) = ($own{$c}, $own{$c - 1}, $own{$c + 1});
      next unless defined $j && defined $k && $k - $j <= 4 && $k >= $j && ($i < $j || $i > $k);
      next if dice(wset($base[$i][1]), wset($cand[$c][1])) >= 0.2;   # only weak placements (some verses really are reordered)
      my $to = ($k - 1 > $j && !@{ $as->[$k - 1] }) ? $k - 1 : $j;
      $as->[$i] = [ grep { $_ != $c } @{ $as->[$i] } ];
      $as->[$to] = [ sort { $a <=> $b } @{ $as->[$to] }, $c ];
      $ip->[$to] = 0 if $to == $k - 1;
      $own{$c} = $to; $moved++;
    }
    print STDERR "  $code Greek: $moved verses put back in order\n" if $moved;
  }
  if (my $fix = $GREEK_FIX{$code}) {
    # checked by hand where the Vulgate and the Greek tell the story differently (Douay verse => Greek verses)
    my %vk = map { (split / /, $vids[$_], 2)[1] => $_ } 0 .. $#vids;
    my %gi = map { (split / /, $grefs[$_], 2)[1] => $_ } 0 .. $#grefs;
    for my $dv (sort keys %$fix) {
      my $k = $vk{$dv} // die "GREEK_FIX: no Douay verse $code $dv";
      my @c = map { $gi{$_} // die "GREEK_FIX: no Greek verse $code $_" } @{ $fix->{$dv} };
      for my $x (@$as) { my %drop = map { $_ => 1 } @c; @$x = grep { !$drop{$_} } @$x; }
      $as->[$k] = [@c]; $ip->[$k] = 0;
    }
  }
  for my $k (0 .. $#vids) { $VB{ $vids[$k] }{grc} = [ map { $grefs[$_] } @{ $as->[$k] } ]; $VB{ $vids[$k] }{gp} = 1 if $ip->[$k]; }
}
print STDERR "OT verses: ", scalar(@vorder), "\n";
if ($ENV{MATCH_ONLY}) {   # debugging: print the verse matches of the named books and stop
  for my $vid (@vorder) { next unless $VB{$vid}{code} =~ /^($ENV{MATCH_ONLY})$/; print "$vid\tlat=@{ $VB{$vid}{lat} }\theb=@{ $VB{$vid}{heb} // [] }\tgrc=@{ $VB{$vid}{grc} }\n"; }
  exit;
}

# ---------------------------------------------------------------- Hebrew and English per base verse
my %HD;   # vid => { H, E, hdg, xref }
for my $vid (@vorder) {
  my @refs = @{ $VB{$vid}{heb} // [] };
  next unless @refs;
  my (@H, @E, $hdg, $xref);
  for my $r (@refs) {
    my $d = heb_verse($r);
    my $off = @H;
    push @H, @{ $d->{H} };
    push @E, map { my %s = %$_; $s{g} += $off if defined $s{g}; \%s } @{ $d->{E} };
    $hdg //= $d->{hdg} if $d->{hdg} ne ''; $xref //= $d->{xref} if $d->{xref} ne '';
  }
  $HD{$vid} = { H => \@H, E => \@E, hdg => $hdg // '', xref => $xref // '' };
}

# ---------------------------------------------------------------- Septuagint morphology
# Brenton's Greek has no parsing. Swete's text (the same Codex Vaticanus tradition) has Morpheus lemmas and parsing for
# almost every word form, so each Brenton word takes the analysis of the same form in Swete; New Testament forms
# (Berean tables, with Strong's numbers) fill gaps.
my (%M_form, %M_bare);   # key -> "lemma\tpos\tparse" -> count
{
  opendir my $dh, "$SRC/morpheus" or die "$SRC/morpheus: $!";
  for my $f (sort grep { /\.txt$/ } readdir $dh) {
    open my $fh, '<:utf8', "$SRC/morpheus/$f" or die;
    while (my $l = <$fh>) {
      my @x = split ' ', $l;
      next unless @x >= 9;
      my ($pos, $parse, $word, $lemma, $src) = @x[1, 2, 4, 6, 8];
      $lemma =~ s/\d+$//;
      my $a = $src eq 'morpheus' ? "$lemma\t$pos\t$parse" : "\tNP\t--------";
      $M_form{ gkey($word) }{$a}++;
      $M_bare{ gbare($word) }{$a}++ if $src eq 'morpheus';
    }
  }
}
my %NT_form;   # gkey => "strong\tmorph" -> count
{
  open my $fh, '<:utf8', "$SRC/bsb_tables.tsv" or die;
  while (my $l = <$fh>) {
    my @f = split /\t/, $l, -1;
    next unless $f[4] eq 'Greek' && $f[5] ne '' && $f[11] ne '';
    $NT_form{ gkey($f[5]) }{ ($f[11] + 0) . "\t$f[8]" }++;
  }
}
my $best = sub { my $h = shift; return undef unless $h; (sort { $h->{$b} <=> $h->{$a} || $a cmp $b } keys %$h)[0] };
my %CASE = (N => 'N', G => 'G', D => 'D', A => 'A', V => 'V');
# Morpheus parse (person tense voice mood case number gender degree) -> the Berean code style used by the NT data
sub bsb_code {
  my ($pos, $p) = @_;
  my @p = split //, $p; push @p, '-' while @p < 8;
  my ($per, $ten, $voi, $moo, $cas, $num, $gen, $deg) = @p;
  my %T = (P => 'P', I => 'I', F => 'F', A => 'A', X => 'R', Y => 'L');
  my $cgn = ($cas ne '-' ? $cas : '') . ($gen ne '-' ? $gen : '') . ($num ne '-' ? $num : '');
  my $dg = $deg eq 'C' ? '-C' : $deg eq 'S' ? '-S' : '';
  if ($pos eq 'V-') {
    my $t = $T{$ten} // 'P'; my $v = $voi eq '-' ? 'A' : $voi;
    my $m = { I => 'I', D => 'M', S => 'S', O => 'O', N => 'N', P => 'P' }->{$moo} // ($per ne '-' ? 'M' : 'I');
    return "V-$t${m}$v" if $m eq 'N';
    return "V-$t${m}$v-" . $cas . $gen . $num if $m eq 'P' && $cas ne '-';
    return "V-$t${m}$v-" . ($per ne '-' ? $per : '3') . ($num ne '-' ? $num : 'S');
  }
  return $cgn ? "N-$cgn" : 'N' if $pos eq 'N-';
  return 'N-PRI' if $pos eq 'NP';
  return ($cgn ? "Adj-$cgn" : 'Adj') . $dg if $pos eq 'A-';
  return $cgn ? "Art-$cgn" : 'Art' if $pos eq 'RA';
  return 'PPro-' . ($cas ne '-' ? $cas : '') . ($gen ne '-' ? $gen : '') . ($per ne '-' ? $per : '') . ($num ne '-' ? $num : '') if $pos eq 'RP';
  return $cgn ? "DPro-$cgn" : 'DPro' if $pos eq 'RD';
  return $cgn ? "RelPro-$cgn" : 'RelPro' if $pos eq 'RR';
  return $cgn ? "IPro-$cgn" : 'IPro' if $pos eq 'RI';
  return { 'C-' => 'Conj', 'D-' => 'Adv', 'P-' => 'Prep', 'X-' => 'Prtcl', 'I-' => 'I' }->{$pos} // 'X';
}
my %GDESC_PRE = (N => 'Noun', Adj => 'Adjective', Art => 'Article', PPro => 'Personal / Possessive Pronoun', DPro => 'Demonstrative Pronoun',
  RelPro => 'Relative Pronoun', IPro => 'Interrogative / Indefinite Pronoun', Conj => 'Conjunction', Adv => 'Adverb', Prep => 'Preposition',
  Prtcl => 'Particle', I => 'Interjection', X => 'Word');
my %GD_CASE = (N => 'Nominative', G => 'Genitive', D => 'Dative', A => 'Accusative', V => 'Vocative');
my %GD_GEN = (M => 'Masculine', F => 'Feminine', N => 'Neuter');
my %GD_NUM = (S => 'Singular', P => 'Plural', D => 'Dual');
sub gdesc {
  my $c = shift;
  return $morph_desc{$c} if $morph_desc{$c} && $c !~ /^(V|N|Adj)-/;
  return 'Noun - Proper name' if $c eq 'N-PRI';
  if ($c =~ /^V-([PIFARL])([ISOMNP])([AMP])(?:-(.*))?$/) {
    my %T = (P => 'Present', I => 'Imperfect', F => 'Future', A => 'Aorist', R => 'Perfect', L => 'Pluperfect');
    my %M = (I => 'Indicative', S => 'Subjunctive', O => 'Optative', M => 'Imperative', N => 'Infinitive', P => 'Participle');
    my %V = (A => 'Active', M => 'Middle', P => 'Passive');
    my $s = "Verb - $T{$1} $M{$2} $V{$3}";
    my $r = $4 // '';
    if ($r =~ /^([123])([SPD])$/) { $s .= " - " . ($1 == 1 ? '1st' : $1 == 2 ? '2nd' : '3rd') . " Person $GD_NUM{$2}"; }
    elsif ($r =~ /^([NGDAV])([MFN]?)([SPD])$/) { $s .= " - $GD_CASE{$1}" . ($2 ? " $GD_GEN{$2}" : '') . " $GD_NUM{$3}"; }
    return $s;
  }
  my ($pre, $rest) = $c =~ /^([A-Za-z]+)(?:-(.*))?$/ or return $c;
  my $s = $GDESC_PRE{$pre} // $pre;
  if (defined $rest) {
    my ($cg, $dg) = $rest =~ /^([^-]*)(?:-([CS]))?$/; $cg //= ""; $dg //= "";
    my @w;
    for my $ch (split //, $cg // '') {
      push @w, $GD_CASE{$ch} // ($ch =~ /[123]/ ? ($ch == 1 ? '1st Person' : $ch == 2 ? '2nd Person' : '3rd Person') : ());
    }
    my @g = $cg =~ /^[NGDAV]?([MFN])[123]?[SPD]$/ ? ($GD_GEN{$1}) : ();
    my ($n) = $cg =~ /([SPD])$/;
    my $cas = $cg =~ /^([NGDAV])/ ? $GD_CASE{$1} : '';
    my ($per) = $cg =~ /([123])/;
    $s .= ' - ' . join(' ', grep { $_ ne '' } $cas, @g, ($per ? ($per == 1 ? '1st Person' : $per == 2 ? '2nd Person' : '3rd Person') : ''), ($n ? $GD_NUM{$n} : ''));
    $s .= $dg eq 'C' ? ' - Comparative' : ' - Superlative' if $dg;
  }
  return $s;
}

# Greek lexicon ids: a Strong's number when the lemma is in Strong's dictionary, otherwise "L<n>" (LSJ entry)
my (%gid_of_lemma, %glemma, @lsj_need);
sub gid_for {
  my ($lemma) = @_;
  return $gid_of_lemma{$lemma} if exists $gid_of_lemma{$lemma};
  my %ALIAS = ("εἶδον" => 1492, "εἶπον" => 2036, "σαυτοῦ" => 4572, "ἀντ" => 473, "χειμάρρους" => 5493, "ἀπ" => 575, "ἐπ" => 1909, "κατ" => 2596, "μετ" => 3326, "παρ" => 3844, "ὑπ" => 5259, "δι" => 1223);   # Morpheus lemmas spelled otherwise in Strong's
  my $s = $ALIAS{$lemma} // $strong_of_lemma{ gbare($lemma) };
  my $id;
  if ($s) { $id = $s + 0; }
  else { $id = 'L' . (scalar(@lsj_need) + 1); push @lsj_need, $lemma; }
  $glemma{$id} //= $lemma;
  return $gid_of_lemma{$lemma} = $id;
}
# Phrases Brenton prints as one word (Swete and the New Testament write them apart)
my %FUSED = (
  'ἀναμέσον' => ['ADV', 'between, in the midst of (ἀνὰ μέσον)'], 'διατοῦτο' => ['ADV', 'therefore, for this reason (διὰ τοῦτο)'],
  'ἱνατί' => ['ADV', 'why? for what reason? (ἵνα τί)'], 'διατί' => ['ADV', 'why? (διὰ τί)'], 'διαπαντός' => ['ADV', 'continually, always (διὰ παντός)'],
  'τοπρωΐ' => ['ADV', 'in the morning (τὸ πρωΐ)'], 'ἐξεναντίας' => ['ADV', 'opposite, over against (ἐξ ἐναντίας)'],
  'ἐπιτοαυτό' => ['ADV', 'together, in the same place (ἐπὶ τὸ αὐτό)'], 'κἀγώ' => ['CRASIS', 'and I, I also (καὶ ἐγώ)'], 'δεκαδύο' => ['ADV', 'twelve (δέκα δύο)'],
  'καθότι' => ['CONJ', 'because, according as (καθ’ ὅ τι)'], 'μετατοῦτο' => ['ADV', 'after this (μετὰ τοῦτο)'], 'ὑπεράνω' => ['ADV', 'far above'],
);
my %FUSED_KEY = map { gkey($_) => $_ } keys %FUSED;
my %custom_def;
my %gform_cache; my %gstat;
sub analyze_greek {
  my ($word) = @_;
  my $k = gkey($word);
  return $gform_cache{$k} if $gform_cache{$k};
  my $r;
  if (!$M_form{$k} && !$NT_form{$k} && $k =~ /[ει]$/ && ($M_form{"${k}ν"} || $NT_form{"${k}ν"})) { $k .= 'ν'; }   # movable ν: Brenton ἐποίησε, Swete ἐποίησεν
  if (my $fz = $FUSED_KEY{ gkey($word) } // $FUSED_KEY{ gkey(NFC(NFD($word) =~ s/\x{300}/\x{301}/gr)) }) {
    my $id = gid_for($fz); $custom_def{$id} = $FUSED{$fz}[1];
    $r = [$id, $FUSED{$fz}[0] eq 'CONJ' ? 'Conj' : 'Adv']; $gstat{fused}++;
  } elsif (my $a = $best->($M_form{$k})) {
    my ($lemma, $pos, $parse) = split /\t/, $a;
    if ($pos eq 'NP') {
      if (my $nt = $best->($NT_form{$k})) { my ($s, $m) = split /\t/, $nt; $r = [$s + 0, $m]; $gstat{nt}++; }
      else { $r = [gid_for($word =~ s/[^\p{L}\p{M}]//gr), 'N-PRI']; $gstat{name}++; }
    } else { $r = [gid_for($lemma), bsb_code($pos, $parse)]; $gstat{swete}++; }
  } elsif (my $nt = $best->($NT_form{$k})) { my ($s, $m) = split /\t/, $nt; $r = [$s + 0, $m]; $gstat{nt}++; }
  elsif (my $b = $best->($M_bare{ gbare($word) })) { my ($lemma, $pos, $parse) = split /\t/, $b; $r = [gid_for($lemma), bsb_code($pos, $parse)]; $gstat{bare}++; }
  elsif ($word =~ /^\p{Lu}/) { $r = [gid_for($word =~ s/[^\p{L}\p{M}]//gr), 'N-PRI']; $gstat{name}++; }
  else { $r = ['', '']; $gstat{none}++; }
  return $gform_cache{$k} = $r;
}

my %GD;   # vid => [ greek tokens ]  token: [display, gid, morph, translit, gloss]
my %GFORM;  # gid => morph => form => count
for my $vid (@vorder) {
  my @T;
  my $first = 1;
  for my $r (@{ $VB{$vid}{grc} }) {
    if (!$first) { my (undef, $c, $v) = split / /, $r; my $lab = $c == $VB{$vid}{c} ? $v : "$c:$v"; push @T, ["⁽$lab⁾", '', '', '', '']; }
    $first = 0;
    for my $tok (split ' ', $lxx{$r} // '') {
      my $w = $tok; $w =~ s/[^\p{L}\p{M}ʼ’']//g; $w =~ s/[ʼ’']+$//;
      if ($w eq '') { if (@T) { $T[-1][0] .= " $tok"; } next; }
      my ($gid, $morph) = @{ analyze_greek($w) };
      push @T, [ $tok, $gid, $morph, gtranslit($w), '' ];
      my $plain = $w; $plain =~ s/[\[\]]//g;
      $GFORM{$gid}{$morph}{$plain}++ if $gid ne '' && $morph ne '';
    }
  }
  $GD{$vid} = \@T;
}
print STDERR "Greek words analysed: ", join(', ', map { "$_ $gstat{$_}" } sort keys %gstat), " (unique forms)\n";

# ---------------------------------------------------------------- Latin morphology (Whitaker)
print STDERR "Loading Whitaker's WORDS data...\n";
my $LM = LatinMorph->new($SRC);
my (%form_id, @forms);
my %LT;   # vid => [ items ] (string or [surface, formId])
for my $vid (@vorder) {
  my @items;
  my $first = 1;
  for my $r (@{ $VB{$vid}{lat} }) {
    my (undef, $c, $v) = split / /, $r;
    push @items, " ⁽" . ($c == $VB{$vid}{c} ? $v : "$c:$v") . "⁾ " unless $first;
    $first = 0;
    my $text = $vulg{$r} // '';
    while ($text =~ /(\p{L}+)|([^\p{L}]+)/g) {
      if (defined $1) {
        my $w = $1; my $nf = LatinMorph::norm($w);
        my $id = $form_id{$nf};
        if (!defined $id) { $id = $form_id{$nf} = scalar @forms; push @forms, { nf => $nf, sample => $w }; }
        push @items, [$w, $id];
      } else { push @items, $2; }
    }
  }
  $LT{$vid} = \@items;
}
print STDERR "Unique Latin forms: ", scalar(@forms), "\n";
for my $f (@forms) {
  my $a = $LM->analyze($f->{sample});
  $f->{tack} = $a->{tackon};
  $f->{cands} = [ @{ $a->{entries} }[0 .. ($#{ $a->{entries} } < 5 ? $#{ $a->{entries} } : 5)] ];
}
print STDERR "Latin forms without analysis: ", scalar(grep { !@{ $_->{cands} } } @forms), "\n";

my %DT;   # vid => [ items ]
for my $vid (@vorder) {
  my @items; my $first = 1;
  for my $r (@{ $VB{$vid}{lat} }) {
    my (undef, $c, $v) = split / /, $r;
    push @items, " ⁽" . ($c == $VB{$vid}{c} ? $v : "$c:$v") . "⁾ " unless $first;
    $first = 0;
    my $text = $dra{$r} // '';
    while ($text =~ /([\p{L}][\p{L}’']*)|([^\p{L}]+)/g) { if (defined $1) { push @items, [$1]; } else { push @items, $2; } }
  }
  $DT{$vid} = \@items;
}

# ---------------------------------------------------------------- word alignment (IBM Model 1, both directions)
sub model1 {
  my ($pairs, $src_i, $tgt_i, $iters) = @_;
  my %t; my %tv;
  for my $p (@$pairs) { $tv{$_} = 1 for @{ $p->[$tgt_i] }; }
  my $init = 1 / scalar(keys %tv);
  for my $it (1 .. $iters) {
    my (%count, %total);
    for my $p (@$pairs) {
      my @s = ('NULL', @{ $p->[$src_i] });
      for my $tw (@{ $p->[$tgt_i] }) {
        my @v = map { $t{$_}{$tw} // $init } @s;
        my $z = 0; $z += $_ for @v;
        for my $k (0 .. $#s) { my $c = $v[$k] / $z; $count{ $s[$k] }{$tw} += $c; $total{ $s[$k] } += $c; }
      }
    }
    %t = ();
    for my $s (keys %count) { my $tot = $total{$s}; while (my ($tw, $c) = each %{ $count{$s} }) { my $v = $c / $tot; $t{$s}{$tw} = $v if $v > 1e-4; } }
  }
  return \%t;
}
sub align_pairs {
  my ($pairs, $label, $thresh) = @_;
  print STDERR "Aligning $label (", scalar(@$pairs), " verses)...\n";
  my $t_ab = model1($pairs, 1, 0, 5);
  my $t_ba = model1($pairs, 0, 1, 5);
  my (%A2B, %B2A); my ($ok, $tot) = (0, 0);
  for my $p (@$pairs) {
    my ($A, $B, $vid) = @$p;
    my $na = @$A; my $nb = @$B;
    my @S;
    for my $j (0 .. $na - 1) { for my $i (0 .. $nb - 1) {
      my $x = $t_ab->{ $B->[$i] }{ $A->[$j] } // 0; my $y = $t_ba->{ $A->[$j] }{ $B->[$i] } // 0;
      my $d = abs(($j + 0.5) / $na - ($i + 0.5) / $nb);
      $S[$j][$i] = sqrt($x * $y) * (1 - 0.8 * $d) + 0.000001 * (1 - $d);
    } }
    my @a2b = (-1) x $na; my @b2a = map { [] } 1 .. $nb;
    for my $j (0 .. $na - 1) {
      my ($bi, $bs) = (-1, 0);
      for my $i (0 .. $nb - 1) { ($bi, $bs) = ($i, $S[$j][$i]) if $S[$j][$i] > $bs; }
      $tot++; if ($bs >= $thresh) { $a2b[$j] = $bi; $ok++; }
    }
    for my $i (0 .. $nb - 1) {
      my ($bj, $bs) = (-1, 0);
      for my $j (0 .. $na - 1) { ($bj, $bs) = ($j, $S[$j][$i]) if $S[$j][$i] > $bs; }
      my %set; $set{$_} = 1 for grep { $a2b[$_] == $i } 0 .. $na - 1;
      $set{$bj} = 1 if $bs >= $thresh && $bj >= 0 && $a2b[$bj] == -1;
      $b2a[$i] = [ sort { $a <=> $b } keys %set ];
    }
    $A2B{$vid} = \@a2b; $B2A{$vid} = \@b2a;
  }
  printf STDERR "  %s: %d / %d tokens aligned (%.1f%%)\n", $label, $ok, $tot, 100 * $ok / ($tot || 1);
  return (\%A2B, \%B2A);
}
sub lat_key { my $f = $forms[ $_[0] ]; return @{ $f->{cands} } ? 'E' . $f->{cands}[0]{id} : 'F' . $f->{nf}; }
sub grk_key { my $g = $_[0]; return $g->[1] ne '' ? 'S' . $g->[1] : 'W' . gkey($g->[0]); }
sub heb_key { my $h = $_[0]; return $h->[1] ne '' ? 'H' . $h->[1] : 'W' . $h->[0]; }
sub eng_key { my $w = lc $_[0]; $w =~ s/['’]s$//; $w =~ s/(eth|est)$// if length($w) > 5; return $w; }
my $LW = sub { [ map { lat_key($_->[1]) } grep { ref } @{ $LT{$_[0]} } ] };
# Greek token index lists without the verse-part labels
my %GREAL; for my $vid (@vorder) { $GREAL{$vid} = [ grep { $GD{$vid}[$_][0] !~ /^⁽/ } 0 .. $#{ $GD{$vid} } ]; }

# A Hebrew word often carries a conjunction, preposition, article and pronoun suffix ("and in his land"), which Latin
# and Greek write as separate words. For alignment each Hebrew word is split into those pieces, and the links found
# for the pieces are then credited to the whole word.
my %HPRE = map { $_ => 1 } qw(Conj-w Conj Prep-b Prep-l Prep-k Prep-m Art Interrog Prep);
sub heb_pieces {
  my ($h) = @_;
  my @parts = grep { $_ ne '' } split /\s*[|,]\s*/, $h->[2];
  my @k; my $main = 0;
  for my $p (@parts) {
    if ($HPRE{$p} && !$main && @parts > 1) { push @k, "P:$p"; }
    elsif ($p =~ /^[123][mfc][sp]$/ && $main) { push @k, "S:$p"; }
    elsif (!$main) { push @k, heb_key($h); $main = 1; }
  }
  push @k, heb_key($h) unless $main;
  return @k;
}
my %HEXP;   # vid => [ Hebrew word index for each piece ]
my (@p_lh, @p_lg, @p_gh, @p_dl);
for my $vid (@vorder) {
  my $l = $LW->($vid);
  my @g = map { grk_key($GD{$vid}[$_]) } @{ $GREAL{$vid} };
  my (@h, @map);
  if ($HD{$vid}) { my $H = $HD{$vid}{H}; for my $i (0 .. $#$H) { my @k = heb_pieces($H->[$i]); push @h, @k; push @map, ($i) x @k; } }
  $HEXP{$vid} = \@map;
  push @p_lh, [$l, \@h, $vid] if @$l && @h;
  push @p_lg, [$l, \@g, $vid] if @$l && @g;
  push @p_gh, [\@g, \@h, $vid] if @g && @h;
  my @e = map { eng_key($_->[0]) } grep { ref } @{ $DT{$vid} };
  push @p_dl, [\@e, $l, $vid] if @e && @$l;
}
# Credit links to Hebrew pieces to their whole words: A2B values and B2A keys become Hebrew word indices.
sub collapse_heb {
  my ($A2B, $B2A) = @_;
  for my $vid (keys %$A2B) {
    my $map = $HEXP{$vid}; my $nh = @{ $HD{$vid}{H} };
    $A2B->{$vid} = [ map { $_ >= 0 ? $map->[$_] : -1 } @{ $A2B->{$vid} } ];
    my @b = map { {} } 1 .. $nh;
    for my $e (0 .. $#{ $B2A->{$vid} }) { $b[ $map->[$e] ]{$_} = 1 for @{ $B2A->{$vid}[$e] }; }
    $B2A->{$vid} = [ map { [ sort { $a <=> $b } keys %$_ ] } @b ];
  }
}
my ($L2H, $H2L) = align_pairs(\@p_lh, 'Latin <-> Hebrew', 0.04);
collapse_heb($L2H, $H2L);
my ($L2G, $G2L) = align_pairs(\@p_lg, 'Latin <-> Greek', 0.04);
my ($G2H, $H2G) = align_pairs(\@p_gh, 'Greek <-> Hebrew', 0.04);
collapse_heb($G2H, $H2G);
my ($DRA2LAT, $LAT2DRA) = align_pairs(\@p_dl, 'Douay-Rheims <-> Latin', 0.03);

# ---------------------------------------------------------------- Greek lexicon (Strong's + LSJ)
my %lsj_def;
{
  my %want; for my $l (@lsj_need) { $want{ NFC($l) } = 1; $want{ gbare($l) } //= 1; }
  my %BETA = (a=>'α',b=>'β',g=>'γ',d=>'δ',e=>'ε',z=>'ζ',h=>'η',q=>'θ',i=>'ι',k=>'κ',l=>'λ',m=>'μ',n=>'ν',c=>'ξ',o=>'ο',p=>'π',r=>'ρ',s=>'σ',t=>'τ',u=>'υ',f=>'φ',x=>'χ',y=>'ψ',w=>'ω',v=>'ϝ');
  my %DIA = (')' => "\x{313}", '(' => "\x{314}", '/' => "\x{301}", '\\' => "\x{300}", '=' => "\x{342}", '+' => "\x{308}", '|' => "\x{345}");
  my $beta = sub {
    my $s = lc shift; $s =~ s/\d+$//; $s =~ s/[\^_]//g;
    my $o = ''; my $cap = 0;
    for my $ch (split //, $s) {
      if ($ch eq '*') { $cap = 1; next; }
      if ($BETA{$ch}) { $o .= $cap ? uc $BETA{$ch} : $BETA{$ch}; $cap = 0; }
      elsif ($DIA{$ch}) { $o .= $DIA{$ch}; }
    }
    $o =~ s/σ$/ς/;
    return NFC($o);
  };
  opendir my $dh, "$SRC/lsj" or die "$SRC/lsj: $!";
  for my $f (sort grep { /\.xml$/ } readdir $dh) {
    open my $fh, '<:utf8', "$SRC/lsj/$f" or die; local $/; my $x = <$fh>;
    while ($x =~ /<entryFree[^>]*?key="([^"]+)"[^>]*>(.*?)<\/entryFree>/gs) {
      my ($key, $body) = ($1, $2);
      my $lem = $beta->($key);
      my $hit = $want{$lem} ? $lem : $want{ gbare($lem) } ? gbare($lem) : undef;
      next unless $hit && !$lsj_def{$hit};
      my @tr;
      while ($body =~ /<tr[^>]*>(.*?)<\/tr>/gs) {
        my $t = $1; $t =~ s/<[^>]+>//g; $t =~ s/\s+/ /g; $t =~ s/^\s+|\s+$//g; $t =~ s/[,;:]$//;
        next if $t eq "" || $t =~ /^[A-Z][\w.]*\.$/ || $t =~ /-$/ || length($t) > 80 || ($t !~ / / && length($t) < 4) || $t =~ /^(the|that|which|with|from|into|upon|also|then)$/i;
        push @tr, $t unless grep { lc $_ eq lc $t } @tr;
        last if @tr >= 6;
      }
      my $def = join '; ', @tr;
      if ($def eq '') { my $t = $body; $t =~ s/<bibl.*?<\/bibl>//gs; $t =~ s/<cit.*?<\/cit>//gs; $t =~ s/<[^>]+>//g; $t =~ s/\s+/ /g; $t =~ s/^\s+//; $def = substr($t, 0, 160); }
      $lsj_def{$hit} = $def;
    }
  }
  printf STDERR "LSJ definitions found for %d of %d Septuagint words outside Strong's\n", scalar(grep { $lsj_def{ NFC($_) } || $lsj_def{ gbare($_) } } @lsj_need), scalar @lsj_need;
}

# ---------------------------------------------------------------- glosses for Greek words, Latin sense choice, fallback links
my %STOP = map { $_ => 1 } qw(the a an of to and in on at by for with from is are be was were he she it they them his her its their this that who which what as or not no);
sub words_of { my %w; for (split /[^a-z]+/, lc($_[0] // '')) { next if length($_) < 2 || $STOP{$_}; my $x = $_; $x =~ s/(ing|ed|es|s)$// if length($x) > 4; $w{$x} = 1; } return \%w; }
sub hdef { my $s = $SH->{"H$_[0]"} or return ''; join ' ', $s->{kjv_def} // '', $s->{strongs_def} // '' }
sub gdef { my $id = shift; if ($id =~ /^\d+$/) { my $s = $SG->{"G$id"} or return ''; return join ' ', $s->{kjv_def} // '', $s->{strongs_def} // ''; } return $custom_def{$id} if $custom_def{$id}; my $l = $glemma{$id} // ''; return $lsj_def{ NFC($l) } // $lsj_def{ gbare($l) } // ''; }

# Greek token glosses: the BSB English of the aligned Hebrew word, else the Douay-Rheims words of the aligned Latin word.
for my $vid (@vorder) {
  my $real = $GREAL{$vid};
  my $gh = $G2H->{$vid}; my $gl = $L2G->{$vid} ? $G2L->{$vid} : undef;
  my @dw = grep { ref } @{ $DT{$vid} };
  for my $k (0 .. $#$real) {
    my $tok = $GD{$vid}[ $real->[$k] ];
    my $g = '';
    if ($gh && $gh->[$k] >= 0) { $g = $HD{$vid}{H}[ $gh->[$k] ][4]; $g = '' if $g eq '-'; }
    if ($g eq '' && $gl && @{ $gl->[$k] // [] }) {
      my @e = map { @{ $LAT2DRA->{$vid}[$_] // [] } } @{ $gl->[$k] };
      $g = join ' ', map { $dw[$_][0] } grep { $dw[$_] && $dw[$_][0] !~ /^(the|a|an)$/i } sort { $a <=> $b } keys %{ { map { $_ => 1 } @e } };
    }
    $tok->[4] = $g;
  }
}

# hub of each verse: the Hebrew when there is one, else the Greek
my (%L2HUB, %HUB2L);
for my $vid (@vorder) {
  if ($HD{$vid} && $L2H->{$vid}) { $L2HUB{$vid} = $L2H->{$vid}; $HUB2L{$vid} = $H2L->{$vid}; }
  elsif ($L2G->{$vid}) {   # Greek hub: map token positions back to full token indices (with labels)
    my $real = $GREAL{$vid};
    $L2HUB{$vid} = [ map { $_ >= 0 ? $real->[$_] : -1 } @{ $L2G->{$vid} } ];
    my @b2a = map { [] } @{ $GD{$vid} };
    $b2a[ $real->[$_] ] = $G2L->{$vid}[$_] for 0 .. $#$real;
    $HUB2L{$vid} = \@b2a;
  }
}
my $fallback = 0; my (%hubdef_cache, %mean_cache);
for my $vid (@vorder) {
  my $l2h = $L2HUB{$vid} or next; my $h2l = $HUB2L{$vid};
  my $hebhub = $HD{$vid} && $L2H->{$vid};
  my $HUB = $hebhub ? $HD{$vid}{H} : $GD{$vid};
  my @lw = grep { ref } @{ $LT{$vid} };
  my %used; $used{$_} = 1 for grep { $_ >= 0 } @$l2h;
  for my $j (0 .. $#lw) {
    next if $l2h->[$j] >= 0;
    my $f = $forms[ $lw[$j][1] ];
    next unless @{ $f->{cands} };
    my %mw; my @cc = @{ $f->{cands} }; splice(@cc, 3) if @cc > 3;
    for my $c (@cc) { my $w = $mean_cache{ $c->{id} } //= words_of($LM->entry($c->{id})->{mean}); $mw{$_} = 1 for keys %$w; }
    my ($bi, $bs) = (-1, 0);
    for my $i (0 .. $#$HUB) {
      my $h = $HUB->[$i];
      next if $h->[1] eq '' || $h->[1] eq '853' || $h->[1] eq '3588';
      my $hw = $hubdef_cache{ ($hebhub ? 'H' : 'G') . "$h->[1]|$h->[4]" } //= words_of(join ' ', $h->[4], $hebhub ? hdef($h->[1]) : gdef($h->[1]));
      my $ov = grep { $mw{$_} } keys %$hw; next unless $ov;
      my $d = abs(($j + 0.5) / @lw - ($i + 0.5) / @$HUB); next if $d > 0.3;
      my $s = $ov + ($used{$i} ? 0 : 0.5) - 3 * $d;
      ($bi, $bs) = ($i, $s) if $s > $bs;
    }
    if ($bi >= 0 && $bs >= 0.8) { $l2h->[$j] = $bi; $h2l->[$bi] = [ sort { $a <=> $b } (@{ $h2l->[$bi] // [] }, $j) ]; $used{$bi} = 1; $fallback++; }
  }
}
print STDERR "Dictionary fallback links added: $fallback\n";

my %token_choice;
for my $vid (@vorder) {
  my @words = grep { ref } @{ $LT{$vid} };
  my $l2h = $L2HUB{$vid} // [];
  my $hebhub = $HD{$vid} && $L2H->{$vid};
  my $HUB = $hebhub ? $HD{$vid}{H} : $GD{$vid};
  my @dw = grep { ref } @{ $DT{$vid} };
  my @choice;
  for my $j (0 .. $#words) {
    my $cands = $forms[ $words[$j][1] ]{cands};
    if (@$cands < 2) { push @choice, 0; next; }
    my @txt;
    if (defined $l2h->[$j] && $l2h->[$j] >= 0) { my $h = $HUB->[ $l2h->[$j] ]; push @txt, $h->[4], ($hebhub ? hdef($h->[1]) : gdef($h->[1])); }
    push @txt, map { $dw[$_][0], $dw[$_][0] } @{ $LAT2DRA->{$vid}[$j] // [] };
    if (!@txt) { push @choice, 0; next; }
    my $gw = words_of(join ' ', @txt);
    my ($best, $bs) = (0, -1e9);
    for my $ci (0 .. $#$cands) {
      my $mw = $mean_cache{ $cands->[$ci]{id} } //= words_of($LM->entry($cands->[$ci]{id})->{mean});
      my $ov = grep { $mw->{$_} } keys %$gw;
      my $s = $cands->[$ci]{score} + 3 * $ov;
      ($best, $bs) = ($ci, $s) if $s > $bs;
    }
    push @choice, $best;
  }
  $token_choice{$vid} = \@choice;
}

# ---------------------------------------------------------------- output: Latin lexicon
my (%entry_out, @entry_list);
sub entry_ix {
  my $id = shift;
  return $entry_out{$id} if exists $entry_out{$id};
  my $e = $LM->entry($id); my $mean = $e->{mean}; $mean =~ s/;\s*$//;
  push @entry_list, [ $LM->citation($id), $LM->posname($id), $mean ];
  return $entry_out{$id} = $#entry_list;
}
my @forms_out = map { [ $_->{tack} // '', [ map { [ entry_ix($_->{id}), @{ $_->{parses} } ] } @{ $_->{cands} } ] ] } @forms;

# ---------------------------------------------------------------- output: books
my (%conc_h, %conc_g, %conc_l);
my @verse_index;
my (%used_h, %used_g);
my @book_meta;
my %gref_label = (DNG => '', SUS => 'Susanna ', BEL => 'Bel ', EPJ => 'Letter of Jeremiah ', ESG => '');
for my $bk (@BOOKS) {
  my ($code, $name, $kind) = @$bk;
  my @chapters;
  my @vids = grep { $VB{$_}{code} eq $code } @vorder;
  for my $vid (@vids) {
    my $B = $VB{$vid};
    my $gn = $N0 + scalar @verse_index;
    push @verse_index, "$code.$B->{c}.$B->{v}";
    # Latin
    my $l2h = $L2HUB{$vid} // []; my $ch = $token_choice{$vid} // [];
    my ($j, @Lout, %seen_e) = (0);
    for my $it (@{ $LT{$vid} }) {
      if (!ref $it) { push @Lout, $it; next; }
      my $c = $ch->[$j] // 0; my $f = $forms_out[ $it->[1] ];
      if (@{ $f->[1] }) { my $eix = $f->[1][$c][0]; push @{ $conc_l{$eix} }, $gn unless $seen_e{$eix}++; }
      push @Lout, [ $it->[0], $it->[1], $l2h->[$j] // -1, $c, $LAT2DRA->{$vid}[$j] // [] ];
      $j++;
    }
    my $da = $DRA2LAT->{$vid} // []; my $dj = 0;
    my @Dout = map { ref $_ ? [ $_->[0], (lc($_->[0]) =~ /^(the|a|an)$/ ? ($dj++, -1)[1] : $da->[$dj++] // -1) ] : $_ } @{ $DT{$vid} };
    # Greek
    # Greek words: [word, lexicon id, parsing] plus, only where it cannot be taken from the linked Hebrew word, ["", gloss].
    # (The app works out transliterations and Hebrew-derived glosses itself, which keeps the files smaller.)
    my $ghl = $G2H->{$vid}; my %hlinked; if ($ghl) { my $real = $GREAL{$vid}; $hlinked{ $real->[$_] } = 1 for grep { $ghl->[$_] >= 0 } 0 .. $#$real; }
    my @G = map { my $t = $GD{$vid}[$_]; ($t->[4] ne "" && !$hlinked{$_}) ? [ @$t[0, 1, 2], "", $t->[4] ] : [ @$t[0, 1, 2] ] } 0 .. $#{ $GD{$vid} };
    my %seen_g;
    for my $g (@G) { next if $g->[1] eq ''; $used_g{ $g->[1] } = 1; push @{ $conc_g{ $g->[1] } }, $gn unless $seen_g{ $g->[1] }++; }
    my $out = { v => $B->{v}, n => $gn, g => \@G, l => \@Lout, d => \@Dout, e => [], ga => $HUB2L{$vid} // [] };
    if (my $H = $HD{$vid}) {
      my %seen_h;
      for my $h (@{ $H->{H} }) { next if $h->[1] eq ''; $used_h{ $h->[1] } = 1; push @{ $conc_h{ $h->[1] } }, $gn unless $seen_h{ $h->[1] }++; }
      $out->{e} = $H->{E};
      $out->{hb} = $H->{H} if @{ $H->{H} };   # (a few verses, e.g. Nehemiah 7:68, are in the BSB but not in the Hebrew)
      $out->{h} = $H->{hdg} if $H->{hdg} ne '';
      $out->{x} = $H->{xref} if $H->{xref} ne '';
      if (!@{ $H->{H} }) { }
      elsif (my $gh = $G2H->{$vid}) { my $real = $GREAL{$vid}; my @m = (-1) x @G; $m[ $real->[$_] ] = $gh->[$_] for 0 .. $#$real; $out->{gh} = \@m; }
      else { $out->{gh} = [ (-1) x @G ]; }
    }
    # references in the other numberings, where they differ from this verse's own
    my $own = "$B->{c}.$B->{v}";
    my @vr = map { my (undef, $c, $v) = split / /; "$c.$v" } @{ $B->{lat} };
    $out->{vr} = \@vr unless @vr == 1 && $vr[0] eq $own;
    my @gr = map { my ($b, $c, $v) = split / /; ($gref_label{$b} // '') . "$c.$v" } @{ $B->{grc} };
    $out->{gr} = \@gr if @gr && !(@gr == 1 && $gr[0] eq $own);
    if ($kind eq 'V') { my @hr = map { my (undef, $c, $v) = split / /; "$c.$v" } @{ $B->{heb} // [] }; $out->{hr} = \@hr if @hr && !(@hr == 1 && $hr[0] eq $own); }
    $out->{vp} = 1 if $B->{lp};
    $out->{gp} = 1 if $B->{gp};
    $out->{hp} = 1 if $B->{hp};
    push @{ $chapters[ $B->{c} - 1 ] }, $out;
  }
  $chapters[$_] //= [] for 0 .. $#chapters;
  my $data = { code => $code, name => $name, dra => $bk->[6], latin => $bk->[7], greek => $bk->[8], hebrew => $bk->[9], chapters => \@chapters };
  open my $fh, '>:raw', "$OUT/book_$code.js" or die $!;
  print $fh "NTDATA.addBook(", $json->encode($data), ");\n";
  close $fh;
  # chapter verse lists: a count when the verses run 1..n, else the list itself
  my @cv = map { my @v = map { $_->{v} } @$_; (join(',', @v) eq join(',', 1 .. scalar @v)) ? scalar @v : \@v } @chapters;
  push @book_meta, [ $code, $name, $bk->[7], $bk->[8], $bk->[6], \@cv, $bk->[9], ($kind eq 'D' ? 0 : 1) ];
  printf STDERR "wrote %s (%d chapters, %d verses)\n", $code, scalar @chapters, scalar @vids;
}

# ---------------------------------------------------------------- output: lexicon
my %hlex;
my %hgloss;
for my $vid (@vorder) { next unless $HD{$vid}; for my $h (@{ $HD{$vid}{H} }) { next if $h->[1] eq ''; my $t = $h->[4]; $t =~ s/[\[\]]//g; $t =~ s/^\s+|\s+$//g; next if $t eq '' || $t eq '-' || $t =~ /^\.\s*\.\s*\./; $hgloss{ $h->[1] }{ lc $t }++; } }
for my $s (keys %used_h) {
  my $e = $SH->{"H$s"};
  my $r = $e ? [ $e->{lemma} // '', $e->{xlit} // '', $e->{strongs_def} // '', $e->{kjv_def} // '', $e->{derivation} // '' ] : [ '', '', '', '', '' ];
  s/^\s+|\s+$//g for @$r;
  my $h = $hgloss{$s} // {};
  my @top = grep { defined } (sort { $h->{$b} <=> $h->{$a} || $a cmp $b } keys %$h)[0 .. 7];
  push @$r, join('; ', map { "$_ ($h->{$_})" } @top);
  $hlex{$s} = $r;
}
my %ggloss;
for my $vid (@vorder) { for my $g (@{ $GD{$vid} }) { next if $g->[1] eq '' || $g->[4] eq ''; my $t = lc $g->[4]; $t =~ s/[\[\]]//g; $t =~ s/^\s+|\s+$//g; $ggloss{ $g->[1] }{$t}++ if $t ne '' && $t !~ /^[.\s]+$/ && $t ne '-'; } }
my %glex;
for my $id (keys %used_g) {
  my $r;
  if ($id =~ /^\d+$/) {
    my $e = $SG->{"G$id"};
    $r = $e ? [ $e->{lemma} // '', $e->{translit} // '', ($e->{strongs_def} // '') =~ s/^\s+|\s+$//gr, $e->{kjv_def} // '', $e->{derivation} // '' ] : [ '', '', '', '', '' ];
  } else {
    my $l = $glemma{$id};
    $r = [ $l, gtranslit($l), gdef($id), '', '' ];
  }
  my $h = $ggloss{$id} // {};
  my @top = grep { defined } (sort { $h->{$b} <=> $h->{$a} || $a cmp $b } keys %$h)[0 .. 7];
  push @$r, join('; ', map { "$_ ($h->{$_})" } @top);
  $glex{$id} = $r;
}
my %mdesc = %morph_desc;
for my $vid (@vorder) { for my $g (@{ $GD{$vid} }) { $mdesc{ $g->[2] } //= gdesc($g->[2]) if $g->[2] ne ''; } }
sub enc_list { my $last = 0; return join ',', map { my $d = $_ - $last; $last = $_; $d } @{ $_[0] }; }
open my $lx, '>:raw', "$OUT/lexicon_ot.js" or die $!;
print $lx "NTDATA.setLexiconOT(", fix_typos($json->encode({
  verses => \@verse_index, n0 => $N0, hebrew => \%hlex, greek => \%glex, morph => \%mdesc,
  latinEntries => \@entry_list, latinForms => \@forms_out,
  concHebrew => { map { $_ => enc_list($conc_h{$_}) } keys %conc_h },
  concGreek => { map { $_ => enc_list($conc_g{$_}) } keys %conc_g },
  concLatin => { map { $_ => enc_list($conc_l{$_}) } keys %conc_l },
})), ");\n";
close $lx;
# book list (small; the app loads it at start so the Old Testament books can be listed before their data is needed)
open my $bm, '>:raw', "$OUT/books_ot.js" or die $!;
print $bm "NTDATA.setBooksOT(", $json->encode({ books => \@book_meta, n0 => $N0, count => scalar @verse_index }), ");\n";
close $bm;

# ---------------------------------------------------------------- output: parsing tables
{
  my @ent = map { my $id = $_; my $e = $LM->entry($id); ($e->{unique} || !$e->{stems}) ? 0 : [ $e->{pos}, $e->{p}, $e->{stems} ] }
            sort { $entry_out{$a} <=> $entry_out{$b} } keys %entry_out;
  my %want = map { $_ => 1 } qw(N ADJ V VPAR PRON NUM SUPINE);
  my @infl;
  for my $end (sort keys %{ $LM->{infl} }) {
    for my $i (@{ $LM->{infl}{$end} }) {
      next unless $want{ $i->{pos} };
      next if $i->{age} =~ /^[ABH]$/ && $i->{freq} ne 'A';
      push @infl, [ $end, $i->{pos}, $i->{p}, $i->{key} + 0, $i->{freq}, $i->{age} ];
    }
  }
  my $pick = sub { my $h = shift; my @w = sort { $h->{$b} <=> $h->{$a} || $a cmp $b } keys %$h; my @lower = grep { $_ eq lc $_ } @w; @lower ? $lower[0] : $w[0] };
  my (%gf, %hf);
  for my $s (keys %GFORM) { for my $m (keys %{ $GFORM{$s} }) { $gf{$s}{$m} = $pick->($GFORM{$s}{$m}); } }
  for my $s (keys %GHEB) { for my $m (keys %{ $GHEB{$s} }) { $hf{$s}{$m} = $pick->($GHEB{$s}{$m}); } }
  open my $ph, '>:raw', "$OUT/paradigms_ot.js" or die $!;
  print $ph "NTDATA.setParadigmsOT(", $json->encode({ latin => { ent => \@ent, infl => \@infl }, greek => \%gf, hebrew => \%hf }), ");\n";
  close $ph;
  printf STDERR "paradigms: %d Latin entries, %d Greek lemmas, %d Hebrew lemmas\n", scalar @ent, scalar keys %gf, scalar keys %hf;
}
print STDERR "done.\n";
