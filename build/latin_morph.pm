package LatinMorph;
# A compact re-implementation of the core of William Whitaker's WORDS
# (stem + ending analysis) using his public data files DICTLINE.GEN,
# INFLECTS.LAT and UNIQUES.LAT.  It is deliberately simpler than WORDS
# (no prefix/suffix word-formation), but handles regular inflection,
# irregular "unique" forms and the enclitics -que, -ne, -ve, -ce, -met.
use strict;
use warnings;
use utf8;

my %PARAMS_DICT = (N => 4, ADJ => 3, V => 3, PRON => 3, PACK => 3, NUM => 4,
                   ADV => 1, PREP => 1, CONJ => 0, INTERJ => 0);
my %PARAMS_INFL = (N => 5, ADJ => 6, V => 7, VPAR => 8, PRON => 5, NUM => 6,
                   SUPINE => 5, ADV => 1, PREP => 1, CONJ => 0, INTERJ => 0);
my %FREQ_SCORE = (A => 6, B => 5, C => 4, D => 3, E => 2, F => 1, I => 1, M => 1, N => 1, X => 3);

my %WORDS = (
  NOM => 'nominative', GEN => 'genitive', DAT => 'dative', ACC => 'accusative',
  ABL => 'ablative', VOC => 'vocative', LOC => 'locative',
  S => 'singular', P => 'plural',
  M => 'masculine', F => 'feminine', N => 'neuter', C => 'common',
  PRES => 'present', IMPF => 'imperfect', FUT => 'future', PERF => 'perfect',
  PLUP => 'pluperfect', FUTP => 'future perfect',
  ACTIVE => 'active', PASSIVE => 'passive',
  IND => 'indicative', SUB => 'subjunctive', IMP => 'imperative', INF => 'infinitive',
  PPL => 'participle', POS => '', COMP => 'comparative', SUPER => 'superlative',
  CARD => 'cardinal', ORD => 'ordinal', DIST => 'distributive', ADVERB => 'numeral adverb',
);
my %POSNAME = (N => 'noun', ADJ => 'adjective', V => 'verb', VPAR => 'participle',
  PRON => 'pronoun', PACK => 'pronoun', NUM => 'numeral', SUPINE => 'supine', ADV => 'adverb',
  PREP => 'preposition', CONJ => 'conjunction', INTERJ => 'interjection');

sub norm {
  my $s = lc shift;
  $s =~ s/æ/ae/g; $s =~ s/œ/oe/g; $s =~ tr/ëäïöüÿéèáíóúj/eaiouyeeaioui/;
  $s =~ s/v/u/g;
  return $s;
}

sub new {
  my ($class, $dir) = @_;
  my $self = bless { entries => [], stems => {}, infl => {}, uniques => {} }, $class;
  $self->_load_dict("$dir/DICTLINE.GEN");
  $self->_load_infl("$dir/INFLECTS.LAT");
  $self->_load_uniques("$dir/UNIQUES.LAT");
  # WORDS hard-codes the verb "sum, esse" (its 2nd stem is empty).
  my $id = scalar @{ $self->{entries} };
  push @{ $self->{entries} }, { pos => 'V', p => ['5', '1', 'TO_BEING'], stems => ['s', '', 'fu', 'fut'],
    freq => 'A', age => 'X', mean => 'be; exist; (also used to form perfect passive verb tenses); be present, happen, take place', cite => 'sum, esse, fui, futurus' };
  push @{ $self->{stems}{$_->[0]} }, [$id, $_->[1]] for ['s', 1], ['', 2], ['fu', 3], ['fut', 4];
  # nominative singular of qui/quis is missing from INFLECTS (WORDS special-cases it)
  push @{ $self->{infl}{i} }, { pos => 'PRON', p => ['1', '0', 'NOM', 'S', 'M'], key => 1, freq => 'A', age => 'X' };
  push @{ $self->{infl}{ae} }, { pos => 'PRON', p => ['1', '0', 'NOM', 'S', 'F'], key => 1, freq => 'A', age => 'X' };
  push @{ $self->{infl}{od} }, { pos => 'PRON', p => ['1', '0', 'NOM', 'S', 'N'], key => 1, freq => 'A', age => 'X' };
  return $self;
}

sub _load_dict {
  my ($self, $file) = @_;
  open my $fh, '<:encoding(latin1)', $file or die "$file: $!";
  while (my $l = <$fh>) {
    $l =~ s/\r?\n$//;
    next if length($l) < 80;
    my @st = map { my $x = substr($l, $_ * 19, 19); $x =~ s/\s+$//; $x } 0 .. 3;
    my @t = split ' ', substr($l, 76);
    my $pos = shift @t;
    next unless defined $pos && exists $PARAMS_DICT{$pos};
    my @p = splice @t, 0, $PARAMS_DICT{$pos};
    my @flags = splice @t, 0, 5;       # AGE AREA GEO FREQ SOURCE
    my $mean = join ' ', @t;
    $mean =~ s/\bin the mist of\b/in the midst of/;   # typo in DICTLINE (the preposition "in")
    if ($mean =~ s/^\|// && @{ $self->{entries} }) {
      my $prev = $self->{entries}[-1];
      if ($prev->{pos} eq $pos && join("|", @{ $prev->{stems} }) eq join("|", map { $_ eq "zzz" ? "" : norm($_) } @st)) { $prev->{mean} .= " " . $mean; next; }
    }
    my $e = { pos => $pos, p => \@p, stems => [map { $_ eq 'zzz' ? '' : norm($_) } @st],
              freq => $flags[3] // 'X', age => $flags[0] // 'X', mean => $mean };
    my $id = scalar @{ $self->{entries} };
    push @{ $self->{entries} }, $e;
    for my $k (0 .. 3) {
      my $s = $e->{stems}[$k];
      next if $s eq '' && !($pos =~ /^(ADV|PREP|CONJ|INTERJ)$/ && $k == 0);
      push @{ $self->{stems}{$s} }, [$id, $k + 1];
    }
  }
}

sub _load_infl {
  my ($self, $file) = @_;
  open my $fh, '<:encoding(latin1)', $file or die "$file: $!";
  while (my $l = <$fh>) {
    $l =~ s/--.*//; $l =~ s/\s+$//;
    next if $l eq '';
    my @t = split ' ', $l;
    my $pos = shift @t;
    next unless exists $PARAMS_INFL{$pos};
    my @p = splice @t, 0, $PARAMS_INFL{$pos};
    my ($key, $len) = splice @t, 0, 2;
    my $end = $len ? norm(shift @t) : '';
    my ($age, $freq) = @t;
    push @{ $self->{infl}{$end} }, { pos => $pos, p => \@p, key => $key, freq => $freq // 'A', age => $age // 'X' };
  }
}

sub _load_uniques {
  my ($self, $file) = @_;
  open my $fh, '<:encoding(latin1)', $file or die "$file: $!";
  my @lines = map { s/\r?\n$//r } <$fh>;
  for (my $i = 0; $i + 2 < @lines; $i += 3) {
    my ($form, $gram, $mean) = @lines[$i .. $i + 2];
    my @t = split ' ', $gram;
    my $pos = shift @t;
    my $n = $PARAMS_INFL{$pos} // 0;
    my @p = splice @t, 0, $n;
    my $id = scalar @{ $self->{entries} };
    push @{ $self->{entries} }, { pos => $pos, p => [], stems => [norm($form)], freq => 'A', mean => $mean, unique => 1, cite => $form };
    push @{ $self->{uniques}{ norm($form) } }, [$id, $pos, \@p];
  }
}

sub _gender_ok {
  my ($ig, $dg) = @_;
  return 1 if $ig eq 'X' || $dg eq 'X' || $ig eq $dg;
  return 1 if $ig eq 'C' && ($dg eq 'M' || $dg eq 'F' || $dg eq 'C');
  return 0;
}

sub _match {
  my ($e, $inf) = @_;
  my $dp = $e->{pos};
  my $ip = $inf->{pos};
  if ($ip eq 'VPAR' || $ip eq 'SUPINE') { return 0 unless $dp eq 'V'; }
  elsif ($ip eq 'PRON') { return 0 unless $dp eq 'PRON' || $dp eq 'PACK'; }
  else { return 0 unless $dp eq $ip; }
  return 1 if $ip =~ /^(CONJ|INTERJ)$/;
  if ($ip eq 'ADV') { return $inf->{p}[0] eq 'X' || $e->{p}[0] eq 'X' || $inf->{p}[0] eq $e->{p}[0]; }
  if ($ip eq 'PREP') { return $inf->{p}[0] eq $e->{p}[0]; }
  my ($iw, $iv) = @{ $inf->{p} }[0, 1];
  my ($dw, $dv) = @{ $e->{p} }[0, 1];
  return 0 unless $iw eq $dw || $iw eq '0';
  return 0 unless $iv eq '0' || $iv eq $dv;
  if ($ip eq 'N') { return _gender_ok($inf->{p}[4], $e->{p}[2]); }
  if ($ip eq 'ADJ' && $e->{p}[2] ne 'X' && $e->{p}[2] ne $inf->{p}[5]) {
    # adjectives fixed to one degree only accept that degree
    return 0 unless $e->{p}[2] eq 'POS' && $inf->{p}[5] eq 'POS';
  }
  if ($ip eq 'NUM' && $e->{p}[2] ne $inf->{p}[5]) { return 0; }
  if ($ip eq 'V' || $ip eq 'VPAR') {
    my $kind = $e->{p}[2] // '';
    my $voice = $ip eq 'V' ? $inf->{p}[3] : $inf->{p}[6];
    return 0 if $kind eq 'DEP' && $voice eq 'ACTIVE' && $ip eq 'V';
    return 0 if $kind eq 'IMPERS' && $ip eq 'V' && $inf->{p}[5] ne '3';
  }
  return 1;
}

sub describe_infl {
  my ($pos, $p) = @_;
  my @p = @$p;
  my @w;
  if ($pos eq "N") { @w = @p[2, 3]; }
  elsif ($pos eq "PRON" || $pos eq "SUPINE") { @w = @p[2, 3, 4]; }
  elsif ($pos eq 'ADJ') { @w = @p[2, 3, 4, 5]; }
  elsif ($pos eq 'NUM') { @w = @p[2, 3, 4, 5]; }
  elsif ($pos eq 'V') { @w = @p[2 .. 6]; @w = grep { $_ ne '0' } @w; }
  elsif ($pos eq 'VPAR') { @w = (@p[5, 6], 'PPL', @p[2, 3, 4]); }
  elsif ($pos eq 'ADV') { @w = ($p[0]); }
  elsif ($pos eq 'PREP') { @w = ("+ $p[0]"); }
  my @out;
  for my $x (@w) {
    next if !defined $x || $x eq 'X' || $x eq '';
    if ($x =~ /^\+ (\w+)/) { push @out, "with " . ($WORDS{$1} // $1); next; }
    if ($x =~ /^[123]$/) { push @out, ($x == 1 ? '1st' : $x == 2 ? '2nd' : '3rd') . ' person'; next; }
    my $t = $WORDS{$x} // lc $x;
    push @out, $t if $t ne '';
  }
  my $pn = $POSNAME{$pos} // lc $pos;
  if ($pos eq 'VPAR') { $pn = 'participle'; @out = grep { $_ ne 'participle' } @out; }
  if ($pos eq 'V' && grep { $_ eq 'infinitive' } @out) { $pn = 'verb'; }
  return join(' ', @out) . ($pn ? (@out ? " — $pn" : $pn) : '');
}

# Raw analysis of a normalized form, without enclitics.
sub _analyze_plain {
  my ($self, $f) = @_;
  my @res;
  if (my $u = $self->{uniques}{$f}) {
    for my $x (@$u) { push @res, { id => $x->[0], parse => describe_infl($x->[1], $x->[2]), score => 8 }; }
  }
  for my $i (0 .. length $f) {
    my $end = substr($f, $i);
    my $infs = $self->{infl}{$end} or next;
    my $stem = substr($f, 0, $i);
    my $cands = $self->{stems}{$stem} or next;
    for my $c (@$cands) {
      my ($id, $k) = @$c;
      my $e = $self->{entries}[$id];
      for my $inf (@$infs) {
        next unless $inf->{key} == $k;
        next unless _match($e, $inf);
        my $sc = ($FREQ_SCORE{ $e->{freq} } // 3) + ($FREQ_SCORE{ $inf->{freq} } // 3) * 0.5;
        $sc -= 2 if $inf->{age} =~ /^[ABH]$/;   # archaic / early forms
        push @res, { id => $id, parse => describe_infl($inf->{pos}, $inf->{p}), score => $sc };
      }
    }
  }
  return @res;
}

sub analyze {
  my ($self, $form) = @_;
  my $f = norm($form);
  my @res = $self->_analyze_plain($f);
  my $tack = '';
  if (!@res) {
    for my $t (qw(que ne ue ce met dem pte)) {
      next unless $f =~ /^(.+)\Q$t\E$/ && length($1) > 1;
      my @r = $self->_analyze_plain($1);
      if (@r) { @res = @r; $tack = $t eq 'ue' ? 've' : $t; last; }
    }
  }
  # group by entry; keep best score + list of parses
  my %by;
  for my $r (@res) {
    my $g = $by{ $r->{id} } //= { id => $r->{id}, score => -99, parses => [] };
    $g->{score} = $r->{score} if $r->{score} > $g->{score};
    push @{ $g->{parses} }, $r->{parse} unless grep { $_ eq $r->{parse} } @{ $g->{parses} };
  }
  # collapse entries with identical meaning (WORDS often lists duplicates)
  my @g = sort { $b->{score} <=> $a->{score} || $a->{id} <=> $b->{id} } values %by;
  my (%seen, @out);
  for my $x (@g) {
    my $e = $self->{entries}[ $x->{id} ];
    my $k = $self->citation($x->{id}) . '|' . $e->{mean};
    next if $seen{$k}++;
    push @out, $x;
  }
  return { tackon => $tack, entries => \@out };
}

# Build a dictionary citation form for an entry, e.g. "dominus, domini".
sub _form_for {
  my ($self, $e, $pos, $test) = @_;
  my $best;
  for my $end (sort keys %{ $self->{infl} }) {   # sorted: the same citation form on every build
    for my $inf (@{ $self->{infl}{$end} }) {
      next unless $inf->{pos} eq $pos;
      next unless _match($e, $inf);
      next unless $test->($inf->{p});
      my $s = $e->{stems}[ $inf->{key} - 1 ] // '';
      next if $s eq '' && $end eq '';
      my $sc = ($FREQ_SCORE{ $inf->{freq} } // 3) + ($inf->{p}[1] ne '0' ? 0.5 : 0);
      $sc -= 3 if $inf->{age} =~ /^[ABH]$/;
      $best = [$sc, $s . $end] if !$best || $sc > $best->[0];
    }
  }
  return $best ? $best->[1] : undef;
}

sub citation {
  my ($self, $id) = @_;
  my $e = $self->{entries}[$id];
  return $e->{cite_cache} if defined $e->{cite_cache};
  my $c;
  my %PRON_CITE = (qu => 'qui, quae, quod', n => 'nos (pl. of ego)', m => 'ego', t => 'tu', u => 'vos (pl. of tu)',
                   s => 'sui (reflexive)', i => 'is, ea, id', h => 'hic, haec, hoc', ill => 'ille, illa, illud',
                   ist => 'iste, ista, istud', ips => 'ipse, ipsa, ipsum', ide => 'idem, eadem, idem', aliqu => 'aliqui, aliqua, aliquod');
  if ($e->{cite}) { $c = $e->{cite}; }
  elsif (($e->{pos} eq 'PRON' || $e->{pos} eq 'PACK') && $PRON_CITE{ $e->{stems}[0] }) { $c = $PRON_CITE{ $e->{stems}[0] }; }
  elsif ($e->{pos} eq 'N') {
    my $n = $self->_form_for($e, 'N', sub { $_[0][2] eq 'NOM' && $_[0][3] eq 'S' })
         // $self->_form_for($e, 'N', sub { $_[0][2] eq 'NOM' });
    my $g = $self->_form_for($e, 'N', sub { $_[0][2] eq 'GEN' && $_[0][3] eq 'S' });
    $c = join ', ', grep { defined } $n, $g;
    $c .= " ($e->{p}[2])" if $c && $e->{p}[2] =~ /^[MFNC]$/;
  }
  elsif ($e->{pos} eq 'ADJ') {
    my @f = map { my $gn = $_; $self->_form_for($e, 'ADJ', sub { $_[0][2] eq 'NOM' && $_[0][3] eq 'S' && ($_[0][4] eq $gn || $_[0][4] eq 'X' || ($gn ne 'N' && $_[0][4] eq 'C')) && $_[0][5] eq ($e->{p}[2] eq 'X' ? 'POS' : $e->{p}[2]) }) } qw(M F N);
    my %u; @f = grep { defined && !$u{$_}++ } @f;
    $c = join ', ', @f;
  }
  elsif ($e->{pos} eq 'V') {
    my $dep = ($e->{p}[2] // '') eq 'DEP';
    my $voice = $dep ? 'PASSIVE' : 'ACTIVE';
    my $p1 = $self->_form_for($e, 'V', sub { $_[0][2] eq 'PRES' && $_[0][3] eq $voice && $_[0][4] eq 'IND' && $_[0][5] eq '1' && $_[0][6] eq 'S' })
          // $self->_form_for($e, 'V', sub { $_[0][2] eq 'PRES' && $_[0][4] eq 'IND' && $_[0][5] eq '3' && $_[0][6] eq 'S' });
    my $inf = $self->_form_for($e, 'V', sub { $_[0][2] eq 'PRES' && $_[0][3] eq $voice && $_[0][4] eq 'INF' });
    my $pf = $dep ? undef : (($e->{stems}[2] // '') ne '' ? $e->{stems}[2] . 'i' : undef);
    my $ppp = ($e->{stems}[3] // '') ne '' ? $e->{stems}[3] . 'us' . ($dep ? ' sum' : '') : undef;
    $c = join ', ', grep { defined } $p1, $inf, $pf, $ppp;
  }
  elsif ($e->{pos} eq 'PRON' || $e->{pos} eq 'PACK') {
    $c = $self->_form_for($e, 'PRON', sub { $_[0][2] eq 'NOM' && $_[0][3] eq 'S' }) // $e->{stems}[0];
  }
  elsif ($e->{pos} eq 'NUM') {
    # numerals are cited in the masculine (ambo, duo, tres)
    $c = $self->_form_for($e, 'NUM', sub { $_[0][2] eq 'NOM' && $_[0][4] =~ /^[MXC]$/ })
      // $self->_form_for($e, 'NUM', sub { $_[0][2] eq 'NOM' }) // $e->{stems}[0];
  }
  else { $c = $e->{stems}[0]; }
  $c = $e->{stems}[0] if !defined $c || $c eq '';
  $e->{cite_cache} = $c;
  return $c;
}

sub entry { $_[0]{entries}[ $_[1] ] }
sub posname { my $e = $_[0]{entries}[ $_[1] ]; my $p = $POSNAME{ $e->{pos} } // lc $e->{pos};
  if ($e->{pos} eq 'N') { $p .= " (decl. $e->{p}[0])" if ($e->{p}[0] // "") =~ /^[1-5]$/; }
  if ($e->{pos} eq 'V') { $p .= " (conj. $e->{p}[0])" if ($e->{p}[0] // "") =~ /^[1-4]$/; $p .= ', deponent' if ($e->{p}[2] // '') eq 'DEP'; }
  return $p; }

1;
