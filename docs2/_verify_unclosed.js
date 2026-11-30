// 精查:unclosed 文件的围栏位置与文件尾部
const fs = require('fs');
const path = require('path');
const dir = 'D:/Workspace/individual/PrimeTop/docs2';
const targets = process.argv.slice(2);
for (const f of targets) {
  const t = fs.readFileSync(path.join(dir, f), 'utf8');
  const lines = t.split('\n');
  const fenceLines = [];
  lines.forEach((l, i) => { if (/^\s*```/.test(l)) fenceLines.push(i + 1); });
  console.log(`=== ${f} | 总行数=${lines.length} 围栏数=${fenceLines.length}`);
  console.log('  最后3个围栏行:', fenceLines.slice(-3).join(', '));
  console.log('  尾部5行:');
  lines.slice(-5).forEach((l, i) => console.log(`    ${lines.length - 4 + i}: ${l.substring(0, 110)}`));
}
