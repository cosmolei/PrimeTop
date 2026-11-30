const fs = require('fs');
const f = process.argv[2];
const b = fs.readFileSync(f);
console.log('BOM:', (b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) ? 'YES(BAD)' : 'no');
const lines = b.toString('utf8').split(/\r?\n/);
let open = null, blocks = 0;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^(`{3,})/);
  if (m) {
    if (!open) { open = { ch: m[1][0], len: m[1].length, line: i + 1 }; }
    else if (m[1][0] === open.ch && m[1].length >= open.len && /^[`\s]*$/.test(lines[i])) { open = null; blocks++; }
  }
}
console.log('fences:', open ? ('UNCLOSED @' + open.line) : 'BALANCED', 'blocks:', blocks);
console.log('lines:', lines.length);
const todo = lines.filter(l => /TODO|FIXME|待补充|占位/i.test(l));
console.log('TODO hits:', todo.length);
