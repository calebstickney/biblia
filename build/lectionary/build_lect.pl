#!/usr/bin/perl
# Build data/lectionary.js from the structured calendar days (parse_days.pl) and, for the Responsorial Psalms, the
# daily readings of the catholic-readings-api project (MIT licence).
#   E: Lectionary number => [ [type, citation], ... ]; a citation that changes with the Sunday cycle (A/B/C) or the
#      weekday cycle (I/II) is { A: .., B: .., C: .. } or { I: .., II: .. }
#   S: "MM-DD" => [ title, rank (S solemnity, F feast, M memorial), Lectionary number of its proper readings or 0 ]
# usage: build_lect.pl days.jsonl <catholic-readings-api/readings> <out-dir> <expected.json> <lectio-api data dir>
use strict; use warnings; use utf8; use JSON::PP; use Time::Local;
binmode STDOUT, ':utf8'; binmode STDERR, ':utf8';
my ($DAYS, $CRA, $OUT, $EXPECT, $LECTIO) = @ARGV;
my $J = JSON::PP->new->utf8->canonical;

sub epoch { my ($y, $m, $d) = split /-/, $_[0]; timegm(0, 0, 12, $d, $m - 1, $y) }
sub advent1 { my ($y) = @_; my $t = timegm(0, 0, 12, 27, 10, $y); $t += 86400 while (gmtime $t)[6] != 0; $t }
sub cycles {
  my ($date) = @_; my $t = epoch($date); my $y = (gmtime $t)[5] + 1900;
  my $ly = $t >= advent1($y) ? $y + 1 : $y;
  return ((qw(A B C))[($ly - 1) % 3], $ly % 2 ? 'I' : 'II');
}
# citations: explicit book after "or", tidy spacing, "and" in psalm verses
my %FULL = (Genesis => 'Gn', Exodus => 'Ex', Leviticus => 'Lv', Numbers => 'Nm', Deuteronomy => 'Dt', Joshua => 'Jos', Judges => 'Jgs',
  Ruth => 'Ru', Psalm => 'Ps', Psalms => 'Ps', Isaiah => 'Is', Wisdom => 'Wis', Sirach => 'Sir', Romans => 'Rom', John => 'Jn', Daniel => 'Dn');
sub canon {
  my ($c) = @_;
  $c =~ s/\s+/ /g; $c =~ s/^\s+|\s+$//g; $c =~ s/\x{2013}/\x{2014}/g;
  $c =~ s/,?\s*or,\s*(?:for|in)\s*Year\s*[ABC],.*$//i; $c =~ s/,?\s*or,inYear.*$//;   # other years' options
  $c =~ s/\s*\([^)]*\)//g; $c =~ s/\bTit\b/Ti/g; $c =~ s/(\d)\.\s(\d)/$1, $2/g;
  $c =~ s/(\d[a-e]?)-(\d+:)/$1\x{2014}$2/g;   # a range across chapters takes a long dash
  my @alt = split / or /, $c;
  my $book = '';
  for (@alt) {
    if (/^((?:[123] )?[A-Z][a-z]+) /) { $book = $1; } elsif ($book) { $_ = "$book $_"; }
  }
  return join ' or ', @alt;
}

# ---- days
my (%val, %order, %numtitle, %sanct, %expect, %dayfirst);
open my $in, '<:utf8', $DAYS or die;
while (my $l = <$in>) {
  my $d = JSON::PP->new->decode($l);
  my ($sc, $wc) = cycles($d->{date});
  my @exp;
  for my $m (@{ $d->{masses} }) {
    my @nums;
    for my $r (@{ $m->{r} }) {
      my ($type, $cit, $n) = @$r;
      $cit = canon($cit);
      push @{ $val{$n}{$type} }, [$cit, $sc, $wc, $d->{date}];
      $order{$n}{$type} //= scalar keys %{ $order{$n} };
      push @nums, $n unless grep { $_ eq $n } @nums;
      push @{ $dayfirst{ $d->{date} } }, [$n, $cit] if $type eq '1';   # each Mass's first reading
    }
    push @exp, join ',', @nums;
  }
  $expect{ $d->{date} } = { n => join('|', @exp), t => $d->{title}, r => $d->{rank} } if @exp;
  # fixed-date celebrations: title, rank and proper readings
  my ($mmdd) = $d->{date} =~ /-(\d\d-\d\d)$/;
  my $rank = $d->{rank} =~ /^s/ ? 'S' : $d->{rank} =~ /^f/ ? 'F' : $d->{rank} =~ /^m/ ? 'M' : '';
  next unless $rank;
  my ($prop) = grep { /^(\d+)/ && $1 >= 509 && $1 <= 706 && $_ ne '572A' && $_ ne '573' } map { $_->[2] } map { @{ $_->{r} } } @{ $d->{masses} };
  push @{ $sanct{$mmdd} }, [$d->{title}, $rank, $prop // 0];
}

# ---- psalms from catholic-readings-api, where its first reading agrees with the calendar's
my %BOOKCODE = (%FULL, 'Proverbs' => 'Prv', 'Ecclesiastes' => 'Eccl', 'Song of Songs' => 'Sg', 'Jeremiah' => 'Jer', 'Lamentations' => 'Lam',
  'Baruch' => 'Bar', 'Ezekiel' => 'Ez', 'Hosea' => 'Hos', 'Joel' => 'Jl', 'Amos' => 'Am', 'Obadiah' => 'Ob', 'Jonah' => 'Jon', 'Micah' => 'Mi',
  'Nahum' => 'Na', 'Habakkuk' => 'Hb', 'Zephaniah' => 'Zep', 'Haggai' => 'Hg', 'Zechariah' => 'Zec', 'Malachi' => 'Mal', 'Tobit' => 'Tb',
  'Judith' => 'Jdt', 'Esther' => 'Est', 'Job' => 'Jb', 'Ezra' => 'Ezr', 'Nehemiah' => 'Neh', '1 Samuel' => '1 Sm', '2 Samuel' => '2 Sm',
  '1 Kings' => '1 Kgs', '2 Kings' => '2 Kgs', '1 Chronicles' => '1 Chr', '2 Chronicles' => '2 Chr', '1 Maccabees' => '1 Mc', '2 Maccabees' => '2 Mc',
  'Acts' => 'Acts', 'Acts of the Apostles' => 'Acts', '1 Corinthians' => '1 Cor', '2 Corinthians' => '2 Cor', 'Galatians' => 'Gal', 'Ephesians' => 'Eph',
  'Philippians' => 'Phil', 'Colossians' => 'Col', '1 Thessalonians' => '1 Thes', '2 Thessalonians' => '2 Thes', '1 Timothy' => '1 Tm',
  '2 Timothy' => '2 Tm', 'Titus' => 'Ti', 'Philemon' => 'Phlm', 'Hebrews' => 'Heb', 'James' => 'Jas', '1 Peter' => '1 Pt', '2 Peter' => '2 Pt',
  '1 John' => '1 Jn', '2 John' => '2 Jn', '3 John' => '3 Jn', 'Jude' => 'Jude', 'Revelation' => 'Rv', 'Matthew' => 'Mt', 'Mark' => 'Mk', 'Luke' => 'Lk');
sub abbr { my ($c) = @_; return '' unless $c; $c =~ s/\s+/ /g; $c =~ s/^\s+//; $c =~ s/^((?:[123] )?[A-Z][A-Za-z ]+?) (?=\d|[A-F]:)/$BOOKCODE{$1} ? "$BOOKCODE{$1} " : "$1 "/e; $c =~ s/ and (\d)/, $1/g; canon($c) }
my ($pgot, $pskip) = (0, 0);
my %allsouls;
for my $f (glob "$CRA/*/*.json") {
  my ($y, $md) = $f =~ m{/(\d{4})/(\d\d-\d\d)\.json$} or next;
  my $date = "$y-$md";
  open my $h, '<:raw', $f or next; local $/; my $x = eval { $J->decode(<$h>) } or next;
  my $R = $x->{readings} or next;
  if ($md eq '11-02' && $R->{firstReading}) { %allsouls = map { $_ => abbr($R->{ { 1 => 'firstReading', P => 'psalm', 2 => 'secondReading', G => 'gospel' }->{$_} }) } qw(1 P 2 G); }
  my $dfs = $dayfirst{$date} or next;
  my $first = abbr($R->{firstReading}); my $ps = abbr($R->{psalm});
  next unless $ps;
  # the Mass (of the day's Masses) whose first reading is the one given there
  my ($b2, $c2) = $first =~ /^((?:[123] )?[A-Za-z]+) ([A-F\d]+):/;
  my ($df) = grep { my ($b1, $c1) = $_->[1] =~ /^((?:[123] )?[A-Za-z]+) ([A-F\d]+):/; $b1 && $b2 && $b1 eq $b2 && $c1 eq $c2 } @$dfs;
  if (!$df) { $pskip++; next; }
  my ($sc, $wc) = cycles($date);
  push @{ $val{ $df->[0] }{P} }, [$ps, $sc, $wc, $date]; $pgot++;
  $order{ $df->[0] }{P} //= 0.5;
}
print STDERR "psalms: $pgot days used, $pskip skipped (first reading disagrees)\n";
if (%allsouls) { $val{668} = { map { $_ => [[$allsouls{$_}, 'A', 'I', 'x']] } grep { $allsouls{$_} } keys %allsouls }; %{ $order{668} } = (1 => 0, P => 0.5, 2 => 1, G => 2); }

# ---- per number and type: one citation, or one per Sunday or weekday cycle
my %E; my $amb = 0;
my %TORD = (PG => 0, 1 => 1, P => 2, 2 => 3, (map { ("R$_" => 3 + $_) } 1 .. 7), E => 11, G => 12);
for my $n (keys %val) {
  my @entry;
  # weekday readings (175-508) change with the weekday cycle; the psalm source covers only two years, in which the
  # Sunday and weekday cycles move together, so try the weekday cycle first there
  my $weekday = $n =~ /^(\d+)$/ && $1 >= 175 && $1 <= 508;
  for my $type (sort { ($TORD{$a} // 9) <=> ($TORD{$b} // 9) } keys %{ $val{$n} }) {
    my @v = @{ $val{$n}{$type} };
    my %all; $all{ $_->[0] }++ for @v;
    my ($top) = sort { $all{$b} <=> $all{$a} || $a cmp $b } keys %all;
    my $pick = $top;
    if ($all{$top} < 0.9 * @v) {
      my $try = sub {
        my ($k) = @_; my %g; $g{ $_->[$k] }{ $_->[0] }++ for @v;
        my %r; for my $c (keys %g) { my ($t) = sort { $g{$c}{$b} <=> $g{$c}{$a} || $a cmp $b } keys %{ $g{$c} }; my $tot = 0; $tot += $_ for values %{ $g{$c} }; return undef if $g{$c}{$t} < 0.55 * $tot; $r{$c} = $t; }
        \%r;
      };
      my $by = $weekday ? ($try->(2) || $try->(1)) : ($try->(1) || $try->(2));
      if ($by && keys(%$by) > 1) { my %u = map { $_ => 1 } values %$by; $pick = keys(%u) > 1 ? $by : $top; }
      else { $amb++; print STDERR "ambiguous $n $type: ", join(' | ', map { "$_ ×$all{$_}" } sort { $all{$b} <=> $all{$a} } keys %all), "\n" if $amb <= 40; }
    }
    push @entry, [$type, $pick];
  }
  $E{$n} = \@entry;
}
print STDERR "ambiguous: $amb\n";

# ---- Sunday and feast psalms from lectio-api (Years A, B, C), matched by first reading and Gospel
if ($LECTIO) {
  my $cit_of = sub { my ($e, $type, $cyc) = @_; my ($r) = grep { $_->[0] eq $type } @$e or return ''; ref $r->[1] ? ($r->[1]{$cyc} // '') : $r->[1] };
  my $key = sub { my ($c) = @_; $c =~ /^((?:[123] )?[A-Za-z]+ [A-F\d]+:\d+)/ ? $1 : '' };
  my ($got, $have) = (0, 0);
  for my $f (glob "$LECTIO/year-*.json") {
    my ($cyc) = $f =~ /year-([abc])\.json$/; $cyc = uc $cyc;
    open my $h, '<:raw', $f or next; local $/; my $x = $J->decode(<$h>);
    my @R; my $walk; $walk = sub { my $o = shift; if (ref $o eq 'HASH') { push @R, $o->{readings} if ref $o->{readings} eq 'HASH' && $o->{readings}{psalm}; $walk->($_) for values %$o; } elsif (ref $o eq 'ARRAY') { $walk->($_) for @$o; } };
    $walk->($x);
    for my $r (@R) {
      my ($k1, $kg) = ($key->(abbr($r->{first})), $key->(abbr($r->{gospel})));
      next unless $k1 && $kg;
      for my $n (grep { /^(\d+)/ && ($1 < 175 || $1 >= 509) } keys %E) {
        my $e = $E{$n};
        next unless $key->($cit_of->($e, '1', $cyc)) eq $k1 && $key->($cit_of->($e, 'G', $cyc)) eq $kg;
        my ($p) = grep { $_->[0] eq 'P' } @$e;
        if ($p && (!ref $p->[1] || $p->[1]{$cyc})) { $have++; next; }
        my $ps = abbr($r->{psalm});
        if (!$p) { $p = ['P', { $cyc => $ps }]; @$e = sort { ($TORD{ $a->[0] } // 9) <=> ($TORD{ $b->[0] } // 9) } @$e, $p; }
        else { $p->[1]{$cyc} = $ps; }
        $got++;
      }
    }
  }
  # a psalm the same in every cycle is one citation
  for my $e (values %E) { for my $r (@$e) { next unless ref $r->[1]; my %u = map { $_ => 1 } values %{ $r->[1] }; $r->[1] = (values %{ $r->[1] })[0] if keys(%u) == 1 && keys(%{ $r->[1] }) == 3; } }
  print STDERR "lectio-api psalms: $got added, $have already known\n";
}
# ---- fixed dates: the most common title and rank; proper readings if they were ever used.
# A celebration counts only on its own date: not where it was transferred in some year (the Annunciation on March 26),
# and not the memorials that move with Easter (Mother of the Church, Immaculate Heart) or temporal days.
my %home;
{
  my %c; for my $md (keys %sanct) { $c{ lc $_->[0] }{$md}++ for @{ $sanct{$md} }; }
  for my $tl (keys %c) { my ($best) = sort { $c{$tl}{$b} <=> $c{$tl}{$a} } keys %{ $c{$tl} }; $home{$tl} = $best; }
}
my $MOVING = qr/immaculate heart|mother of the church|sunday|week|holy family|baptism of the lord|epiphany|ascension|pentecost|trinity|body and blood|sacred heart|king of the universe|mary, the holy mother of god|nativity of the lord|ash wednesday|holy week|octave|easter|passion/i;
my %S;
for my $md (sort keys %sanct) {
  my @c = grep { $home{ lc $_->[0] } eq $md && $_->[0] !~ $MOVING && $_->[0] !~ /\d:\d|\(\d+\)/ } @{ $sanct{$md} };
  next unless @c;
  $sanct{$md} = \@c;
  my %t; $t{ $_->[0] . "\t" . $_->[1] }++ for @{ $sanct{$md} };
  my ($best) = sort { $t{$b} <=> $t{$a} || $a cmp $b } keys %t;
  my ($title, $rank) = split /\t/, $best;
  my %p; $p{ $_->[2] }++ for grep { $_->[2] } @{ $sanct{$md} };
  my ($prop) = sort { $p{$b} <=> $p{$a} } keys %p;
  $S{$md} = [$title, $rank, $prop // 0];
}
open my $o, '>:raw', "$OUT/lectionary.js" or die;
print $o 'NTDATA.setLectionary(', $J->encode({ E => \%E, S => \%S }), ");\n";
close $o;
printf STDERR "entries %d, fixed dates %d\n", scalar keys %E, scalar keys %S;
if ($EXPECT) { open my $x, '>:raw', $EXPECT or die; print $x $J->encode(\%expect); }
