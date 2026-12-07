const fs = require('fs');
const f = 'D:\\Workspace\\individual\\PrimeTop\\docs2\\服务端-劳动教育实践任务与劳动素养评价引擎-详细设计.md';
const buf = fs.readFileSync(f);
const hasBOM = buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
const text = buf.toString('utf8');
const lines = text.split('\n');
let fenceCount = 0; const fenceLines = [];
lines.forEach((l, i) => { if (/^```/.test(l)) { fenceCount++; fenceLines.push(i + 1); } });
const todos = lines.filter(l => /TODO|FIXME|待补充|占位符/.test(l));
console.log(JSON.stringify({
  bytes: buf.length,
  lines: lines.length,
  hasBOM,
  fenceCount,
  balanced: fenceCount % 2 === 0,
  firstFences: fenceLines.slice(0, 6),
  todoHits: todos.length
}, null, 2));
