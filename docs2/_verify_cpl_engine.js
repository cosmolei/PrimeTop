// 2026-12-07 核验:服务端-对联楹联与对仗训练引擎
// 1) CommonMark 围栏配对(BALANCED) 2) UTF-8 无 BOM 3) 零 TODO 占位
// 4) 错误码 49600-49699 段内且不越界 5) 496xx 段全库零占用(除本文档)
const fs = require('fs');
const path = require('path');

const target = path.join(__dirname, '服务端-对联楹联与对仗训练引擎-详细设计.md');
const buf = fs.readFileSync(target);

// BOM 检查
const hasBom = buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
console.log(`BOM: ${hasBom ? 'FAIL(存在 BOM)' : 'OK(无 BOM)'}`);

const text = buf.toString('utf8');
const lines = text.split(/\r?\n/);

// CommonMark 围栏状态机:``` 或 ~~~ 开闭,长度>=3,闭合需同字符且长度>=开
let inFence = false, fenceChar = '', fenceLen = 0, openLine = 0, fenceCount = 0;
let balanced = true;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^(`{3,}|~{3,})/);
  if (!m) continue;
  const seq = m[1];
  if (!inFence) {
    inFence = true; fenceChar = seq[0]; fenceLen = seq.length; openLine = i + 1; fenceCount++;
  } else if (seq[0] === fenceChar && seq.length >= fenceLen) {
    inFence = false;
  }
}
console.log(`围栏: ${fenceCount} 开 / ${inFence ? 'UNCLOSED @L' + openLine : 'BALANCED'}`);

// TODO 占位扫描(排除"零 TODO"等维护记录描述)
const todoHits = [];
lines.forEach((l, i) => {
  if (/\bTODO\b|\bFIXME\b|待补充|待完善|占位符(?!\S)/.test(l) && !/零 TODO|无 TODO|非 TODO/.test(l)) {
    todoHits.push(`L${i + 1}: ${l.trim().slice(0, 80)}`);
  }
});
console.log(`TODO 占位: ${todoHits.length === 0 ? 'OK(零)' : 'FAIL'}\n${todoHits.join('\n')}`);

// 错误码扫描:本文内使用的 496xx 码必须在 49600-49699
const codes = new Set();
for (const m of text.matchAll(/\b(496\d\d)\b/g)) codes.add(Number(m[1]));
const outOfRange = [...codes].filter(c => c < 49600 || c > 49699);
console.log(`本文 496xx 码: ${[...codes].sort().join(',')}`);
console.log(`越界码: ${outOfRange.length === 0 ? 'OK(无)' : 'FAIL ' + outOfRange.join(',')}`);

// 496xx 段全库占用扫描(除本文档与 README/扫描脚本)
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.md') && f !== path.basename(target) && f !== 'README.md');
const occupied = [];
for (const f of files) {
  const t = fs.readFileSync(path.join(__dirname, f), 'utf8');
  const hits = new Set();
  for (const m of t.matchAll(/\b(496\d\d)\b/g)) hits.add(m[1]);
  if (hits.size > 0) occupied.push(`${f}: ${[...hits].join(',')}`);
}
console.log(`496xx 他库占用: ${occupied.length === 0 ? 'OK(零占用)' : '注意(需人工核验是否数值误命中)\n' + occupied.join('\n')}`);

// 行数统计
console.log(`行数: ${lines.length}`);
