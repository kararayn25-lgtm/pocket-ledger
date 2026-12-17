#!/bin/bash
# Runs every test against a fresh build. Needs Node + Playwright (npm i playwright; npx playwright install chromium).
# Each test serves the app on its own local port and prints PASS/FAIL lines; the run fails if any test fails.
cd "$(dirname "$0")/.." || exit 1
W=tests/.work; rm -rf $W; mkdir -p $W/root
python3 build.py $W/root/index.html >/dev/null && cp sw.js $W/root/
fail=0
for t in tests/*.test.js; do
  out=$(timeout 300 node "$t" "$PWD/$W" 2>&1); last=$(echo "$out" | grep -E 'ALL PASS|FAILED' | tail -1)
  if [ "$last" = "ALL PASS" ]; then echo "✓ $(basename $t)"; else echo "✗ $(basename $t)"; echo "$out" | grep -E 'FAIL|Error' | head -8; fail=1; fi
done
exit $fail
