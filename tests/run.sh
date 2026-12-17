#!/bin/bash
# Runs every test against a fresh build. Needs Node + Playwright (npm i playwright; npx playwright install chromium).
# Each test serves the app on its own local port and prints PASS/FAIL lines; the run fails if any test fails.
cd "$(dirname "$0")/.." || exit 1
W=tests/.work; rm -rf $W; mkdir -p $W/root
python3 build.py $W/root/index.html >/dev/null && cp sw.js $W/root/
fail=0
# 1) code checks (need: npm install). Real mistakes first, then layout.
if [ -d node_modules ]; then
  if node tools/lint.js >/tmp/walletti-lint.txt 2>&1; then echo "✓ lint"; else echo "✗ lint"; head -20 /tmp/walletti-lint.txt; fail=1; fi
  if npx prettier --check "src/js/*.js" "src/css/*.css" >/dev/null 2>&1; then echo "✓ format"; else echo "✗ format — run: npm run format"; fail=1; fi
else echo "· lint/format skipped (run npm install)"; fi
# 2) browser tests
for t in tests/*.test.js; do
  out=$(timeout 300 node "$t" "$PWD/$W" 2>&1); last=$(echo "$out" | grep -E 'ALL PASS|FAILED' | tail -1)
  if [ "$last" = "ALL PASS" ]; then echo "✓ $(basename $t)"; else echo "✗ $(basename $t)"; echo "$out" | grep -E 'FAIL|Error' | head -8; fail=1; fi
done
exit $fail
