// 核验:服务端-研学旅行与综合实践活动引擎-详细设计.md (批次七十)
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '服务端-研学旅行与综合实践活动引擎-详细设计.md');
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

// 4. 业务错误码均在 464xx 段
const codes = [...text.matchAll(/\b(46\d{3}|47\d{3}|49\d{3})\b/g)].map(m => m[1]);
const outOfRange = codes.filter(c => !c.startsWith('464'));
check('业务错误码均在 464xx 段', outOfRange.length === 0, outOfRange.slice(0, 5).join(','));

// 4b. 464xx 错误码全库零占用(排除 README、自身)
const siblings = fs.readdirSync(__dirname).filter(f => f.endsWith('.md') && !['README.md', path.basename(file)].includes(f));
const collisions = [];
for (const f of siblings) {
  const t = fs.readFileSync(path.join(__dirname, f), 'utf8');
  const hits = t.match(/\b464\d{2}\b/g);
  if (hits) collisions.push(`${f}:${[...new Set(hits)].join(',')}`);
}
check('464xx 错误码全库零占用', collisions.length === 0, collisions.slice(0, 3).join(' | '));

// README 索引与本批次日志允许登记本段（同 _verify_sde_engine.js 口径，仅扫兄弟文档）

// 5. 必备章节
const mustSections = ['## 1. 概述', '## 3. 核心数据结构', '## 6. API 接口设计',
  '## 7. 关键代码示例', '## 8. 状态流转', '## 9. 幂等与并发', '## 11. 错误处理',
  '## 13. 安全与合规', '## 17. 验收场景'];
for (const s of mustSections) check(`章节 ${s}`, text.includes(s));

// 6. 九态活动状态机 / 六类任务卡齐全
for (const st of ['DRAFT', 'PUBLISHED', 'ENROLLING', 'PREPARING', 'ONGOING', 'REVIEWING', 'ARCHIVED', 'CANCELLED', 'HALTED'])
  check(`活动状态 ${st}`, text.includes(st));
for (const t of ['SAFETY_QUIZ', 'OBSERVE_LOG', 'INTERVIEW_NOTE', 'MEASURE_LOG', 'PHOTO_EVIDENCE', 'REFLECTION'])
  check(`任务类型 ${t}`, text.includes(t));

// 7. DDL 表数量 = 13
const tables = [...text.matchAll(/CREATE TABLE `?(\w+)`?/g)].map(m => m[1]);
check('DDL 表数量 = 13', tables.length === 13, tables.join(','));

// 8. 守卫 G1-G12 / 合规 C1-C10 / 契约 R1-R12 / 降级 D1-D10 / 监控 M1-M10
for (let i = 1; i <= 12; i++) check(`守卫 G${i}`, new RegExp(`\\bG${i}\\b`).test(text));
for (let i = 1; i <= 10; i++) check(`合规 C${i}`, new RegExp(`\\bC${i}\\b`).test(text));
for (let i = 1; i <= 12; i++) check(`契约 R${i}`, new RegExp(`\\bR${i}\\b`).test(text));
for (let i = 1; i <= 10; i++) check(`降级 D${i}`, new RegExp(`\\bD${i}\\b`).test(text));
for (let i = 1; i <= 10; i++) check(`监控 M${i}`, new RegExp(`\\bM${i}\\b`).test(text));

// 9. 验收场景 AC01-AC16
for (let i = 1; i <= 16; i++) {
  const ac = `AC${String(i).padStart(2, '0')}`;
  check(`验收 ${ac}`, text.includes(ac));
}

console.log(`INFO  总行数: ${lines.length}`);
check('行数 >= 1100', lines.length >= 1100);

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
