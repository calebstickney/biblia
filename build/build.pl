#!/usr/bin/perl
# Builds the data files for the New Testament study app.
#
#   perl build.pl <source-dir> <output-dir>
#
# <source-dir> must contain:
#   bsb_tables.tsv                 Berean Standard Bible + Berean Interlinear tables (public domain)
#                                  https://bereanbible.com/bsb_tables.tsv
#   vuc/latVUC_vpl.txt             Clementine Vulgate, verse-per-line (public domain)
#                                  https://ebible.org/Scriptures/latVUC_vpl.zip
#   strongs-greek-dictionary.js    Strong's Greek Dictionary (Open Scriptures, CC-BY-SA)
#   strongsgreek.xml               the same dictionary, MorphGNT edition (https://github.com/morphgnt/strongs-dictionary-xml),
#                                  used to restore the Greek words and Hebrew references the Open Scriptures edition drops
#   DICTLINE.GEN INFLECTS.LAT UNIQUES.LAT   William Whitaker's WORDS data files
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
die "usage: build.pl <source-dir> <output-dir>\n" unless $SRC && $OUT;
mkdir $OUT;

my $json = JSON::PP->new->utf8->canonical;
my %GFORMS;   # strong => morph code => surface form => count (for the Greek parsing tables)

# ---------------------------------------------------------------- books
my @BOOKS = (
 # code  English          BSB name           Vulgate  Latin title                              Greek title
 ['MAT','Matthew','Matthew','MAT','Evangelium secundum Matthæum','ΚΑΤΑ ΜΑΘΘΑΙΟΝ'],
 ['MRK','Mark','Mark','MAR','Evangelium secundum Marcum','ΚΑΤΑ ΜΑΡΚΟΝ'],
 ['LUK','Luke','Luke','LUK','Evangelium secundum Lucam','ΚΑΤΑ ΛΟΥΚΑΝ'],
 ['JHN','John','John','JOH','Evangelium secundum Joannem','ΚΑΤΑ ΙΩΑΝΝΗΝ'],
 ['ACT','Acts','Acts','ACT','Actus Apostolorum','ΠΡΑΞΕΙΣ ΑΠΟΣΤΟΛΩΝ'],
 ['ROM','Romans','Romans','ROM','Epistola B. Pauli Apostoli ad Romanos','ΠΡΟΣ ΡΩΜΑΙΟΥΣ'],
 ['1CO','1 Corinthians','1 Corinthians','1CO','Epistola B. Pauli Apostoli ad Corinthios Prima','ΠΡΟΣ ΚΟΡΙΝΘΙΟΥΣ Α'],
 ['2CO','2 Corinthians','2 Corinthians','2CO','Epistola B. Pauli Apostoli ad Corinthios Secunda','ΠΡΟΣ ΚΟΡΙΝΘΙΟΥΣ Β'],
 ['GAL','Galatians','Galatians','GAL','Epistola B. Pauli Apostoli ad Galatas','ΠΡΟΣ ΓΑΛΑΤΑΣ'],
 ['EPH','Ephesians','Ephesians','EPH','Epistola B. Pauli Apostoli ad Ephesios','ΠΡΟΣ ΕΦΕΣΙΟΥΣ'],
 ['PHP','Philippians','Philippians','PHI','Epistola B. Pauli Apostoli ad Philippenses','ΠΡΟΣ ΦΙΛΙΠΠΗΣΙΟΥΣ'],
 ['COL','Colossians','Colossians','COL','Epistola B. Pauli Apostoli ad Colossenses','ΠΡΟΣ ΚΟΛΟΣΣΑΕΙΣ'],
 ['1TH','1 Thessalonians','1 Thessalonians','1TH','Epistola B. Pauli Apostoli ad Thessalonicenses Prima','ΠΡΟΣ ΘΕΣΣΑΛΟΝΙΚΕΙΣ Α'],
 ['2TH','2 Thessalonians','2 Thessalonians','2TH','Epistola B. Pauli Apostoli ad Thessalonicenses Secunda','ΠΡΟΣ ΘΕΣΣΑΛΟΝΙΚΕΙΣ Β'],
 ['1TI','1 Timothy','1 Timothy','1TI','Epistola B. Pauli Apostoli ad Timotheum Prima','ΠΡΟΣ ΤΙΜΟΘΕΟΝ Α'],
 ['2TI','2 Timothy','2 Timothy','2TI','Epistola B. Pauli Apostoli ad Timotheum Secunda','ΠΡΟΣ ΤΙΜΟΘΕΟΝ Β'],
 ['TIT','Titus','Titus','TIT','Epistola B. Pauli Apostoli ad Titum','ΠΡΟΣ ΤΙΤΟΝ'],
 ['PHM','Philemon','Philemon','PHM','Epistola B. Pauli Apostoli ad Philemonem','ΠΡΟΣ ΦΙΛΗΜΟΝΑ'],
 ['HEB','Hebrews','Hebrews','HEB','Epistola B. Pauli Apostoli ad Hebræos','ΠΡΟΣ ΕΒΡΑΙΟΥΣ'],
 ['JAS','James','James','JAM','Epistola Catholica B. Jacobi Apostoli','ΙΑΚΩΒΟΥ'],
 ['1PE','1 Peter','1 Peter','1PE','Epistola B. Petri Apostoli Prima','ΠΕΤΡΟΥ Α'],
 ['2PE','2 Peter','2 Peter','2PE','Epistola B. Petri Apostoli Secunda','ΠΕΤΡΟΥ Β'],
 ['1JN','1 John','1 John','1JO','Epistola B. Joannis Apostoli Prima','ΙΩΑΝΝΟΥ Α'],
 ['2JN','2 John','2 John','2JO','Epistola B. Joannis Apostoli Secunda','ΙΩΑΝΝΟΥ Β'],
 ['3JN','3 John','3 John','3JO','Epistola B. Joannis Apostoli Tertia','ΙΩΑΝΝΟΥ Γ'],
 ['JUD','Jude','Jude','JUD','Epistola Catholica B. Judæ Apostoli','ΙΟΥΔΑ'],
 ['REV','Revelation','Revelation','REV','Apocalypsis B. Joannis Apostoli','ΑΠΟΚΑΛΥΨΙΣ ΙΩΑΝΝΟΥ'],
);
my %DRA_TITLE = (
 MAT => 'The Holy Gospel of Jesus Christ according to Saint Matthew', MRK => 'The Holy Gospel of Jesus Christ according to Saint Mark',
 LUK => 'The Holy Gospel of Jesus Christ according to Saint Luke', JHN => 'The Holy Gospel of Jesus Christ according to Saint John',
 ACT => 'The Acts of the Apostles', ROM => 'The Epistle of Saint Paul the Apostle to the Romans',
 '1CO' => 'The First Epistle of Saint Paul to the Corinthians', '2CO' => 'The Second Epistle of Saint Paul to the Corinthians',
 GAL => 'The Epistle of Saint Paul to the Galatians', EPH => 'The Epistle of Saint Paul to the Ephesians',
 PHP => 'The Epistle of Saint Paul to the Philippians', COL => 'The Epistle of Saint Paul to the Colossians',
 '1TH' => 'The First Epistle of Saint Paul to the Thessalonians', '2TH' => 'The Second Epistle of Saint Paul to the Thessalonians',
 '1TI' => 'The First Epistle of Saint Paul to Timothy', '2TI' => 'The Second Epistle of Saint Paul to Timothy',
 TIT => 'The Epistle of Saint Paul to Titus', PHM => 'The Epistle of Saint Paul to Philemon',
 HEB => 'The Epistle of Saint Paul to the Hebrews', JAS => 'The Catholic Epistle of Saint James the Apostle',
 '1PE' => 'The First Epistle of Saint Peter the Apostle', '2PE' => 'The Second Epistle of Saint Peter the Apostle',
 '1JN' => 'The First Epistle of Saint John the Apostle', '2JN' => 'The Second Epistle of Saint John the Apostle',
 '3JN' => 'The Third Epistle of Saint John the Apostle', JUD => 'The Catholic Epistle of Saint Jude the Apostle',
 REV => 'The Apocalypse of Saint John the Apostle',
);
my %BSBNAME =map { $_->[2] => $_->[0] } @BOOKS;
my %VULG = map { $_->[3] => $_->[0] } @BOOKS;

# ---------------------------------------------------------------- Strong's
my $strongs;
{
  open my $fh, '<:utf8', "$SRC/strongs-greek-dictionary.js" or die $!;
  local $/; my $s = <$fh>;
  $s =~ s/^.*?var strongsGreekDictionary = //s;
  $s =~ s/;\s*(module\.exports.*)?\s*$//s;
  utf8::encode($s);
  $strongs = $json->decode($s);
}
# words and Hebrew references that edition drops, restored from the MorphGNT edition when strongsgreek.xml is present
print STDERR "Strong's entries repaired from strongsgreek.xml: ", strongs_fill($strongs, "$SRC/strongsgreek.xml"), "\n";
print STDERR "Strong's entries: ", scalar(keys %$strongs), "\n";

# ---------------------------------------------------------------- BSB tables
sub clean_html {
  my $s = shift // '';
  $s =~ s/\|/"/g;
  $s =~ s/<br \/>/ /g;
  $s =~ s/<[^>]+>//g;
  $s =~ s/&#(\d+);/chr($1)/ge;
  $s =~ s/&nbsp;/ /g; $s =~ s/&amp;/&/g; $s =~ s/&quot;/"/g;
  $s =~ s/\s+/ /g; $s =~ s/^ | $//g;
  return $s;
}
sub fn_html {    # footnotes keep <i>
  my $s = shift // '';
  $s =~ s/&#(\d+);/chr($1)/ge;
  $s =~ s/<(?!\/?i>)[^>]+>//g;
  $s =~ s/\s+/ /g; $s =~ s/^ | $//g;
  return $s;
}

my (%verse, @vorder);    # verse id => { book, ch, v, rows => [] }
my %morph_desc;
{
  open my $fh, '<:utf8', "$SRC/bsb_tables.tsv" or die $!;
  my $hdr = <$fh>;
  my %vref;     # col4 verse sort id => "Book c:v"
  while (my $l = <$fh>) {
    $l =~ s/\r?\n$//;
    my @f = split /\t/, $l, -1;
    next unless $f[4] eq 'Greek';
    my $vid = $f[3];
    if ($f[12] ne '') {
      my ($bk, $c, $v) = $f[12] =~ /^(.+) (\d+):(\d+)$/ or die "bad ref $f[12]";
      my $code = $BSBNAME{$bk} or die "unknown book $bk";
      $vref{$vid} = 1;
      $verse{$vid} = { book => $code, ch => $c + 0, v => $v + 0, rows => [] };
      push @vorder, $vid;
    }
    next if $f[5] eq '';
    my $V = $verse{$vid} or die "row before verse header: $l";
    $morph_desc{ $f[8] } = $f[9] if $f[8] ne '';
    push @{ $V->{rows} }, {
      gsort => $f[1] + 0, word => $f[5], marked => $f[6], translit => $f[7], morph => $f[8],
      strong => $f[11], hdg => clean_html($f[13]), xref => clean_html($f[14]), par => $f[15],
      begq => $f[17], eng => bsb_eng($f[18]), pnc => $f[19], endq => $f[20], fn => fn_html($f[21]), endt => $f[22],
    };
  }
}
print STDERR "BSB NT verses: ", scalar(@vorder), "\n";

# ---------------------------------------------------------------- Greek tokens / English segments
# Greek variant-marker spans: track open brackets across tokens (Greek order) within a book.
my %MARKERS = ('{' => 'TR', '}' => 'TR', '⧼' => 'RP', '⧽' => 'RP', '(' => 'WH', ')' => 'WH',
               '〈' => 'NE', '〉' => 'NE', '[' => 'NA', ']' => 'NA', '‹' => 'SBL', '›' => 'SBL');
my %book_verses;    # code => [ verse ids ]
push @{ $book_verses{ $verse{$_}{book} } }, $_ for @vorder;

my %open;           # marker => 1 (state carries across verses within a book)
my $red = 0;
my %VD;             # vid => processed data
my $cur_book = '';
for my $vid (@vorder) {
  my $V = $verse{$vid};
  if ($V->{book} ne $cur_book) { %open = (); $red = 0; $cur_book = $V->{book}; }
  my @rows = @{ $V->{rows} };
  # Greek order
  my @gidx = sort { $rows[$a]{gsort} <=> $rows[$b]{gsort} } 0 .. $#rows;
  my %row2g; $row2g{ $gidx[$_] } = $_ for 0 .. $#gidx;
  my @G;
  for my $gi (0 .. $#gidx) {
    my $r = $rows[ $gidx[$gi] ];
    my $m = $r->{marked};
    my %here;
    # opening markers on this token
    my $t = $m;
    if ($t =~ s/^\[\[//) { $open{ECM} = 1; }
    while ($t =~ s/^([\{⧼\(〈\[‹])//) { $open{ $MARKERS{$1} } = 1; }
    %here = %open;
    if ($t =~ s/\]\]$//) { delete $open{ECM}; $here{ECM} = 1; }
    while ($t =~ s/([\}⧽\)〉\]›])$//) { $here{ $MARKERS{$1} } = 1; delete $open{ $MARKERS{$1} }; }
    my $eng = $r->{eng}; $eng =~ s/^\s+|\s+$//g;
    push @G, [ $r->{word}, ($r->{strong} eq '' ? '' : $r->{strong} + 0), $r->{morph}, $r->{translit}, $eng,
               join(',', sort keys %here) ];
    $GFORMS{ $r->{strong} + 0 }{ $r->{morph} }{ $r->{word} }++ if $r->{strong} ne '' && $r->{morph} ne '';
  }
  # English segments in BSB order
  my @E;
  my ($hdg, $xref) = ('', '');
  for my $ri (0 .. $#rows) {
    my $r = $rows[$ri];
    $hdg = $r->{hdg} if $r->{hdg} ne '' && $hdg eq '';
    $xref = $r->{xref} if $r->{xref} ne '' && $xref eq '';
    my $par = '';
    if ($r->{par} ne '') {
      my $p = $r->{par};
      $red = 1 if $p =~ /red/;
      $red = 0 if $p =~ /<p / && $p !~ /red/;
      if    ($p =~ /indent2|indentred2/) { $par = 'i2'; }
      elsif ($p =~ /indent1stline|tab1stline|list1stline/) { $par = 'p'; }
      elsif ($p =~ /indent1|indentred1|list1/) { $par = 'i1'; }
      elsif ($p =~ /<p /) { $par = 'p'; }
      elsif ($p =~ /<br/) { $par = 'br'; }
    }
    my $txt = $r->{eng}; $txt =~ s/<[^>]+>/ /g; $txt =~ s/\s{2,}/ /g; $txt =~ s/^\s+|\s+$//g;
    my $endt = $r->{endt};
    my $red_after = $red;
    # the words of Christ end with </span>, which the tables put after the punctuation or the closing quotation mark as often as
    # after the text; the HTML itself must never reach the page
    if ("$r->{pnc}$r->{endq}$endt" =~ /<\/span>/) { $red_after = 0; }
    my $post = $r->{pnc} . $r->{endq} . $endt;
    $post =~ s/<[^>]+>//g;
    $post =~ s/\s+$//;
    my $pre = $r->{begq}; $pre =~ s{<span class=\|reftext\|>.*?</span>}{}g; $pre =~ s/<[^>]+>//g;   # a verse-number marker goes with its number
    my $seg = { g => $row2g{$ri}, t => $txt };
    $seg->{pre} = $pre if $pre ne '';
    $seg->{post} = $post if $post ne '';
    $seg->{par} = $par if $par ne '';
    $seg->{red} = 1 if $red;
    $seg->{fn} = $r->{fn} if $r->{fn} ne '';
    $red = $red_after;
    push @E, $seg;
  }
  $VD{$vid} = { G => \@G, E => \@E, hdg => $hdg, xref => $xref };
}

# ---------------------------------------------------------------- Vulgate and Douay-Rheims texts
my %vulg;    # "MAT 1 1" => Latin text
my %dra;     # "MAT 1 1" => Douay-Rheims text (same verse numbering as the Vulgate)
for my $src (["vuc/latVUC_vpl.txt", \%vulg], ["dra/engDRA_vpl.txt", \%dra]) {
  open my $fh, '<:utf8', "$SRC/$src->[0]" or die "$src->[0]: $!";
  while (my $l = <$fh>) {
    $l =~ s/\r?\n$//;
    my ($b, $c, $v, $t) = $l =~ /^(\S+) (\d+):(\d+) (.*)$/ or next;
    my $code = $VULG{$b} or next;
    $src->[1]{"$code $c $v"} = $t;
  }
}

# ---------------------------------------------------------------- Vulgate verses -> BSB verses
# The Vulgate numbers some verses differently from the Greek and English Bibles (Mark 8:39 = 9:1,
# John 6:52 = 6:51b, Acts 14:6 = 14:6-7, ...). Align the two verse sequences of each book by content:
# Douay-Rheims English against BSB English, allowing one Vulgate verse to cover two BSB verses and
# two Vulgate verses to fall in one BSB verse. A small bonus for equal numbers settles short verses.
my %latin_of;   # vid => [ [label_or_undef, Vulgate ref "c v"] ]
my %vg_inprev;  # vid => 1 when the Vulgate has this verse's text inside the previous verse
my %vg_stat;
{
  my %stop = map { $_ => 1 } qw(the and that unto them they this with which shall have from were their there when said what came after into upon then also hath been your thou thee thy for him his you not but are was who all one will had she her its our out has did may let say says saith);
  # Douay-Rheims English is archaic and the BSB modern: map common pairs so they count as the same word.
  my %arch = (brethren => 'brothers', brother => 'brothers', asleep => 'sleep', begot => 'fathered', begat => 'fathered', ghost => 'spirit',
    saith => 'says', charity => 'love', pasch => 'passover', chief => 'leading', ancients => 'elders', ancient => 'elder', hearken => 'listen',
    behold => 'look', wherefore => 'therefore', iniquity => 'lawless', justice => 'righteousness', just => 'righteous', seduce => 'deceive',
    seduced => 'deceived', seduction => 'deception', sepulchre => 'tomb', amen => 'truly', verily => 'truly', raiment => 'clothes',
    wroth => 'angry', ye => 'you', publicans => 'tax', penance => 'repent');
  my $wset = sub { my %w; for (split /[^a-z]+/, lc($_[0] // '')) { next if length($_) < 3 || $stop{$_}; $_ = $arch{$_} // $_; $w{ substr($_, 0, 4) } = 1; } \%w };
  my $dice = sub { my ($a, $b) = @_; my $na = keys %$a; my $nb = keys %$b; return 0 unless $na && $nb; my $h = grep { $b->{$_} } keys %$a; 2 * $h / ($na + $nb) };
  my $uni = sub { my %u = (%{ $_[0] }, %{ $_[1] }); \%u };
  for my $bk (@BOOKS) {
    my $code = $bk->[0];
    my @B = @{ $book_verses{$code} };
    # Every verse in either file: the Vulgate file folds a few verses (John 11:57, 2 Cor 1:24) into the one before,
    # and the Douay-Rheims file a few others (1 Thess 4:18, 2 Thess 2:17).
    my %refs = map { $_ => 1 } grep { /^\Q$code\E / } (keys %vulg, keys %dra);
    my @Vg = sort { $a->[0] <=> $b->[0] || $a->[1] <=> $b->[1] } map { [ (split " ", $_)[1, 2] ] } keys %refs;
    my @bw = map { $wset->(join ' ', map { $_->{t} } @{ $VD{$_}{E} }) } @B;
    my @bl = map { length(join ' ', map { $_->{t} } @{ $VD{$_}{E} }) } @B;
    my @vw = map { $wset->($dra{"$code $_->[0] $_->[1]"}) } @Vg;
    my @vl = map { length($dra{"$code $_->[0] $_->[1]"} // '') } @Vg;
    my $lp = sub { -0.3 * abs(log(($_[0] + 30) / ($_[1] * 1.1 + 30))) };   # do the verse lengths agree?
    my ($n, $m) = (scalar @Vg, scalar @B);
    my (%S, %P);
    $S{"0,0"} = 0;
    for my $i (0 .. $n) {
      for my $j (0 .. $m) {
        next if ($i == 0 && $j == 0) || abs($i - $j) > 15;
        my ($best, $bp);
        my $try = sub {
          my ($pi, $pj, $sc, $op) = @_;
          return if $pi < 0 || $pj < 0;
          my $p = $S{"$pi,$pj"};
          return unless defined $p;
          if (!defined $best || $p + $sc > $best) { $best = $p + $sc; $bp = [$pi, $pj, $op]; }
        };
        my $same = sub { my ($a, $b) = @_; ($Vg[$a][0] == $verse{ $B[$b] }{ch} && $Vg[$a][1] == $verse{ $B[$b] }{v}) ? 0.15 : 0 };
        if ($i >= 1 && $j >= 1) {
          if (!$bl[$j - 1]) {
            # a verse the critical Greek text omits (empty in the BSB): the Vulgate verse with (nearly) its number fills it
            my ($vg, $bv) = ($Vg[$i - 1], $verse{ $B[$j - 1] });
            $try->($i - 1, $j - 1, ($vg->[0] == $bv->{ch} && abs($vg->[1] - $bv->{v}) <= 1) ? 0.4 + $same->($i - 1, $j - 1) : -1, '11');
          } else {
            $try->($i - 1, $j - 1, $dice->($vw[$i - 1], $bw[$j - 1]) + $same->($i - 1, $j - 1) + $lp->($vl[$i - 1], $bl[$j - 1]), '11');
          }
        }
        $try->($i - 1, $j - 2, 2 * $dice->($vw[$i - 1], $uni->($bw[$j - 2], $bw[$j - 1])) - 0.6 + 2 * $lp->($vl[$i - 1], $bl[$j - 2] + $bl[$j - 1]), '12') if $i >= 1 && $j >= 2;
        $try->($i - 2, $j - 1, 2 * $dice->($uni->($vw[$i - 2], $vw[$i - 1]), $bw[$j - 1]) - 0.6 + 2 * $lp->($vl[$i - 2] + $vl[$i - 1], $bl[$j - 1]), '21') if $i >= 2 && $j >= 1;
        # two verses in the opposite order (Vulgate Matthew 5:4-5: the meek before the mourners)
        $try->($i - 2, $j - 2, $dice->($vw[$i - 2], $bw[$j - 1]) + $dice->($vw[$i - 1], $bw[$j - 2]) - 0.4, 'X') if $i >= 2 && $j >= 2;
        $try->($i, $j - 1, -0.9, '01') if $j >= 1;    # BSB verse with no Vulgate counterpart (rare)
        if (defined $best) { $S{"$i,$j"} = $best; $P{"$i,$j"} = $bp; }
      }
    }
    die "Vulgate alignment failed for $code\n" unless defined $S{"$n,$m"};
    my ($i, $j) = ($n, $m);
    while ($i > 0 || $j > 0) {
      my ($pi, $pj, $op) = @{ $P{"$i,$j"} };
      $vg_stat{$op}++;
      my $label = sub { my ($vg, $vid) = @_; $vg->[0] == $verse{$vid}{ch} ? $vg->[1] : "$vg->[0]:$vg->[1]" };
      if ($op eq '11') {
        my $vid = $B[$j - 1]; my $vg = $Vg[$i - 1];
        my $renum = !($vg->[0] == $verse{$vid}{ch} && $vg->[1] == $verse{$vid}{v});
        $vg_stat{renumbered}++ if $renum;
        unshift @{ $latin_of{$vid} }, [undef, "$vg->[0] $vg->[1]"];
      } elsif ($op eq '12') {
        my $vid = $B[$j - 2]; my $vg = $Vg[$i - 1];
        unshift @{ $latin_of{$vid} }, [undef, "$vg->[0] $vg->[1]"];
        $vg_inprev{ $B[$j - 1] } = 1;
      } elsif ($op eq 'X') {
        unshift @{ $latin_of{ $B[$j - 1] } }, [undef, "$Vg[$i - 2][0] $Vg[$i - 2][1]"];
        unshift @{ $latin_of{ $B[$j - 2] } }, [undef, "$Vg[$i - 1][0] $Vg[$i - 1][1]"];
      } elsif ($op eq '21') {
        my $vid = $B[$j - 1];
        unshift @{ $latin_of{$vid} }, [undef, "$Vg[$i - 2][0] $Vg[$i - 2][1]"], [$label->($Vg[$i - 1], $vid), "$Vg[$i - 1][0] $Vg[$i - 1][1]"];
      }
      ($i, $j) = ($pi, $pj);
    }
  }
  print STDERR "Vulgate -> BSB verses: ", join(', ', map { "$_ $vg_stat{$_}" } sort keys %vg_stat), "\n";
}

# ---------------------------------------------------------------- Latin morphology
print STDERR "Loading Whitaker's WORDS data...\n";
my $LM = LatinMorph->new($SRC);
my (%form_id, @forms);    # normalized form -> id
my %LT;                   # vid => [ items ]  item: string (punct) or [surface, formId]
for my $vid (@vorder) {
  my @items;
  for my $part (@{ $latin_of{$vid} // [] }) {
    my ($label, $ref) = @$part;
    my $text = $vulg{"$verse{$vid}{book} $ref"} // "";   # empty where the Vulgate file folds this verse into the previous one
    push @items, " ⁽$label⁾ " if defined $label;
    while ($text =~ /(\p{L}+)|([^\p{L}]+)/g) {
      if (defined $1) {
        my $w = $1;
        my $nf = LatinMorph::norm($w);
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
  my $sample = $f->{sample};
  my $a = $LM->analyze($sample);
  $f->{tack} = $a->{tackon};
  $f->{cands} = [ @{ $a->{entries} }[0 .. ($#{ $a->{entries} } < 5 ? $#{ $a->{entries} } : 5)] ];
}
my $unk = grep { !@{ $_->{cands} } } @forms;
print STDERR "Latin forms without analysis: $unk\n";

# ---------------------------------------------------------------- Alignment (IBM Model 1, both directions)
sub lat_key { my $f = $forms[ $_[0] ]; return @{ $f->{cands} } ? 'E' . $f->{cands}[0]{id} : 'F' . $f->{nf}; }
sub grk_key { my $g = $_[0]; return $g->[1] ne '' ? 'S' . $g->[1] : 'W' . $g->[0]; }

sub model1 {
  my ($pairs, $src_i, $tgt_i, $iters) = @_;   # t(tgt|src) ; src includes NULL
  my %t;
  my %tgtvocab;
  for my $p (@$pairs) { $tgtvocab{$_} = 1 for @{ $p->[$tgt_i] }; }
  my $init = 1 / scalar(keys %tgtvocab);
  for my $it (1 .. $iters) {
    my (%count, %total);
    for my $p (@$pairs) {
      my @s = ('NULL', @{ $p->[$src_i] });
      for my $tw (@{ $p->[$tgt_i] }) {
        my $z = 0;
        my @v = map { $t{$_}{$tw} // $init } @s;
        $z += $_ for @v;
        for my $k (0 .. $#s) {
          my $c = $v[$k] / $z;
          $count{ $s[$k] }{$tw} += $c;
          $total{ $s[$k] } += $c;
        }
      }
    }
    %t = ();
    for my $s (keys %count) {
      my $tot = $total{$s};
      while (my ($tw, $c) = each %{ $count{$s} }) {
        my $v = $c / $tot;
        $t{$s}{$tw} = $v if $v > 1e-4;
      }
    }
    print STDERR "  model1 iteration $it\n";
  }
  return \%t;
}

# Align two token-key sequences per verse.  Returns (a2b, b2a):
#   a2b: for each A token the index of its B token (or -1)
#   b2a: for each B token the list of A tokens aligned to it
sub align_pairs {
  my ($pairs, $label, $thresh) = @_;
  print STDERR "Aligning $label...\n";
  my $t_ab = model1($pairs, 1, 0, 6);   # t(A | B)
  my $t_ba = model1($pairs, 0, 1, 6);   # t(B | A)
  my (%A2B, %B2A);
  my ($ok, $tot) = (0, 0);
  for my $p (@$pairs) {
    my ($A, $B, $vid) = @$p;
    my $na = @$A; my $nb = @$B;
    my @S;
    for my $j (0 .. $na - 1) {
      for my $i (0 .. $nb - 1) {
        my $x = $t_ab->{ $B->[$i] }{ $A->[$j] } // 0;
        my $y = $t_ba->{ $A->[$j] }{ $B->[$i] } // 0;
        my $d = abs(($j + 0.5) / $na - ($i + 0.5) / $nb);
        $S[$j][$i] = sqrt($x * $y) * (1 - 0.8 * $d) + 0.000001 * (1 - $d);
      }
    }
    my @a2b = (-1) x $na;
    my @b2a = map { [] } 1 .. $nb;
    for my $j (0 .. $na - 1) {
      my ($bi, $bs) = (-1, 0);
      for my $i (0 .. $nb - 1) { ($bi, $bs) = ($i, $S[$j][$i]) if $S[$j][$i] > $bs; }
      $tot++;
      if ($bs >= $thresh) { $a2b[$j] = $bi; $ok++; }
    }
    for my $i (0 .. $nb - 1) {
      my ($bj, $bs) = (-1, 0);
      for my $j (0 .. $na - 1) { ($bj, $bs) = ($j, $S[$j][$i]) if $S[$j][$i] > $bs; }
      my %set;
      $set{$_} = 1 for grep { $a2b[$_] == $i } 0 .. $na - 1;
      $set{$bj} = 1 if $bs >= $thresh && $bj >= 0 && $a2b[$bj] == -1;
      $b2a[$i] = [ sort { $a <=> $b } keys %set ];
    }
    $A2B{$vid} = \@a2b;
    $B2A{$vid} = \@b2a;
  }
  printf STDERR "  %s: %d / %d tokens aligned (%.1f%%)\n", $label, $ok, $tot, 100 * $ok / ($tot || 1);
  return (\%A2B, \%B2A);
}

my @pairs;    # [ [lat keys], [grk keys], vid ]
for my $vid (@vorder) {
  my @l = map { lat_key($_->[1]) } grep { ref } @{ $LT{$vid} };
  my @g = map { grk_key($_) } @{ $VD{$vid}{G} };
  push @pairs, [\@l, \@g, $vid] if @l && @g;
}
my ($LAT_ALIGN, $GRK_ALIGN) = align_pairs(\@pairs, 'Latin <-> Greek', 0.04);
my %LAT_ALIGN = %$LAT_ALIGN; my %GRK_ALIGN = %$GRK_ALIGN;

# ---------------------------------------------------------------- Douay-Rheims (Challoner), aligned to the Vulgate
# Same verse numbering as the Vulgate, so it follows the Vulgate -> BSB verse mapping above.
my %DT;   # vid => [ items ]  item: string or [surface]
for my $vid (@vorder) {
  my @parts = map { [ $_->[0], $dra{"$verse{$vid}{book} $_->[1]"} // "" ] } @{ $latin_of{$vid} // [] };
  my @items;
  for my $part (@parts) {
    my ($label, $text) = @$part;
    push @items, " ⁽$label⁾ " if defined $label;
    while ($text =~ /([\p{L}][\p{L}’']*)|([^\p{L}]+)/g) {
      if (defined $1) { push @items, [$1]; } else { push @items, $2; }
    }
  }
  $DT{$vid} = \@items;
}
sub eng_key { my $w = lc $_[0]; $w =~ s/['’]s$//; $w =~ s/(eth|est)$// if length($w) > 5; return $w; }
my @dpairs;   # [ [english keys], [latin keys], vid ]
for my $vid (@vorder) {
  my @e = map { eng_key($_->[0]) } grep { ref } @{ $DT{$vid} };
  my @l = map { lat_key($_->[1]) } grep { ref } @{ $LT{$vid} };
  push @dpairs, [\@e, \@l, $vid] if @e && @l;
}
my ($DRA2LAT, $LAT2DRA) = align_pairs(\@dpairs, 'Douay-Rheims <-> Latin', 0.03);

# ---------------------------------------------------------------- Latin sense choice using the aligned Greek gloss
my %STOP = map { $_ => 1 } qw(the a an of to and in on at by for with from is are be was were he she it they them his her its their this that who which what as or not no);
sub words_of { my %w; for (split /[^a-z]+/, lc($_[0] // '')) { next if length($_) < 2 || $STOP{$_}; my $x = $_; $x =~ s/(ing|ed|es|s)$// if length($x) > 4; $w{$x} = 1; } return \%w; }
# Dictionary-based fallback: rare words defeat the statistical model, so link a still-unaligned
# Latin word to a Greek word in the same verse whose English gloss / Strong's definition shares
# vocabulary with the Latin dictionary meaning (e.g. gratia "grace" <-> κεχαριτωμένη "to grace").
my $fallback = 0;
my %gdef_cache;
my %glosswords_cache;
for my $p (@pairs) {
  my $vid = $p->[2];
  my $l2g = $LAT_ALIGN{$vid}; my $g2l = $GRK_ALIGN{$vid};
  my @lw = grep { ref } @{ $LT{$vid} };
  my $G = $VD{$vid}{G};
  my %gused; $gused{$_} = 1 for grep { $_ >= 0 } @$l2g;
  for my $j (0 .. $#lw) {
    next if $l2g->[$j] >= 0;
    my $f = $forms[ $lw[$j][1] ];
    next unless @{ $f->{cands} };
    my %mw;
    my @cc = @{ $f->{cands} }; splice(@cc, 3) if @cc > 3;
    for my $c (@cc) { my $w = $glosswords_cache{ $c->{id} } //= words_of($LM->entry($c->{id})->{mean}); $mw{$_} = 1 for keys %$w; }
    my ($bi, $bs) = (-1, 0);
    for my $i (0 .. $#$G) {
      my $g = $G->[$i];
      next if $g->[1] eq '3588';
      my $sk = "G$g->[1]";
      my $gw = $gdef_cache{"$sk|$g->[4]"} //= words_of(join ' ', $g->[4], ($strongs->{$sk} ? ($strongs->{$sk}{kjv_def} // '', $strongs->{$sk}{strongs_def} // '') : ()));
      my $ov = grep { $mw{$_} } keys %$gw;
      next unless $ov;
      my $d = abs(($j + 0.5) / @lw - ($i + 0.5) / @$G);
      next if $d > 0.3;
      my $s = $ov + ($gused{$i} ? 0 : 0.5) - 3 * $d;
      ($bi, $bs) = ($i, $s) if $s > $bs;
    }
    if ($bi >= 0 && $bs >= 0.8) {
      $l2g->[$j] = $bi;
      $g2l->[$bi] = [ sort { $a <=> $b } (@{ $g2l->[$bi] }, $j) ];
      $gused{$bi} = 1;
      $fallback++;
    }
  }
}
print STDERR "Dictionary fallback links added: $fallback\n";

my %token_choice;   # vid => [ chosen cand index per Latin word ]
for my $vid (@vorder) {
  my @words = grep { ref } @{ $LT{$vid} };
  my $l2g = $LAT_ALIGN{$vid} // [];
  my @choice;
  for my $j (0 .. $#words) {
    my $f = $forms[ $words[$j][1] ];
    my $cands = $f->{cands};
    if (@$cands < 2) { push @choice, 0; next; }
    my @txt;
    if (defined $l2g->[$j] && $l2g->[$j] >= 0) {
      my $g = $VD{$vid}{G}[ $l2g->[$j] ];
      my $sk = $g->[1] ne "" ? "G$g->[1]" : "";
      push @txt, $g->[4], ($strongs->{$sk} ? ($strongs->{$sk}{kjv_def} // "", $strongs->{$sk}{strongs_def} // "") : ());
    }
    my @dw = grep { ref } @{ $DT{$vid} };
    push @txt, map { $dw[$_][0], $dw[$_][0] } @{ $LAT2DRA->{$vid}[$j] // [] };
    if (!@txt) { push @choice, 0; next; }
    my $gw = words_of(join " ", @txt);
    my ($best, $bs) = (0, -1e9);
    for my $ci (0 .. $#$cands) {
      my $e = $LM->entry($cands->[$ci]{id});
      my $mw = $glosswords_cache{ $cands->[$ci]{id} } //= words_of($e->{mean});
      my $ov = grep { $mw->{$_} } keys %$gw;
      my $s = $cands->[$ci]{score} + 3 * $ov;
      ($best, $bs) = ($ci, $s) if $s > $bs;
    }
    push @choice, $best;
  }
  $token_choice{$vid} = \@choice;
}

# ---------------------------------------------------------------- Output: Latin lexicon
my (%entry_out, @entry_list);
sub entry_ix {
  my $id = shift;
  return $entry_out{$id} if exists $entry_out{$id};
  my $e = $LM->entry($id);
  my $mean = $e->{mean}; $mean =~ s/;\s*$//;
  push @entry_list, [ $LM->citation($id), $LM->posname($id), $mean ];
  return $entry_out{$id} = $#entry_list;
}
my @forms_out = map { [ $_->{tack} // '', [ map { [ entry_ix($_->{id}), @{ $_->{parses} } ] } @{ $_->{cands} } ] ] } @forms;

# ---------------------------------------------------------------- Output: per book + concordance
my %conc_g;   # strong => [verse numbers]
my %conc_l;   # entry ix => [verse numbers]
my @verse_index;   # global verse number => "BOOK.c.v"
my %used_strong;
my @book_meta;
for my $b (@BOOKS) {
  my ($code, $eng, undef, undef, $lat, $grk) = @$b;
  my @chapters;
  for my $vid (@{ $book_verses{$code} }) {
    my $V = $verse{$vid};
    my $D = $VD{$vid};
    my $gn = scalar @verse_index;
    push @verse_index, "$code.$V->{ch}.$V->{v}";
    my @L = @{ $LT{$vid} };
    my $l2g = $LAT_ALIGN{$vid} // [];
    my $ch = $token_choice{$vid} // [];
    my $j = 0;
    my @Lout;
    my %seen_e;
    for my $it (@L) {
      if (!ref $it) { push @Lout, $it; next; }
      my $c = $ch->[$j] // 0;
      my $f = $forms_out[ $it->[1] ];
      if (@{ $f->[1] }) { my $eix = $f->[1][$c][0]; push @{ $conc_l{$eix} }, $gn unless $seen_e{$eix}++; }
      push @Lout, [ $it->[0], $it->[1], $l2g->[$j] // -1, $c, $LAT2DRA->{$vid}[$j] // [] ];
      $j++;
    }
    my %seen_s;
    for my $g (@{ $D->{G} }) {
      next if $g->[1] eq '';
      $used_strong{ $g->[1] } = 1;
      push @{ $conc_g{ $g->[1] } }, $gn unless $seen_s{ $g->[1] }++;
    }
    my @G = map { my @x = @$_; pop @x if $x[5] eq ''; \@x } @{ $D->{G} };
    my $da = $DRA2LAT->{$vid} // [];
    my $dj = 0;
    my @Dout = map { ref $_ ? [ $_->[0], (lc($_->[0]) =~ /^(the|a|an)$/ ? ($dj++, -1)[1] : $da->[$dj++] // -1) ] : $_ } @{ $DT{$vid} };
    my $out = { v => $V->{v}, n => $gn, g => \@G, ga => $GRK_ALIGN{$vid} // [], e => $D->{E}, l => \@Lout, d => \@Dout };
    # Vulgate/Douay-Rheims verse references held by this verse, when they differ from its own number
    my @vr = map { join ".", split " ", $_->[1] } @{ $latin_of{$vid} // [] };
    $out->{vr} = \@vr unless @vr == 1 && $vr[0] eq "$V->{ch}.$V->{v}";
    $out->{vp} = 1 if $vg_inprev{$vid};
    $out->{h} = $D->{hdg} if $D->{hdg} ne '';
    $out->{x} = $D->{xref} if $D->{xref} ne '';
    push @{ $chapters[ $V->{ch} - 1 ] }, $out;
  }
  my $data = { code => $code, name => $eng, dra => $DRA_TITLE{$code},latin => $lat, greek => $grk, chapters => \@chapters };
  open my $fh, '>:raw', "$OUT/book_$code.js" or die $!;
  print $fh "NTDATA.addBook(", $json->encode($data), ");\n";
  close $fh;
  push @book_meta, [ $code, $eng, $lat, $grk, $DRA_TITLE{$code},[ map { scalar @$_ } @chapters ] ];
  print STDERR "wrote $code (", scalar(@chapters), " chapters)\n";
}

# Greek lexicon
my %glex;
for my $s (keys %used_strong) {
  my $e = $strongs->{"G$s"};
  my $r = $e ? [ $e->{lemma} // '', $e->{translit} // '', ($e->{strongs_def} // '') =~ s/^\s+//r, $e->{kjv_def} // '', $e->{derivation} // '' ] : [ '', '', '', '', '' ];
  $r->[2] =~ s/\s+$//;
  $glex{$s} = $r;
}
# English glosses per Strong's (frequency-ranked, from the BSB interlinear) for the lexicon card
my %gloss_freq;
for my $vid (@vorder) {
  for my $g (@{ $VD{$vid}{G} }) {
    next if $g->[1] eq '';
    my $t = $g->[4]; $t =~ s/[\[\]]//g; $t =~ s/^\s+|\s+$//g;
    next if $t eq '' || $t eq '-' || $t =~ /^\.\s*\.\s*\./;
    $gloss_freq{ $g->[1] }{ lc $t }++;
  }
}
for my $s (keys %glex) {
  my $h = $gloss_freq{$s} // {};
  my @top = (sort { $h->{$b} <=> $h->{$a} || $a cmp $b } keys %$h)[0 .. 7];
  push @{ $glex{$s} }, join('; ', map { "$_ ($h->{$_})" } grep { defined } @top);
}
sub enc_list { my $last = 0; return join ',', map { my $d = $_ - $last; $last = $_; $d } @{ $_[0] }; }   # delta-encoded
my %cg = map { $_ => enc_list($conc_g{$_}) } keys %conc_g;
my %cl = map { $_ => enc_list($conc_l{$_}) } keys %conc_l;

# ---------------------------------------------------------------- Output: parsing tables
# Latin: each entry's stems and class, plus Whitaker's ending rules; the app builds full
# declensions and conjugations from these. Greek: every form of each word found in the NT.
{
  my @ent = map { my $id = $_; my $e = $LM->entry($id); ($e->{unique} || !$e->{stems}) ? 0 : [ $e->{pos}, $e->{p}, $e->{stems} ] }
            sort { $entry_out{$a} <=> $entry_out{$b} } keys %entry_out;
  my %want = map { $_ => 1 } qw(N ADJ V VPAR PRON NUM SUPINE);
  my @infl;
  for my $end (sort keys %{ $LM->{infl} }) {
    for my $i (@{ $LM->{infl}{$end} }) {
      next unless $want{ $i->{pos} };
      next if $i->{age} =~ /^[ABH]$/ && $i->{freq} ne 'A';   # skip archaic/rare endings
      push @infl, [ $end, $i->{pos}, $i->{p}, $i->{key} + 0, $i->{freq}, $i->{age} ];
    }
  }
  my %gf;
  for my $s (keys %GFORMS) {
    for my $m (keys %{ $GFORMS{$s} }) {
      my $h = $GFORMS{$s}{$m};
      my @w = sort { $h->{$b} <=> $h->{$a} || $a cmp $b } keys %$h;
      my @lower = grep { $_ eq lc $_ } @w;   # prefer an uncapitalized spelling unless the word is a proper name
      $gf{$s}{$m} = (@lower ? $lower[0] : $w[0]);
    }
  }
  open my $ph, '>:raw', "$OUT/paradigms.js" or die $!;
  print $ph "NTDATA.setParadigms(", $json->encode({ latin => { ent => \@ent, infl => \@infl }, greek => \%gf }), ");\n";
  close $ph;
  printf STDERR "paradigms: %d Latin entries, %d endings, %d Greek lemmas\n", scalar @ent, scalar @infl, scalar keys %gf;
}

open my $fh, '>:raw', "$OUT/lexicon.js" or die $!;
print $fh "NTDATA.setLexicon(", fix_typos($json->encode({
  books => \@book_meta, verses => \@verse_index, greek => \%glex, morph => \%morph_desc,
  latinEntries => \@entry_list, latinForms => \@forms_out, concGreek => \%cg, concLatin => \%cl,
})), ");\n";
close $fh;
print STDERR "done.\n";
