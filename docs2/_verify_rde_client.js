// 2026-12-14 核验:客户端-谜语灯谜与字谜思维训练页面架构与交互设计(RDE-UI)
// 1) CommonMark 围栏配对(BALANCED) 2) UTF-8 无 BOM 3) 零 TODO 占位
// 4) 服务端 491xx 码均在 49100-49199 内且不新增数字错误码段位
// 5) RDEC-001~026 + RDEC-500 全项覆盖 6) 章节/守卫/降级/合规/契约/冻结项/验收完整性
const fs = require('fs');
const path = require('path');

const target = path.join(__dirname, '客户端-谜语灯谜与字谜思维训练页面架构与交互设计-详细设计.md');
const buf = fs.readFileSync(target);
let failed = false;
const fail = (msg) => { failed = true; console.log(`FAIL: ${msg}`); };
const ok = (msg) => console.log(`OK: ${msg}`);

// 1) BOM
const hasBom = buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
hasBom ? fail('存在 UTF-8 BOM') : ok('UTF-8 无 BOM');

const text = buf.toString('utf8');
const lines = text.split(/\r?\n/);

// 2) CommonMark 围栏状态机
let inFence = false, fenceChar = '', fenceLen = 0, openLine = 0, fenceCount = 0;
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
inFence ? fail(`围栏未闭合 @L${openLine}`) : ok(`CommonMark 围栏 ${fenceCount}/${fenceCount} BALANCED`);

// 3) TODO 占位扫描
const todoHits = [];
lines.forEach((l, i) => {
  if (/\bTODO\b|\bFIXME\b|待补充|待完善|占位符(?!\S)/.test(l) && !/零 TODO|无 TODO|非 TODO/.test(l)) {
    todoHits.push(`L${i + 1}: ${l.trim().slice(0, 80)}`);
  }
});
todoHits.length ? fail(`存在 TODO 占位:\n${todoHits.join('\n')}`) : ok('零 TODO 占位');

// 4) 数字错误码扫描(排除 491xx 与通用 HTTP/年份/数值)
const serverCodes = new Set();
for (const m of text.matchAll(/\b(491\d\d)\b/g)) serverCodes.add(Number(m[1]));
const outOfRange = [...serverCodes].filter(c => c < 49100 || c > 49199);
outOfRange.length ? fail(`491xx 越界: ${outOfRange.join(',')}`) : ok(`服务端 491xx 码 ${serverCodes.size} 个均在 49100-49199 内: ${[...serverCodes].sort().join(',')}`);

const expectedServer = [
  49100,49101,49102,49103,49104,49105,49106,49107,49108,49109,
  49110,49111,49112,49113,49114,49115,49116,49117,49118,49119,
  49120,49130,49131,49140,49150,49199
];
const missingServer = expectedServer.filter(c => !serverCodes.has(c));
missingServer.length ? fail(`缺少服务端在用码: ${missingServer.join(',')}`) : ok('服务端在用 26 码全覆盖');

// 检查是否引入其他模块的 5 位业务错误码段(排除 491xx 及明显非错误码上下文)
const otherSegments = new Set();
for (const m of text.matchAll(/(?<![\d.])([1-9]\d{4})(?![\d.])/g)) {
  const n = Number(m[1]);
  if (n < 49100 || n > 49199) otherSegments.add(n);
}
otherSegments.size ? fail(`疑似引入外部数字错误码: ${[...otherSegments].join(',')}`) : ok('零新增数字错误码段位');

// 5) RDEC 符号码全项覆盖
const rdec = new Set();
for (const m of text.matchAll(/\bRDEC-(\d{3})\b/g)) rdec.add(m[1]);
const expectedRdec = Array.from({ length: 26 }, (_, i) => String(i + 1).padStart(3, '0')).concat(['500']);
const missingRdec = expectedRdec.filter(c => !rdec.has(c));
const extraRdec = [...rdec].filter(c => !expectedRdec.includes(c));
(missingRdec.length || extraRdec.length)
  ? fail(`RDEC 不匹配: missing=${missingRdec.join(',')} extra=${extraRdec.join(',')}`)
  : ok('RDEC-001~026 + RDEC-500 全项覆盖(27 项)');

// 6) 结构完整性
const required = [
  ...Array.from({ length: 14 }, (_, i) => `## ${i + 1}. `),
  ...Array.from({ length: 18 }, (_, i) => `\`AC${String(i + 1).padStart(2, '0')}\``),
  ...Array.from({ length: 12 }, (_, i) => `\`R${i + 1}\``),
  ...Array.from({ length: 6 }, (_, i) => `\`F${i + 1}\``),
  ...Array.from({ length: 12 }, (_, i) => `\`UI-G${i + 1}\``),
  ...Array.from({ length: 10 }, (_, i) => `\`C${i + 1}\``),
];
const missingReq = required.filter(k => !text.includes(k));
missingReq.length ? fail(`缺少结构要素: ${missingReq.join(', ')}`) : ok('14 章 + AC01-AC18 + R1-R12 + F1-F6 + UI-G1-G12 + C1-C10 完整');

console.log(`行数: ${lines.length}`);
console.log(failed ? 'RESULT: FAIL' : 'RESULT: PASS');
process.exit(failed ? 1 : 0);
