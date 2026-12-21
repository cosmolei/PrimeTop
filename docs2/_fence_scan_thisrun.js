// 严格 CommonMark 围栏状态机核验(任意文件)
const fs = require('fs');
const file = process.argv[2] || 'README.md';
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
let inF = false, fc = '', fl = 0, op = 0, cl = 0;
for (const ln of lines) {
  if (!inF) {
    const m = ln.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (m) { inF = true; fc = m[1][0]; fl = m[1].length; op++; }
  } else {
    const ch = fc === '`' ? '`' : '~';
    const re = new RegExp('^ {0,3}' + ch + '{' + fl + ',}\\s*$');
    if (re.test(ln)) { inF = false; cl++; }
  }
}
console.log(file, 'fences open=' + op, 'close=' + cl, 'unclosed@EOF=' + inF);
process.exit(op === cl && !inF ? 0 : 1);
