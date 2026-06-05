const { multiply, clamp, formatPrice, slugify, groupBy } = require('../src/utils');
let p = 0;
function ok(cond, msg) {
  if (cond) { console.log('  ✓', msg); p++; }
  else { console.error('  ✗ FAIL:', msg); process.exit(1); }
}
ok(multiply(3, 4) === 12, 'multiply');
ok(clamp(15, 0, 10) === 10, 'clamp max');
ok(clamp(-5, 0, 10) === 0, 'clamp min');
ok(clamp(5, 0, 10) === 5, 'clamp within range');
ok(formatPrice(1999) === '$19.99', 'formatPrice');
ok(slugify('Hello World!') === 'hello-world', 'slugify');
const g = groupBy([{c:'a',v:1},{c:'b',v:2},{c:'a',v:3}], 'c');
ok(g.a.length === 2 && g.b.length === 1, 'groupBy');
console.log(`\n  ${p}/7 passed ✓`);
