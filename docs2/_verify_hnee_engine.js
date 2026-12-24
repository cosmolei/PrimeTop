// HNEE(健康教育与营养启蒙引擎)文档全量核验脚本
// 用法: node _verify_hnee_engine.js
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '服务端-健康教育与营养启蒙引擎-详细设计.md');
const raw = fs.readFileSync(FILE);
const text = raw.toString('utf8');
const lines = text.split(/\r?\n/);
let failed = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' | ' + msg); if (!cond) failed++; };

// 1) UTF-8 无 BOM
ok(!(raw[0] === 0xEF && raw[1] === 0xBB && raw[2] === 0xBF), 'UTF-8 无 BOM');

// 2) CommonMark 围栏配平(col-0 严格计数)
let col0 = 0;
for (const l of lines) if (/^```/.test(l)) col0++;
ok(col0 % 2 === 0, `围栏 col-0 严格计数 ${col0} 为偶数(BALANCED)`);
const mermaidCount = (text.match(/```mermaid/g) || []).length;
console.log('INFO | mermaid 块数:', mermaidCount, '| 总行数:', lines.length);

// 3) 零 TODO/占位
ok(!/TODO|TBD|待补|占位符/.test(text), '零 TODO/TBD/待补/占位符');

// 4) 错误码全覆盖(39100-39120 + 39140-39145 + 39199)
const codes = [];
for (let c = 39100; c <= 39120; c++) codes.push(String(c));
for (let c = 39140; c <= 39145; c++) codes.push(String(c));
codes.push('39199');
const missingCodes = codes.filter(c => !text.includes(c));
ok(missingCodes.length === 0, `错误码 ${codes.length} 项全覆盖` + (missingCodes.length ? ` 缺:${missingCodes.join(',')}` : ''));

// 5) 编号体系齐全
const guardMiss = [];
for (let i = 1; i <= 12; i++) if (!text.includes('G' + i)) guardMiss.push('G' + i);
ok(guardMiss.length === 0, '守卫 G1-G12 齐全' + (guardMiss.length ? ' 缺:' + guardMiss.join(',') : ''));
const dMiss = [];
for (let i = 1; i <= 10; i++) if (!new RegExp('D' + i + '(?!\\d)').test(text)) dMiss.push('D' + i);
ok(dMiss.length === 0, '降级 D1-D10 齐全' + (dMiss.length ? ' 缺:' + dMiss.join(',') : ''));
const cMiss = [];
for (let i = 1; i <= 10; i++) if (!new RegExp('C' + i + '(?!\\d)').test(text)) cMiss.push('C' + i);
ok(cMiss.length === 0, '合规 C1-C10 齐全' + (cMiss.length ? ' 缺:' + cMiss.join(',') : ''));
const mMiss = [];
for (let i = 1; i <= 10; i++) if (!new RegExp('M' + i + '(?!\\d)').test(text)) mMiss.push('M' + i);
ok(mMiss.length === 0, '监控 M1-M10 齐全' + (mMiss.length ? ' 缺:' + mMiss.join(',') : ''));
const acMiss = [];
for (let i = 1; i <= 18; i++) { const n = 'AC' + String(i).padStart(2, '0'); if (!text.includes(n)) acMiss.push(n); }
ok(acMiss.length === 0, '验收 AC01-AC18 齐全' + (acMiss.length ? ' 缺:' + acMiss.join(',') : ''));
const rMiss = [];
for (let i = 1; i <= 13; i++) if (!new RegExp('R' + i + '(?!\\d)').test(text)) rMiss.push('R' + i);
ok(rMiss.length === 0, '契约 R1-R13 齐全' + (rMiss.length ? ' 缺:' + rMiss.join(',') : ''));

// 6) 章节齐全(§1-§18)
const secMiss = [];
for (let i = 1; i <= 18; i++) if (!text.includes(`## ${i}. `)) secMiss.push('§' + i);
ok(secMiss.length === 0, '章节 §1-§18 齐全' + (secMiss.length ? ' 缺:' + secMiss.join(',') : ''));

// 7) 关键防线断言
ok(text.includes('39120') && text.includes('零留存'), '健康数据前置拦截 39120 零留存');
ok(text.includes('AES-256-GCM'), 'answer_key AES-256-GCM 零下发 G2');
ok(/LLM 零参与/.test(text), '判题 LLM 零参与 G1');
ok(text.includes('hnee_domain') && text.includes('SSOT'), '学段矩阵 hnee_domain 表 SSOT G3');
ok(text.includes('HNEE_EXPLAIN_V1'), '讲解 Prompt 模板 HNEE_EXPLAIN_V1 注册');
ok(text.includes('module=hnee'), '埋点 module=hnee 白名单');

// 8) 幂等键/唯一键抽查
['uk_idem', 'uk_sess_seq', 'uk_cli', 'uk_user_habit_date', 'uk_topic_no', 'uk_item_no', 'uk_card_no'].forEach(k => {
  ok(text.includes(k), `唯一键 ${k} 存在`);
});

console.log(failed === 0 ? '\nALL CHECKS PASSED' : `\n${failed} CHECK(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
