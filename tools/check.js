// Builds every question many times to catch broken templates. Run: node tools/check.js
global.window = { addEventListener() {} };
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../public/js');
const files = ['expr.js', 'questions.js', 'topics.js', 'engine.js'].filter(f => fs.existsSync(path.join(dir, f)));
files.forEach(f => require(path.join(dir, f)));
const MB = window.MB;
for (const t of MB.templates) for (let i = 0; i < 500; i++) MB.build(t);
const assert = require('assert');
assert(MB.same('x^2+6x+9', '(x+3)²'));
assert(MB.same('5x/6', 'x/2 + x/3'));
assert(!MB.same('x^2+9', '(x+3)^2'));
assert(MB.same('-25', '-5^2'));
assert.throws(() => MB.parse('alert(1)'));
console.log('OK:', MB.templates.length, 'templates, 500 builds each');
