#!/usr/bin/perl
# Turn the day lines of the USCCB liturgical calendars (from parse_cal.pl) into structured days:
#   date, title, rank, and the Masses of the day, each a list of readings [type, citation, Lectionary number].
# Output: JSON lines.  usage: parse_days.pl days.tsv > days.jsonl
use strict; use warnings; use utf8; use JSON::PP;
binmode STDOUT, ':utf8'; binmode STDERR, ':utf8';
my $J = JSON::PP->new->utf8(0)->canonical;

my @BOOKS = ('1 Sm', '2 Sm', '1 Kgs', '2 Kgs', '1 Chr', '2 Chr', '1 Mc', '2 Mc', '1 Cor', '2 Cor', '1 Thes', '2 Thes', '1 Tm', '2 Tm',
  '1 Pt', '2 Pt', '1 Jn', '2 Jn', '3 Jn', qw(Gn Ex Lv Nm Dt Jos Jgs Ru Ezr Neh Tb Jdt Est Jb Ps Pss Prv Eccl Sg Wis Sir Is Jer Lam Bar Ez Dn
  Hos Jl Am Ob Jon Mi Na Hb Zep Zec Hg Mal Mt Mk Lk Jn Acts Rom Gal Eph Phil Col Ti Phlm Heb Jas Jude Rv));
my $BK = join '|', map { quotemeta } sort { length $b <=> length $a } @BOOKS;
my $CIT = qr/(?:$BK)\s+[A-F\d]+:\d|(?:Phlm|Jude|Ob|2 Jn|3 Jn)\s+\d/;   # a citation starts with a book and chapter:verse (Esther's additions use letters)
my %GOSPEL = map { $_ => 1 } qw(Mt Mk Lk Jn);
my $LABEL = qr/(Easter Vigil|Vigil|Day|Night|Dawn|Morning|Chrism Mass|Evening Mass of the Lord\x{2019}s Supper|Evening Mass of the Lord's Supper|Mass during the Day|Extended Vigil):\s*/;
my $LABELNC = qr/(?:Easter Vigil|Vigil|Day|Night|Dawn|Morning|Chrism Mass|Evening Mass of the Lord\x{2019}s Supper|Evening Mass of the Lord's Supper|Mass during the Day|Extended Vigil):/;

open my $in, '<:utf8', $ARGV[0] or die;
while (my $line = <$in>) {
  chomp $line;
  my ($date, $dow, $txt) = split /\t/, $line, 3;
  $txt //= '';
  $txt =~ s/\x{2014}|\x{2013}/\x{2014}/g;
  $txt =~ s/\s+/ /g;
  $txt =~ s/or, for the Extended Vigil:.*?\((?:see )?Lectionary[^)]*\)//;   # the extended Pentecost vigil (Supplement) is left out
  $txt =~ s/\d* ?The following readings may be used[^:]*:.*?\(\d+\)\.?//;   # optional readings in a footnote
  # where the readings begin: the first label or citation
  my $start = length $txt;
  if ($txt =~ /$LABEL|$CIT/) { $start = $-[0]; }
  my $head = substr($txt, 0, $start); my $body = substr($txt, $start);
  $head =~ s/\s*\[[^\]]*\]\d*//g;           # optional memorials in brackets
  $head =~ s/\s*\(Patronal Feastday[^)]*\)//; $head =~ s/\s*Pss\s*(?:I+V?|Prop|I3)?\b//g;
  $head =~ s/\b(?:violet|white|red|green|rose|black)(?:\/\w+)?\b//gi;
  my $rank = '';
  $rank = $1 if $head =~ s/\s+(Solemnity|Feast|Memorial|solemnity|feast|memorial)\b.*$//;
  $head =~ s/\s+\d+$//; $head =~ s/^\s+|\s+$//g; $head =~ s/(\D)\d+$/$1/;
  # readings: groups of text, each ending in a Lectionary number in parentheses
  my (@masses, $mass);
  my $note = '';
  my $rest = $body;
  my $newmass = sub { $mass = { label => $_[0] // '', r => [] }; push @masses, $mass; };
  while ($rest =~ /\G(.*?)\(\s*(?:see [^)]*?,\s*)?(\d+[A-Z]?)\b[^()]*\)/gc) {
    my ($seg, $num) = ($1, $2);
    # a label starts a new Mass
    my @parts = split /(?=$LABELNC)/, $seg;
    for my $p (@parts) {
      my $label;
      if ($p =~ s/^$LABEL//) { $label = $1; $newmass->($label); }
      $newmass->('') unless $mass;
      $p =~ s/\*//g;
      $p =~ s/\((?:first|second) choice\)//g;
      $p =~ s/\bor,\s*at an afternoon or evening Mass,\s*/or /;
      $p =~ s/^\s*or\s+/OR /;
      $p =~ s/^\s+|\s+$//g; $p =~ s/^\///; $p =~ s/\/$//;
      next if $p eq '';
      for my $r (split m{\s*/\s*}, $p) {
        next unless $r =~ /\S/;
        push @{ $mass->{r} }, [$r, $num];
      }
    }
  }
  my $tail = substr($rest, pos($rest) // 0); $tail =~ s/^\s+|\s+$//g;
  $note = $tail if $tail =~ /\S/ && !@masses || $tail =~ /readings/i;
  # reading types by position: the last Gospel is the Gospel; before it the first and second readings
  for my $m (@masses) {
    my @r = @{ $m->{r} };
    # "OR x" right after a reading is an alternative to it
    my @rr;
    for my $x (@r) {
      $x->[0] =~ s/^(?:\s*(?:white|violet|red|green|rose|black)\b)+\s*//i; $x->[0] =~ s/^,\s*//;
      next if $x->[0] =~ /^(?:OR )?or,? (?:for|the Mass)\b/i;          # options for other Masses (Year A, memorials, Thanksgiving)
      if ($x->[0] =~ s/^and\s+// && @rr) { $rr[-1][0] .= " and $x->[0]"; next; }
      if ($x->[0] =~ s/^OR //) { if (@rr) { $rr[-1][0] .= " or $x->[0]"; next; } }
      next unless $x->[0] =~ /^$CIT|^(?:Phlm|Jude|Ob|2 Jn|3 Jn)\s+\d/;
      $x->[0] =~ s/\s*\b(?:white|violet|red|green|rose|black)\b.*$//i;
      $x->[0] =~ s/,?\s*or,\s*in Year [ABC],.*$//;      # Holy Family, Baptism: other years' options
      push @rr, [@$x];
      # a Gospel after other readings completes the Mass; what follows are options (Year A readings in Lent, other years)
      last if @rr >= 2 && $GOSPEL{ ($x->[0] =~ /^($BK)\b/)[0] // '' };
    }
    my @types;
    my $n = @rr;
    my $bk = sub { my ($c) = @_; $c =~ /^($BK)\b/ ? $1 : '' };
    for my $i (0 .. $#rr) {
      my $b = $bk->($rr[$i][0]);
      if ($i == $#rr && $GOSPEL{$b}) { $types[$i] = 'G'; }
      elsif ($i == 0 && $GOSPEL{$b} && $n > 2) { $types[$i] = 'PG'; }   # Palm Sunday: the Gospel of the procession
      else { $types[$i] = undef; }
    }
    my @rd = grep { !defined $types[$_] } 0 .. $#rr;
    if (@rd == 1) { $types[$rd[0]] = '1'; }
    elsif (@rd == 2) { @types[@rd] = ('1', '2'); }
    else { my $k = 0; for my $i (@rd) { $k++; $types[$i] = ($i == $rd[-1] && $bk->($rr[$i][0]) =~ /^(?:Rom|[12] Cor|Gal|Eph|Phil|Col|Heb|[12] Thes|[12] Tm|Ti|Acts|Jas|[12] Pt|[123] Jn|Rv)$/) ? 'E' : "R$k"; } }
    $m->{r} = [ map { [$types[$_], $rr[$_][0], $rr[$_][1]] } 0 .. $#rr ];
  }
  my %seen;
  @masses = grep { @{ $_->{r} } && !$seen{ $_->{label} }++ } @masses;
  print $J->encode({ date => $date, dow => $dow + 0, title => $head, rank => lc $rank, masses => \@masses, ($note ? (note => $note) : ()) }), "\n";
}
