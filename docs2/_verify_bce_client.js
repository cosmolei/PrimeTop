const fs = require('fs');
const path = require('path');

const root = __dirname;
const clientFile = path.join(root, '客户端-软笔书法临摹页面架构与交互设计-详细设计.md');
const engineFile = path.join(root, '服务端-软笔书法与毛笔字临摹训练引擎-详细设计.md');

function checkDoc(file) {
  const buf = fs.readFileSync(file);
  const hasBom = buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
  const text = buf.toString('utf8');
  const lines = text.split(/\r?\n/);
  const BT = String.fromCharCode(96).repeat(3);
  const fenceRe = new RegExp('^(' + BT + '+|~~~+)(.*)$');
  let inFence = false, fenceChar = '', fenceLen = 0, startLine = 0, blocks = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(fenceRe);
    if (m) {
      const ch = m[1][0], len = m[1].length;
      if (!inFence) {
        inFence = true; fenceChar = ch; fenceLen = len; startLine = i + 1; blocks++;
      } else if (ch === fenceChar && len >= fenceLen && m[2].trim() === '') {
        inFence = false;
      }
    }
  }
  const todos = lines.filter(l => /\b(TODO|FIXME|TBD)\b|待补充|待完善|UnimplementedError/.test(l));
  return { hasBom, lineCount: lines.length, blocks, balanced: !inFence, unclosedAt: inFence ? startLine : null, todos, text, lines };
}

const c = checkDoc(clientFile);
const e = checkDoc(engineFile);
console.log('Client:', { hasBom: c.hasBom, lines: c.lineCount, blocks: c.blocks, balanced: c.balanced, unclosedAt: c.unclosedAt, todos: c.todos.length });
console.log('Engine:', { hasBom: e.hasBom, lines: e.lineCount, blocks: e.blocks, balanced: e.balanced, unclosedAt: e.unclosedAt, todos: e.todos.length });

// Extract 5-digit error codes in 463xx from engine
const engCodes = new Set();
for (const m of e.text.matchAll(/\b(463\d{2})\b/g)) engCodes.add(m[1]);
const sortedEng = [...engCodes].sort();
console.log('Engine 463xx codes (' + sortedEng.length + '):', sortedEng.join(','));

// Check client mapping of BCEC-xxx
const clientBcec = new Set();
for (const m of c.text.matchAll(/\bBCEC-(\d{3})\b/g)) clientBcec.add(m[1]);
const sortedBcec = [...clientBcec].sort();
console.log('Client BCEC codes (' + sortedBcec.length + '):', sortedBcec.join(','));

// Check if every engine code appears in client doc
const missingInClient = sortedEng.filter(code => !c.text.includes(code));
console.log('Engine codes missing in client doc:', missingInClient);

// Check 5-digit codes in client doc outside 463xx
const otherCodes = new Set();
for (const m of c.text.matchAll(/\b(\d{5})\b/g)) {
  if (!m[1].startsWith('463')) otherCodes.add(m[1]);
}
console.log('Other 5-digit numbers in client doc:', [...otherCodes].sort().join(','));

// Tail check
console.log('--- Client tail (last 25 lines) ---');
console.log(c.lines.slice(-25).join('\n'));

const pass = !c.hasBom && c.balanced && c.todos.length === 0 && missingInClient.length === 0;
console.log('VERIFY RESULT:', pass ? 'PASS' : 'FAIL');
process.exit(pass ? 0 : 1);
