const fs = require('fs');
const files = [
  'docs2/端到端流程设计-快速阅读训练完整链路-详细设计.md',
  'docs2/客户端-中医药文化启蒙学习页面架构与交互设计-详细设计.md'
];
for (const f of files) {
  const buf = fs.readFileSync(f);
  const s = buf.toString('utf8');
  const bom = buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
  let inF = false, opens = 0, closes = 0;
  const FENCE = String.fromCharCode(96) + String.fromCharCode(96) + String.fromCharCode(96);
  for (const line of s.split(/\r?\n/)) {
    const t = line.trim();
    if (t.startsWith(FENCE)) { if (!inF) { inF = true; opens++; } else { inF = false; closes++; } }
  }
  const todos = (s.match(/TODO|FIXME|UnimplementedError/g) || []).length;
  const lines = s.split(/\r?\n/).length;
  // error code checks
  const digitCodes = [...new Set((s.match(/\b\d{5}\b/g) || []))].sort();
  console.log('=== ' + f);
  console.log('lines=' + lines, 'BOM=' + bom, 'fences=' + opens + '/' + closes, 'balanced=' + (opens === closes && !inF), 'todoHits=' + todos);
  console.log('digitCodes(' + digitCodes.length + '):', digitCodes.join(','));
}
