// 严格围栏核验: 同字符+长度>=开头+仅尾随空白 (CommonMark 闭合规则)
const fs = require('fs');
const path = '服务端-魔方还原训练引擎-详细设计.md';
const buf = fs.readFileSync(path);
if (buf[0] === 0xEF && buf[1] === 0xBB) { console.log('FAIL: BOM present'); process.exit(1); }
const text = buf.toString('utf8');
const lines = text.split(/\r?\n/);
let inFence = false, fenceChar = '', fenceLen = 0, openLine = 0, count = 0, bad = 0;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^(\s{0,3})(`{3,}|~{3,})(.*)$/);
  if (!m) continue;
  const body = m[3];
  if (!inFence) {
    if (m[2][0] === '`' && body.includes('`')) continue; // opening info string 禁含反引号
    inFence = true; fenceChar = m[2][0]; fenceLen = m[2].length; openLine = i + 1; count++;
  } else {
    if (m[2][0] === fenceChar && m[2].length >= fenceLen && body.trim() === '') {
      inFence = false; count++;
    }
  }
}
if (inFence) { console.log(`FAIL: unclosed fence opened @L${openLine}`); bad = 1; }
else console.log(`FENCES ${count}/${count} BALANCED, lines=${lines.length}`);
if (/\bTODO\b/.test(text)) { console.log('FAIL: TODO found'); bad = 1; }
// 关键章节完整性
const must = ['## 1. 模块概述','## 3. 核心数据结构','## 4. API 接口设计','## 6. 状态机与守卫','## 9. 错误码','## 14. 验收场景','## 16. 维护记录'];
for (const s of must) { if (!text.includes(s)) { console.log('MISSING: ' + s); bad = 1; } }
// 错误码段自检: 只用 48700-48799
const seg = [...new Set([...text.matchAll(/\b487\d\d\b/g)].map(m => m[0]))].sort();
console.log('ERRCODES(' + seg.length + '): ' + seg.join(' '));
process.exit(bad);
