#!/bin/bash
# Checks to run before every release (every push publishes the site). Run from anywhere:
#   build/check.sh            all checks; the app self-test samples chapters and Mass days (about 2–3 minutes)
#   build/check.sh --full     the self-test reads every chapter and a year of Mass days (longer)
#   build/check.sh --fast     no browser: syntax, data, Mass readings and release bookkeeping only (about 30 seconds)
# Runs automatically before each git push (build/hooks/pre-push; enable once with: git config core.hooksPath build/hooks).
# Needs macOS (osascript, ruby) and, for the self-test, Google Chrome. Exit status 0 only if everything passed.
cd "$(dirname "$0")/.." || exit 1
ROOT="$PWD"
MODE="${1:-}"
status=0
ok()   { echo "✓ $1"; }
bad()  { echo "✗ $1"; status=1; }
run_js() { local out; if out=$(osascript -l JavaScript "$@" 2>&1); then ok "$out"; else bad "$(echo "$out" | sed 's/^.*execution error: Error: //; s/ (-2700)$//')"; fi; }

echo "== Biblia release checks"
run_js build/checks/syntax.js "$ROOT"
run_js build/checks/offline.js "$ROOT"
run_js build/checks/data_integrity.js "$ROOT/data"
run_js build/checks/word_links.js "$ROOT/data"
run_js build/checks/readings.js "$ROOT"
run_js build/checks/grammar.js "$ROOT"
left=$(osascript -l JavaScript build/text_fixes.js dry 2>&1)
if [ -z "$left" ]; then ok "misprints: every correction of build/text_fixes.js stands in data/"; else bad "misprints: corrections of build/text_fixes.js not in data/ (run it): $(echo "$left" | head -5)"; fi

# Release bookkeeping, against what was last pushed: phones keep the old app and data until sw.js says they changed.
base=$(git rev-parse --verify -q '@{u}' 2>/dev/null || git rev-parse --verify -q origin/main 2>/dev/null)
if [ -n "$base" ]; then
  changed=$(git diff --name-only "$base" -- . ; git ls-files --others --exclude-standard)
  swdiff=$(git diff "$base" -- sw.js | grep '^+' | grep -v '^+++')
  shell=$(echo "$changed" | grep -E '^(index\.html|manifest\.webmanifest|app/|icons/|data/lexicon\.js$|data/books_ot\.js$)')
  if [ -n "$shell" ] && ! echo "$swdiff" | grep -q "SHELL_CACHE"; then
    bad "app files changed ($(echo $shell | tr '\n' ' ')) but SHELL_CACHE in sw.js was not raised: installed copies would keep the old app"
  fi
  data=$(echo "$changed" | grep -E '^data/.*\.js$' | grep -vE '^data/(lexicon|books_ot)\.js$')
  if [ -n "$data" ] && ! echo "$swdiff" | grep -q "DATA_CACHE ="; then
    missing=""
    for f in $data; do
      key=$(basename "$f" .js); short=${key#*_}
      echo "$swdiff" | grep -q "match:" && continue
      echo "$swdiff" | grep -qE "(^|[^A-Za-z0-9_])($key|$short)([^A-Za-z0-9_]|$)" || missing="$missing $f"
    done
    if [ -n "$missing" ]; then bad "data files changed without a new DATA_REFRESH entry in sw.js, so phones would keep the old copies:$missing"
    else ok "release bookkeeping: $(echo "$data" | wc -l | tr -d ' ') changed data file(s) are refreshed by sw.js"; fi
  else
    ok "release bookkeeping: sw.js is up to date with the changed files"
  fi
fi

if [ "$MODE" != "--fast" ]; then
  CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  if [ ! -x "$CHROME" ]; then
    bad "self-test skipped: Google Chrome not found (open build/selftest.html yourself, see its comment)"
  else
    q="runner"; [ "$MODE" = "--full" ] && q="runner&full"
    base_port=$((8790 + RANDOM % 200))
    echo "== App self-test (Chrome, three hidden windows, ports $base_port-$((base_port + 2)))"
    part() {
      local port=$((base_port + $1)) profile srv chrome st; profile=$(mktemp -d)
      ruby build/checks/serve.rb "$ROOT" "$port" 1800 & srv=$!
      sleep 1
      "$CHROME" --headless=new --disable-gpu --no-first-run --no-default-browser-check --disable-background-timer-throttling \
        --user-data-dir="$profile" --window-size=1400,1000 "http://127.0.0.1:$port/build/selftest.html?$q&part=$1" >/dev/null 2>&1 & chrome=$!
      wait $srv; st=$?
      kill $chrome 2>/dev/null; wait $chrome 2>/dev/null; rm -rf "$profile"
      return $st
    }
    part 0 & p0=$!; part 1 & p1=$!; part 2 & p2=$!
    st=0; for p in $p0 $p1 $p2; do wait $p || st=1; done
    [ $st -eq 0 ] || status=1
  fi
fi
[ $status -eq 0 ] && echo "== All checks passed" || echo "== Some checks FAILED"
exit $status
