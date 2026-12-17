/* Checks the app's JavaScript for real mistakes (not style).
   The src/js files share one global scope (they are joined into one <script>), so they are checked together,
   the same way the browser runs them. Usage: node tools/lint.js   (exit code 1 = problems found) */
const fs = require('fs'), path = require('path');
const {Linter} = require('eslint');
const globals = require('globals');
const root = path.join(__dirname, '..');
const order = fs.readFileSync(path.join(root, 'src/ORDER'), 'utf8').split('\n').map(s => s.trim()).filter(s => s.endsWith('.js'));
// join the files, remembering where each one starts so problems are reported as file:line
let code = '', starts = [];
for (const f of order) {
  starts.push([code.split('\n').length, f]);
  code += fs.readFileSync(path.join(root, 'src', f), 'utf8') + '\n';
}
const where = line => {
  let s = starts[0];
  for (const x of starts) if (x[0] <= line) s = x;
  return `src/${s[1]}:${line - s[0] + 1}`;
};
const linter = new Linter();
const msgs = linter.verify(code, {
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: 'script',
    globals: {...globals.browser, AndroidBridge: 'readonly', webkit: 'readonly', Android: 'readonly', Tesseract: 'readonly'}
  },
  rules: {
    'no-undef': 'error',            // a name that is never defined (typo, missing file)
    'no-redeclare': 'error',        // the same name defined twice
    'no-dupe-keys': 'error',        // {a:1, a:2}
    'no-dupe-args': 'error',
    'no-duplicate-case': 'error',
    'no-unreachable': 'error',
    'no-const-assign': 'error',
    'no-self-assign': 'error',
    'no-unsafe-negation': 'error',  // !a in b
    'no-unsafe-finally': 'error',
    'use-isnan': 'error',
    'valid-typeof': 'error',
    'no-cond-assign': ['error', 'except-parens'],
    'no-compare-neg-zero': 'error',
    'no-sparse-arrays': 'error',
    'no-func-assign': 'off'         // wrappers (see ARCHITECTURE.md "Extension points") reassign functions on purpose
  }
});
for (const m of msgs) console.log(`${where(m.line)}:${m.column}  ${m.ruleId || 'syntax'}  ${m.message}`);
console.log(msgs.length ? `\n${msgs.length} problem(s)` : 'lint: no problems');
process.exit(msgs.length ? 1 : 0);
