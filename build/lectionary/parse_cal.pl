#!/usr/bin/perl
# Parse the text of USCCB liturgical calendars (one file per year, from pdftext.js) into one line per day:
# date \t weekday \t title \t rank \t readings (as printed, with Lectionary numbers)
use strict; use warnings; use utf8; use Time::Local;
binmode STDOUT, ':utf8'; binmode STDERR, ':utf8';
my %MON = (JANUARY => 1, FEBRUARY => 2, MARCH => 3, APRIL => 4, MAY => 5, JUNE => 6, JULY => 7, AUGUST => 8,
  SEPTEMBER => 9, OCTOBER => 10, NOVEMBER => 11, DECEMBER => 12);
my %DOW = (SUN => 0, Mon => 1, Tue => 2, Wed => 3, Thu => 4, Fri => 5, Sat => 6);
my $colour = qr/^(?:\s*(?:violet|white|red|green|rose|black|gold|or|\/)\s*)+$/i;
for my $file (@ARGV) {
  open my $fh, '<:utf8', $file or die "$file: $!";
  my ($y, $m, $prevd, @days, $cur);
  while (my $l = <$fh>) {
    chomp $l; $l =~ s/\x{a0}/ /g; $l =~ s/^\s+|\s+$//g;
    next if $l eq '' || $l =~ /^=====PAGE/;
    if (!defined $m && $l =~ /^(JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\b.*?\b(20\d\d)$/) { ($m, $y) = ($MON{$1}, $2); next; }
    next unless defined $m;
    if ($l =~ /^(\d{1,2}) (SUN|Mon|Tue|Wed|Thu|Fri|Sat)\b\s*(.*)$/) {
      my ($d, $dw, $rest) = ($1, $DOW{$2}, $3);
      # the month: the nearest one (this, next or previous) in which day d falls on the printed weekday
      # (February and March share weekdays in common years, so also prefer the date nearest after the previous one)
      my ($best, $bd);
      for my $k (0, 1, -1) {
        my ($mm, $yy) = ($m + $k, $y);
        if ($mm > 12) { $mm = 1; $yy++; } elsif ($mm < 1) { $mm = 12; $yy--; }
        my $t = eval { timegm(0, 0, 12, $d, $mm - 1, $yy) } or next;
        next unless (gmtime $t)[6] == $dw;
        my $dist = defined $cur ? abs($t - $cur->{t} - 86400) : 0;
        ($best, $bd) = ([$mm, $yy, $t], $dist) if !defined $bd || $dist < $bd;
      }
      if (!$best) { print STDERR "no month for $file $y-$m $d\n"; next; }
      ($m, $y) = @$best[0, 1]; my $tt = $best->[2];
      $prevd = $d;
      $cur = { y => $y, m => $m, d => $d, dw => $dw, t => $tt, lines => [$rest] };
      push @days, $cur; next;
    }
    next unless $cur;
    next if $l =~ $colour || $l =~ /^Pss (?:I|II|III|IV|Prop)$/ || $l =~ /^\d+$/;
    next if $l =~ /^(?:JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\b.*20\d\d$/;
    next if $l =~ /^YEAR [ABC]\b/;
    next if $l =~ /^\d+\s+[A-Z][a-z]/ && $l !~ /\(\d+[A-Z]?\)/;   # footnotes
    push @{ $cur->{lines} }, $l;
  }
  for my $D (@days) {
    my $t = timegm(0, 0, 12, $D->{d}, $D->{m} - 1, $D->{y});
    my $wd = (gmtime $t)[6];
    print STDERR "weekday mismatch $file $D->{y}-$D->{m}-$D->{d}\n" if $wd != $D->{dw};
    my $all = join ' ', @{ $D->{lines} };
    $all =~ s/\s*Pss (?:I|II|III|IV|Prop)\b//g; $all =~ s/\s+/ /g;
    printf "%04d-%02d-%02d\t%d\t%s\n", $D->{y}, $D->{m}, $D->{d}, $D->{dw}, $all;
  }
}
