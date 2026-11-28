#!/usr/bin/perl
# Catena Aurea (Newman translation, 1841-45) from isidore.co's HTML editions:
#   https://isidore.co/aquinas/english/CAMatthew.htm (and CAMark, CALuke, CAJohn)
# Usage: perl build/catena.pl <folder with CA*.htm> <data-dir>
# Writes data/catena_MAT.js, _MRK, _LUK, _JHN.
use strict; use warnings; use utf8;
use JSON::PP;
binmode STDOUT, ':utf8';

my ($src, $out) = @ARGV;
die "usage: catena.pl <html folder> data\n" unless $src && $out;
my %FILES = (MAT => 'CAMatthew.htm', MRK => 'CAMark.htm', LUK => 'CALuke.htm', JHN => 'CAJohn.htm');
my %MAXV;  # "MAT 5" => verses in the chapter (from the app's own book files), to catch typos in verse headers
for my $code (keys %FILES) {
  open my $bf, "<", "$out/book_$code.js" or next;
  local $/; my $s = <$bf>; $s =~ s/^NTDATA\.addBook\(//; $s =~ s/\);\s*$//;
  my $bk = JSON::PP->new->decode($s);
  $MAXV{"$code " . ($_ + 1)} = scalar @{ $bk->{chapters}[$_] } for 0 .. $#{ $bk->{chapters} };
}

sub clean {
  my $s = shift;
  $s =~ s/<[^>]+>//g;
  $s =~ s/&nbsp;/ /g; $s =~ s/&quot;/"/g; $s =~ s/&lt;/</g; $s =~ s/&gt;/>/g;
  $s =~ s/&#(\d+);/chr($1)/ge; $s =~ s/&#x([0-9a-f]+);/chr(hex $1)/gie;
  my %ent = (rsquo => '’', lsquo => '‘', rdquo => '”', ldquo => '“', mdash => '—', ndash => '–', hellip => '…', aelig => 'æ', oelig => 'œ');
  $s =~ s/&(\w+);/$ent{$1} \/\/ ''/ge; $s =~ s/&amp;/&/g;
  # The source lost its curly quotes (U+FFFD). Restore them from context.
  $s =~ s/(?<=\w)\x{FFFD}(?=\w)/’/g;
  $s =~ s/(?:^|(?<=[\s(\[—]))\x{FFFD}/“/g;
  $s =~ s/\x{FFFD}/”/g;
  $s =~ s/\s*\[p\. \d+\]\s*/ /g;                  # page markers
  $s =~ s/\s+/ /g; $s =~ s/^ | $//g;
  return $s;
}

my $json = JSON::PP->new->utf8->canonical;
my %total;
# Luke and John abbreviate the Fathers in bold capitals.
my %FATHER = (AUG => "Augustine", AUGUSTINE => "Augustine", CHRYS => "Chrysostom", CHRYSOSTOM => "Chrysostom",
  THEOPHYL => "Theophylact", THEOPHYLACT => "Theophylact", ALCUIN => "Alcuin", ORIGEN => "Origen", BEDE => "Bede",
  GREG => "Gregory", HILARY => "Hilary", GLOSS => "Gloss", BASIL => "Basil", JEROME => "Jerome", HAYMO => "Haymo",
  EUSEBIUS => "Eusebius", CYRIL => "Cyril", AMBROSE => "Ambrose", "GREEK EX" => "Greek Expositor",
  "GREEK EXPOSITOR" => "Greek Expositor", "TITUS BOST" => "Titus of Bostra", "TITUS BOSTRENSIS" => "Titus of Bostra",
  "GREG NYSS" => "Gregory of Nyssa", "GREG. NYSS" => "Gregory of Nyssa", "GREG NAZ" => "Gregory Nazianzen",
  "GREG. NAZ" => "Gregory Nazianzen", ATHAN => "Athanasius", ATHANASIUS => "Athanasius", MAXIM => "Maximus",
  "ISIDORE PELEUS" => "Isidore of Pelusium", EPIPHAN => "Epiphanius", DAMASCENE => "John Damascene",
  CYPRIAN => "Cyprian", "DIONYSIUS AR" => "Dionysius the Areopagite", "EX GESTIS CONC. EPH" => "Acts of the Council of Ephesus");
sub father { my $k = uc shift; $k =~ s/\.$//; $k =~ s/\s+/ /g; return $FATHER{$k} // join(" ", map { ucfirst lc } split / /, $k); }
for my $code (sort keys %FILES) {
  open my $f, '<:encoding(UTF-8)', "$src/$FILES{$code}" or die "$FILES{$code}: $!";
  local $/; my $h = <$f>; close $f;
  $h =~ s/\r//g;
  $h =~ s/<!--.*?-->//gs;
  $h =~ s/<(script|style|head)\b.*?<\/\1>//gsi;
  my @raw = split /<p\b[^>]*>/i, $h;
  my (@sec, $cur, $c, $last);
  my $prevWasHeader = 0;
  my %roman = (I=>1,V=>5,X=>10,L=>50);
  my $rom = sub { my ($n, $p) = (0, 0); for my $ch (reverse split //, shift) { my $v = $roman{$ch}; $n += $v < $p ? -$v : $v; $p = $v if $v > $p; } $n };
  my $addPara = sub {              # [father, reference, text]; a blank father continues the previous one
    my ($name, $ref, $body) = @_;
    return unless $cur && length $body;
    push @{ $cur->{p} }, [$name, $ref, $body];
  };
  for my $r (@raw) {
    last if $r =~ /isidore\.co\/aquinas\/?["']?>|<\/body>/i && !$cur;
    my $t = clean($r);
    next unless length $t;
    if (length($t) < 70 && $t =~ /(?:^|\W)(?:Gospel of \w+, )?Chapter (\d+)$/i) { $c = $1; $last = 0; $prevWasHeader = 0; next; }
    if ($t =~ /^CHAPTER ([IVXL]+)$/) { $c = $rom->($1); $last = 0; $prevWasHeader = 0; next; }
    next unless $c;
    # Verse headers: "Ver. 1: text", "2. text", "Ver. 4-6. text", "1a. text" (red text in Luke and John)
    my $red = $r =~ /color:\s*#ff0000/i;
    $t =~ s/^(Ver\.\s*)?l\. /1. /;                   # OCR: "l." for "1."
    if ($t =~ /^(?:Ver\.\s*)?(\d+)[a-z]?(?:\s*[-–]\s*(\d+)[a-z]?)?[.:]\s+(\S.*)$/) {
      my ($v1, $v2, $body) = ($1, $2 // $1, $3);
      # a typo such as "61" for "51": a number past the end of the chapter that fits ten lower
      if (my $mx = $MAXV{"$code $c"}) { for ($v1, $v2) { $_ -= 10 if $_ > $mx + 1 && $_ - 10 >= $last && $_ - 10 <= $mx; } }
      my $num = defined $2 ? "$v1–$v2" : $v1;
      my $looks = $red || ($v1 > $last && $r =~ /^\s*(?:<\/?a[^>]*>\s*)*<span/i);
      if ($looks && $v1 >= $last && $v1 <= $last + 25 && $v2 >= $v1 && $v2 < $v1 + 25) {
        $body =~ s/\s*\[[^\]]*\d+:\d+[^\]]*\]$//;   # trailing cross-reference "[Mal 3:1]"
        if ($cur && $prevWasHeader) { $cur->{v2} = $v2 + 0 if $v2 > $cur->{v2}; push @{ $cur->{h} }, "$num. $body"; }
        else { $cur = { c => $c + 0, v1 => $v1 + 0, v2 => $v2 + 0, h => ["$num. $body"], p => [] }; push @sec, $cur; }
        $last = $v2; $prevWasHeader = 1; next;
      }
    }
    $prevWasHeader = 0;
    next unless $cur;
    if ($r =~ /<b>\s*[A-Z][A-Za-z. ]{1,30}\s*<\/b>/) {
      # Luke/John: several Fathers per paragraph, each introduced by "<b>NAME</b>;" or "<b>NAME</b>."
      my @parts = split /<b>\s*([A-Z][A-Za-z. ]{1,30}?)\s*<\/b>\s*[.;,:]?/, $r;
      my $pre = clean(shift @parts);
      $addPara->('', '', $pre) if length $pre;
      while (@parts) { my $n = shift @parts; my $body = clean(shift @parts // ''); $addPara->(father($n), '', $body); }
      next;
    }
    # Matthew/Mark: "<span>Bede</span>, in Marc., i, 10: ..."
    if ($r =~ /^\s*(?:<\/?a[^>]*>\s*)*<span[^>]*>([^<]{2,60})<\/span>/i) {
      my $name = clean($1);
      if ($t =~ /^\Q$name\E([^:]{0,140}?):\s+(.*)$/s) {
        my ($ref, $body) = ($1, $2);
        $name .= "." if $ref =~ s/^\.//;
        $ref =~ s/^,?\s*//;
        $addPara->($name, $ref, $body); next;
      }
    }
    $addPara->('', '', $t);
  }
  # Drop the "<p>" fragments after the last section (site footer) — they have no Father and follow the final verse.
  my $paras = 0; $paras += @{ $_->{p} } for @sec;
  my $chs = 0; my %ch; $ch{$_->{c}}++ for @sec; $chs = keys %ch;
  printf "%s: %d chapters, %d sections, %d paragraphs, last %d:%d\n", $code, $chs, scalar @sec, $paras, $sec[-1]{c}, $sec[-1]{v2};
  open my $o, '>', "$out/catena_$code.js" or die;
  print $o 'NTDATA.addCatena(', $json->encode({ code => $code, s => \@sec }), ");\n";
  close $o;
}
