# Spelling mistakes in the source dictionaries (Strong's, LSJ, Whitaker's Words), corrected in the finished lexicon files.
# build.pl and build_ot.pl pass the encoded JSON through fix_typos() just before writing lexicon.js / lexicon_ot.js,
# so the corrections survive a rebuild. Whole words only; add new ones here rather than editing data/ by hand.
use strict;
use warnings;

my %TYPO = (
  # a word run into the article ("atree")
  map({ ("a$_" => "a $_") } qw(bow building debt distance door flag foreigner garment journey mark potion potter quarter ship show spear tenth tent third tree vision wall year)),
  battleorder => 'battle order', colorfrom => 'color from', forcarrying => 'for carrying', fornothing => 'for nothing',
  forshooting => 'for shooting', turnaside => 'turn aside',
  # misspellings
  artifical => 'artificial', ceremial => 'ceremonial', chronicals => 'chronicles', contiuity => 'continuity',
  extenssion => 'extension', foward => 'forward', interog => 'interrog', interogative => 'interrogative',
  mischeif => 'mischief', mllitum => 'militum', natins => 'nations', pracise => 'practise', propect => 'prospect',
  statagem => 'stratagem', synogogue => 'synagogue', techically => 'technically', transitived => 'transitive',
  ususally => 'usually',
);
my $RE = join '|', sort { length $b <=> length $a } keys %TYPO;
$RE = qr/(?<![A-Za-z])($RE)(?![A-Za-z])/;

sub fix_typos { my $s = shift; $s =~ s/$RE/$TYPO{$1}/g; return $s; }

1;
