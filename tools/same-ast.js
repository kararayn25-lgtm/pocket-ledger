/* Proves that reformatting changed only layout: compares the program structure (AST) of two copies of each file,
   ignoring positions, comments and quote style. Usage: node tools/same-ast.js <oldDir> <newDir> */
const fs = require('fs'), path = require('path');
const espree = require(require.resolve('espree', {paths: [path.dirname(require.resolve('eslint'))]}));
const [a, b] = process.argv.slice(2);
const strip = n => {
  if (Array.isArray(n)) return n.map(strip);
  if (!n || typeof n !== 'object') return n;
  // {"a": 1} and {a: 1} are the same property: prettier removes quotes only where that is safe
  if (n.type === 'Property' && !n.computed && n.key && n.key.type === 'Literal' && typeof n.key.value === 'string')
    n = {...n, key: {type: 'Identifier', name: n.key.value}};
  const o = {};
  for (const k of Object.keys(n)) {
    if (['start', 'end', 'loc', 'range', 'raw', 'comments', 'tokens'].includes(k)) continue;
    o[k] = k === 'value' && n.type === 'TemplateElement' ? {cooked: n.value.cooked} : strip(n[k]);
  }
  return o;
};
const parse = f => strip(espree.parse(fs.readFileSync(f, 'utf8'), {ecmaVersion: 2022, sourceType: 'script'}));
let bad = 0;
for (const f of fs.readdirSync(b).filter(f => f.endsWith('.js'))) {
  const same = JSON.stringify(parse(path.join(a, f))) === JSON.stringify(parse(path.join(b, f)));
  if (!same) bad++;
  console.log((same ? 'same  ' : 'DIFF  ') + f);
}
process.exit(bad ? 1 : 0);
