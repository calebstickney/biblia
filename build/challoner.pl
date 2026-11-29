#!/usr/bin/perl
# Challoner's notes, book introductions and chapter summaries from the
# Project Gutenberg Douay-Rheims (ebook #1581, file 1581-0.txt).
# Usage: perl build/challoner.pl <1581-0.txt> <data-dir>
# Writes data/notes_XXX.js for each book (Old and New Testaments).
use strict; use warnings; use utf8;
use JSON::PP;
binmode STDOUT, ':utf8';

my ($src, $out) = @ARGV;
die "usage: challoner.pl 1581-0.txt data\n" unless $src && $out;

my %CODE = (
  # Old Testament (Douay-Rheims names: 1-4 Kings = 1-2 Samuel and 1-2 Kings, Paralipomenon = Chronicles, 1-2 Esdras = Ezra, Nehemiah)
  "Genesis" => "GEN", "Exodus" => "EXO", "Leviticus" => "LEV", "Numbers" => "NUM", "Deuteronomy" => "DEU", "Josue" => "JOS",
  "Judges" => "JDG", "Ruth" => "RUT", "1 Kings" => "1SA", "2 Kings" => "2SA", "3 Kings" => "1KI", "4 Kings" => "2KI",
  "1 Paralipomenon" => "1CH", "2 Paralipomenon" => "2CH", "1 Esdras" => "EZR", "2 Esdras" => "NEH", "Tobias" => "TOB", "Judith" => "JDT",
  "Esther" => "EST", "Job" => "JOB", "Psalms" => "PSA", "Proverbs" => "PRO", "Ecclesiastes" => "ECC", "Canticle of Canticles" => "SNG",
  "Wisdom" => "WIS", "Ecclesiasticus" => "SIR", "Isaias" => "ISA", "Jeremias" => "JER", "Lamentations" => "LAM", "Baruch" => "BAR",
  "Ezechiel" => "EZK", "Daniel" => "DAN", "Osee" => "HOS", "Joel" => "JOL", "Amos" => "AMO", "Abdias" => "OBA", "Jonas" => "JON",
  "Micheas" => "MIC", "Nahum" => "NAM", "Habacuc" => "HAB", "Sophonias" => "ZEP", "Aggeus" => "HAG", "Zacharias" => "ZEC",
  "Malachias" => "MAL", "1 Machabees" => "1MA", "2 Machabees" => "2MA",
  # New Testament
  'Matthew' => 'MAT', 'Mark' => 'MRK', 'Luke' => 'LUK', 'John' => 'JHN', 'Acts' => 'ACT',
  'Romans' => 'ROM', '1 Corinthians' => '1CO', '2 Corinthians' => '2CO', 'Galatians' => 'GAL',
  'Ephesians' => 'EPH', 'Philippians' => 'PHP', 'Colossians' => 'COL', '1 Thessalonians' => '1TH',
  '2 Thessalonians' => '2TH', '1 Timothy' => '1TI', '2 Timothy' => '2TI', 'Titus' => 'TIT',
  'Philemon' => 'PHM', 'Hebrews' => 'HEB', 'James' => 'JAS', '1 Peter' => '1PE', '2 Peter' => '2PE',
  '1 John' => '1JN', '2 John' => '2JN', '3 John' => '3JN', 'Jude' => 'JUD', 'Apocalypse' => 'REV',
);

open my $f, '<:encoding(UTF-8)', $src or die "$src: $!";
local $/; my $all = <$f>; close $f;
$all =~ s/\r//g;
# Start at the Old Testament (after the table of contents), stop at the Gutenberg licence.
$all =~ s/\A.*?\nTHE OLD TESTAMENT\n//s or die "OT start not found\n";
$all =~ s/\n\*\*\* ?END OF TH.*//s;

my @paras = map { my $p = $_; $p =~ s/\s*\n\s*/ /g; $p =~ s/^\s+|\s+$//g; $p } split /\n\s*\n/, $all;

my (%B, %VT, $book, $c, $lastv, @pendingIntro, $inIntro);
my %stat;
for my $p (@paras) {
  next unless length $p;
  if ($p =~ /^(.+?) Chapter (\d+)$/ && !$CODE{$1}) { $book = undef; $inIntro = 0; @pendingIntro = (); next; }   # appendix books (Prayer of Manasses, 3-4 Esdras)
  if ($p =~ /^(.+?) Chapter (\d+)$/ && $CODE{$1}) {
    $book = $CODE{$1}; $c = $2; $lastv = 0;
    $B{$book} ||= { code => $book, intro => [], chap => {}, notes => {} };
    if (@pendingIntro) { push @{ $B{$book}{intro} }, @pendingIntro; @pendingIntro = (); }
    $inIntro = 0; next;
  }
  next if $book && $p =~ /^(ALEPH|BETH|GIMEL|DALETH|HE|VAU|ZAIN|HETH|TETH|JOD|CAPH|LAMED|MEM|NUN|SAMECH|AIN|PHE|SADE|COPH|RES|SIN|TAU)\.$/;   # Hebrew letter headings in Psalm 118 (119)
  if ($p !~ /[a-z]/ && $p =~ /[A-Z]{4}/) {      # an all-capitals book title: intro paragraphs follow
    $inIntro = 1; @pendingIntro = (); next;
  }
  if ($inIntro) { push @pendingIntro, $p; next; }
  next unless $book;
  if ($p =~ /^(\d+):(\d+)\. (.*)/s) {
    die "chapter mismatch at $book $c: $p\n" if $1 != $c;
    $lastv = $2; $VT{"$book $c.$2"} = lc $3; $stat{verses}++; next;
  }
  if (!$lastv) {                                 # text between the chapter title and verse 1
    $B{$book}{chap}{$c} = $B{$book}{chap}{$c} ? "$B{$book}{chap}{$c} $p" : $p;
    $stat{summaries}++; next;
  }
  # A note normally follows the verse it explains, but sometimes comes after the next verse or two.
  # Attach it to the nearest verse (going back up to 3) whose text contains the words the note quotes.
  my $v = $lastv;
  my ($lem) = $p =~ /^(.*?)(?:\.\.\.\.|:)/;
  my @w = $lem ? grep { length > 3 } split /[^a-z’']+/, lc $lem : ();
  my $score = sub { my $t = $VT{"$book $c.$_[0]"} // ''; scalar grep { index($t, $_) >= 0 } @w };
  if (@w && $score->($v) * 2 < @w) {
    for my $back (1 .. 3) { my $u = $lastv - $back; last if $u < 1; if ($score->($u) * 2 >= @w) { $v = $u; $stat{moved}++; last; } }
  }
  push @{ $B{$book}{notes}{"$c.$v"} }, $p;
  $stat{notes}++;
}

my $json = JSON::PP->new->utf8->canonical;
mkdir $out;
for my $code (sort keys %B) {
  open my $o, '>', "$out/notes_$code.js" or die;
  print $o 'NTDATA.addNotes(', $json->encode($B{$code}), ");\n";
  close $o;
}
printf "%d books, %d verses seen, %d chapter summaries, %d note paragraphs (%d moved to an earlier verse)\n",
  scalar(keys %B), $stat{verses}, $stat{summaries}, $stat{notes}, $stat{moved} // 0;
