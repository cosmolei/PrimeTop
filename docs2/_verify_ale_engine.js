// 核验:服务端-人工智能通识启蒙与AI素养训练引擎-详细设计.md (批次六十七入库 + v1.1 错误码迁移)
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '服务端-人工智能通识启蒙与AI素养训练引擎-详细设计.md');
const buf = fs.readFileSync(file);
const text = buf.toString('utf8');

let fail = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -- ' + detail : ''}`);
  if (!ok) fail++;
};

// 1. UTF-8 无 BOM
check('UTF-8 无 BOM', !(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF));

// 2. CommonMark 围栏配对(col-0 严格状态机)
const lines = text.split(/\r?\n/);
let inFence = false, fenceCount = 0, openLine = 0;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^(`{3,}|~{3,})(.*)$/);
  if (!m) continue;
  if (!inFence) { inFence = true; openLine = i + 1; fenceCount++; }
  else if (m[1][0] === '`' && m[1].length >= 3 && m[2].trim() === '') { inFence = false; fenceCount++; }
}
check('围栏配对 BALANCED', !inFence && fenceCount % 2 === 0, `fence=${fenceCount}${inFence ? ' unclosed@L' + openLine : ''}`);

// 3. 零 TODO 占位
const todos = lines.filter(l => /\bTODO\b|\bFIXME\b|待补充|待完善/.test(l));
check('零 TODO 占位', todos.length === 0, todos.slice(0, 3).join(' | '));

// 4. 错误码段 466xx 无越段(除维护记录/头部说明中解释迁移原因的 470xx/471xx 外)
const allCodes = [...text.matchAll(/\b(46\d{3}|47\d{3})\b/g)].map(m => ({ code: m[1], idx: m.index }));
const bodyCodes = allCodes.filter(c => c.code.startsWith('466') || !/迁移|原拟/.test(text.slice(Math.max(0, c.idx - 80), c.idx + 80)));
const outOfRange = bodyCodes.filter(c => !c.code.startsWith('466'));
check('业务错误码均在 466xx 段', outOfRange.length === 0, outOfRange.map(c => c.code).slice(0, 5).join(','));

// 4b. 466xx 段全库零占用(除本文与 README 外)
const siblings = fs.readdirSync(__dirname).filter(f => f.endsWith('.md') && !['README.md', path.basename(file)].includes(f));
const collisions = [];
for (const f of siblings) {
  const t = fs.readFileSync(path.join(__dirname, f), 'utf8');
  const hits = t.match(/\b466\d{2}\b/g);
  if (hits) collisions.push(`${f}:${[...new Set(hits)].join(',')}`);
}
check('466xx 段全库零占用', collisions.length === 0, collisions.slice(0, 3).join(' | '));

// 5. 必备章节
const mustSections = ['## 1. 概述', '## 3. 核心数据结构', '## 6. API 接口设计',
  '## 7. 关键代码示例', '## 8. 状态流转', '## 9. 幂等与并发', '## 11. 错误处理',
  '## 13. 安全与合规', '## 17. 验收场景'];
for (const s of mustSections) check(`章节 ${s}`, text.includes(s));

// 6. 六子域与七题型枚举齐全
for (const d of ['AI_COG', 'DATA_SENSE', 'ML_BASIC', 'AI_ETHICS', 'AI_CREATE', 'AI_SOCIETY'])
  check(`子域 ${d}`, text.includes(d));
for (const t of ['ALE_SELECT', 'ALE_MULTI', 'ALE_MATCH', 'ALE_CLASSIFY', 'ALE_SORT', 'ALE_FLOW', 'ALE_SCENARIO'])
  check(`题型 ${t}`, text.includes(t));

// 7. 十三表 DDL
const tables = [...text.matchAll(/CREATE TABLE (\w+)/g)].map(m => m[1]);
check('DDL 表数量 >= 13', tables.length >= 13, tables.join(','));

// 8. 守卫 G1-G12 / 合规 C1-C10 / 契约 R1-R12
for (let i = 1; i <= 12; i++) check(`守卫 G${i}`, new RegExp(`\\bG${i}\\b`).test(text));
for (let i = 1; i <= 10; i++) check(`合规 C${i}`, new RegExp(`\\bC${i}\\b`).test(text));
for (let i = 1; i <= 12; i++) check(`契约 R${i}`, new RegExp(`\\bR${i}\\b`).test(text));

// 9. 验收场景 AC01-AC16
for (let i = 1; i <= 16; i++) {
  const ac = `AC${String(i).padStart(2, '0')}`;
  check(`验收 ${ac}`, text.includes(ac));
}

console.log(`INFO  总行数: ${lines.length}`);
check('行数 >= 1000', lines.length >= 1000);

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
