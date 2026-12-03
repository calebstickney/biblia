# Fills the gaps in the Open Scriptures Strong's Greek dictionary (strongs-greek-dictionary.js).
#
# That edition drops every Greek word that has no Strong's number of its own ("perhaps from (much)" for Strong's
# "perhaps from ἄγαν (much)") and writes references to the Hebrew dictionary as Greek ones ("compare G5689" for H5689).
# The MorphGNT edition of the same dictionary (strongsgreek.xml, https://github.com/morphgnt/strongs-dictionary-xml)
# keeps both. For each entry this renders the MorphGNT derivation and definition twice: once the way Open Scriptures
# prints them (Greek words dropped, Hebrew numbers as G), once in full. Only where the first agrees word for word with
# the Open Scriptures text is the entry repaired from the second, word by word, keeping the Open Scriptures wording,
# punctuation and its division between derivation and definition; nothing else changes.
#
#   strongs_fill($strongs, "$SRC/strongsgreek.xml")   # $strongs: the decoded Open Scriptures hash ("G25" => {...})
use strict;
use warnings;
use utf8;
use Unicode::Normalize qw(NFC);

sub _sf_norm {
  my $s = NFC(shift // '');
  $s =~ tr/[]/()/;
  $s =~ s/\s+/ /g; $s =~ s/\s+([,;:.)])/$1/g; $s =~ s/\(\s+/(/g; $s =~ s/^\s+|\s+$//g;
  return $s;
}
sub _sf_render {
  my ($x, $full, $lemma) = @_;
  $x =~ s{<greek\b[^>]*\bunicode="([^"]*)"[^>]*/>}{$full ? " $1 " : ''}ge;
  $x =~ s{<strongsref\b[^>]*\blanguage="(\w+)"[^>]*\bstrongs="0*(\d+)"[^>]*/>}{
    my ($lang, $n) = ($1, $2);
    $lang eq 'HEBREW' ? ($full ? "H$n" : "G$n") : "G$n" . ($lemma->{$n} ? " ($lemma->{$n})" : '');
  }ge;
  $x =~ s/<[^>]+>//g;
  $x =~ s/&amp;/&/g; $x =~ s/&lt;/</g; $x =~ s/&gt;/>/g; $x =~ s/&quot;/"/g; $x =~ s/&apos;/'/g;
  return _sf_norm($x);
}
# longest common subsequence of two token lists: pairs [i, j] of equal tokens, in order
sub _sf_lcs {
  my ($a, $b) = @_;
  my @L; my ($n, $m) = (scalar @$a, scalar @$b);
  for my $i (reverse 0 .. $n) { for my $j (reverse 0 .. $m) {
    $L[$i][$j] = ($i == $n || $j == $m) ? 0 : $a->[$i] eq $b->[$j] ? $L[$i + 1][$j + 1] + 1 : ($L[$i + 1][$j] >= $L[$i][$j + 1] ? $L[$i + 1][$j] : $L[$i][$j + 1]);
  } }
  my @pairs; my ($i, $j) = (0, 0);
  while ($i < $n && $j < $m) {
    if ($a->[$i] eq $b->[$j]) { push @pairs, [$i, $j]; $i++; $j++; }
    elsif ($L[$i + 1][$j] >= $L[$i][$j + 1]) { $i++; } else { $j++; }
  }
  return @pairs;
}
sub strongs_fill {
  my ($strongs, $xmlfile) = @_;
  return 0 unless -f $xmlfile;
  open my $fh, '<:utf8', $xmlfile or die "$xmlfile: $!";
  local $/; my $xml = <$fh>; close $fh;
  my %lemma;
  my @entries = $xml =~ m{<entry strongs="0*(\d+)">(.*?)</entry>}gs;
  for (my $i = 0; $i < @entries; $i += 2) {
    my ($n, $body) = @entries[$i, $i + 1];
    $lemma{$n} = NFC($1) if $body =~ m{<strongs>\d+</strongs>\s*<greek\b[^>]*\bunicode="([^"]*)"};
  }
  my $fixed = 0;
  for (my $i = 0; $i < @entries; $i += 2) {
    my ($n, $body) = @entries[$i, $i + 1];
    my $e = $strongs->{"G$n"} or next;
    my ($d) = $body =~ m{<strongs_derivation>(.*?)</strongs_derivation>}s; $d //= '';
    my ($f) = $body =~ m{<strongs_def>(.*?)</strongs_def>}s; $f //= '';
    my @as = split / /, _sf_norm(_sf_render($d, 0, \%lemma) . ' ' . _sf_render($f, 0, \%lemma));
    my @full = split / /, _sf_norm(_sf_render($d, 1, \%lemma) . ' ' . _sf_render($f, 1, \%lemma));
    my @od = split / /, _sf_norm($e->{derivation}); my @of = split / /, _sf_norm($e->{strongs_def});
    next if "@as" eq "@full" || "@as" ne "@od @of" =~ s/^ | $//gr;
    # where Open Scriptures ends the derivation, in the full text: after the full token matching its last derivation token
    # a Hebrew number counts as the same word as the Greek one Open Scriptures printed for it
    my @pairs = _sf_lcs([map { s/\bG(?=\d)/H/r } @as], [map { s/\bG(?=\d)/H/r } @full]);
    my %to = map { $_->[0] => $_->[1] } @pairs;
    my $cut = 0;
    if (@od) { my $k = $#od; $k-- while $k >= 0 && !exists $to{$k}; $cut = $k >= 0 ? $to{$k} + 1 : 0; }
    my $nd = join ' ', @full[0 .. $cut - 1]; my $nf = join ' ', @full[$cut .. $#full];
    $nd = _sf_norm($nd); $nf = _sf_norm($nf);
    $fixed++ if $nd ne _sf_norm($e->{derivation}) || $nf ne _sf_norm($e->{strongs_def});
    $e->{derivation} = $nd if @od || $nd ne '';
    $e->{strongs_def} = ' ' . $nf;   # Open Scriptures definitions start with a space
  }
  return $fixed;
}
1;
