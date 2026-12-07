// 核验:服务端-少儿财商启蒙与理财素养训练引擎-详细设计.md
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '服务端-少儿财商启蒙与理财素养训练引擎-详细设计.md');
const buf = fs.readFileSync(file);
const text = buf.toString('utf8');

let fail = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -- ' + detail : ''}`);
  if (!ok) fail++;
};

// 1. UTF-8 无 BOM
check('UTF-8 无 BOM', !(buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF));

// 2. CommonMark 围栏配对(col-0 严格计数)
const lines = text.split('\n');
let fenceCount = 0, inFence = false;
for (const l of lines) {
  if (/^```/.test(l)) { fenceCount++; inFence = !inFence; }
}
check('围栏配对 BALANCED', fenceCount % 2 === 0 && !inFence, `fence=${fenceCount}`);

// 3. 零 TODO 占位
const todos = lines.filter(l => /TODO|FIXME|待补充|占位符/.test(l));
check('零 TODO 占位', todos.length === 0, todos.slice(0, 3).join(' | '));

// 4. 错误码段 499xx 仅在本文与互动课件示例(sessionId)出现,无越段
const codes = [...text.matchAll(/\b(49\d{3})\b/g)].map(m => m[1]);
const outOfRange = codes.filter(c => !c.startsWith('499'));
check('错误码均在 499xx 段', outOfRange.length === 0, outOfRange.slice(0, 5).join(','));

// 5. 必备章节
const mustSections = ['## 1. 概述', '## 3. 核心数据结构', '## 6. API 接口设计',
  '## 7. 关键代码示例', '## 8. 状态流转', '## 9. 幂等与并发', '## 11. 错误处理',
  '## 13. 安全与合规', '## 17. 验收场景'];
for (const s of mustSections) check(`章节 ${s}`, text.includes(s));

// 6. 七题型与六子域枚举齐全
for (const t of ['FLE_SELECT', 'FLE_MULTI', 'FLE_MATCH', 'FLE_SORT', 'FLE_CALC', 'FLE_BUDGET', 'FLE_SCENARIO'])
  check(`题型 ${t}`, text.includes(t));
for (const d of ['MONEY_COG', 'SAVE_GOAL', 'SPEND_WISE', 'EARN_VALUE', 'LEDGER_BUDGET', 'RISK_GUARD'])
  check(`子域 ${d}`, text.includes(d));

// 7. 十二表 DDL
const tables = [...text.matchAll(/CREATE TABLE (\w+)/g)].map(m => m[1]);
check('DDL 表数量 >= 12', tables.length >= 12, tables.join(','));

// 8. 守卫 G1-G12 / 合规 C1-C10 / 契约 R1-R12
for (let i = 1; i <= 12; i++) check(`守卫 G${i}`, new RegExp(`\\bG${i}\\b`).test(text));
for (let i = 1; i <= 10; i++) check(`合规 C${i}`, new RegExp(`\\bC${i}\\b`).test(text));
for (let i = 1; i <= 12; i++) check(`契约 R${i}`, new RegExp(`\\bR${i}\\b`).test(text));

// 9. 验收场景 AC01-AC16
for (let i = 1; i <= 16; i++) {
  const ac = `AC${String(i).padStart(2, '0')}`;
  check(`验收 ${ac}`, text.includes(ac));
}

// 10. 行数
console.log(`INFO  总行数: ${lines.length}`);
check('行数 >= 700', lines.length >= 700);

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
