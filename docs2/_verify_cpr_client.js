const fs = require('fs');
const path = 'D:\\Workspace\\individual\\PrimeTop\\docs2\\客户端-国学蒙学经典诵读页面架构与交互设计-详细设计.md';
const buf = fs.readFileSync(path);
const hasBOM = buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
const text = buf.toString('utf8');
const lines = text.split(/\r?\n/);
let fenceCount = 0;
let inFence = false;
let openLine = -1;
let balanced = true;
for (let i = 0; i < lines.length; i++) {
  if (/^```/.test(lines[i])) {
    fenceCount++;
    if (!inFence) { inFence = true; openLine = i + 1; }
    else { inFence = false; }
  }
}
const todoHits = lines.map((l, i) => /TODO|FIXME|占位待补|待补充/.test(l) ? i + 1 : 0).filter(x => x > 0);
// CommonMark strict: fence state machine
let state = 0, strictBalanced = true, open2 = -1;
for (let i = 0; i < lines.length; i++) {
  if (/^```/.test(lines[i])) {
    if (state === 0) { state = 1; open2 = i + 1; }
    else { state = 0; }
  }
}
if (state !== 0) strictBalanced = false;
console.log(JSON.stringify({
  bytes: buf.length,
  lines: lines.length,
  hasBOM,
  fenceCount,
  fenceBalanced: fenceCount % 2 === 0 && !inFence,
  strictBalanced,
  unclosedAt: strictBalanced ? null : open2,
  todoHits
}, null, 2));
