const fs = require('fs');
const f = 'D:\\Workspace\\individual\\PrimeTop\\docs2\\服务端-天文启蒙与星空观测学习引擎-详细设计.md';
const buf = fs.readFileSync(f);
const hasBOM = buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
const text = buf.toString('utf8');
const lines = text.split('\n');
const FENCE = /^```/;
let fenceCount = 0; const fenceLines = [];
let open = -1;
lines.forEach((l, i) => {
  if (FENCE.test(l)) {
    fenceCount++; fenceLines.push(i + 1);
    open = open < 0 ? i : -1;
  }
});
const todos = lines.filter(l => /TODO|FIXME|待补充|占位符/.test(l));
console.log(JSON.stringify({
  bytes: buf.length, lines: lines.length, hasBOM,
  fenceCount, balanced: fenceCount % 2 === 0,
  unclosedAt: open >= 0 ? open + 1 : null,
  todoHits: todos.length
}, null, 2));
