// 一次性核验: 法治教育普法学习引擎(LEE) 详细设计
const fs = require('fs');
const FILE = __dirname + '/服务端-法治教育普法学习引擎-详细设计.md';
const t = fs.readFileSync(FILE, 'utf8');
let ok = true;
const assert = (name, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' | ' + detail : '')); if (!cond) ok = false; };

const fences = (t.match(/```/g) || []).length;
assert('fences balanced', fences % 2 === 0, fences + ' fences');

assert('no TODO', !/TODO/.test(t));

const bom = fs.readFileSync(FILE).subarray(0, 3);
assert('no BOM', !(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF));

// 错误码表内全部 465xx
const tableLines = t.split('\n').filter(l => /^\| 465\d\d \|/.test(l));
const codes = [...new Set(tableLines.map(l => l.trim().split('|')[1].trim()))].sort();
assert('error code table rows', codes.length >= 20, codes.length + ' rows');
const outOfRange = codes.filter(c => +c < 46510 || +c > 46599);
assert('error codes within 46510-46599', outOfRange.length === 0, outOfRange.join(',') || 'all in range');

// 全文五位数扫描:除 465xx 外不得出现其他 46xxx 段业务码(允许年份等五位数但 46xxx 段必须唯一归属本引擎)
const all46 = [...new Set((t.match(/\b46\d{3}\b/g) || []))].sort();
const bad46 = all46.filter(c => !/^465\d\d$/.test(c));
assert('no alien 46xxx codes', bad46.length === 0, bad46.join(',') || 'only 465xx');

// 学生端语义帧齐全(表行内含 200)
const studentCodes = ['46510','46511','46512','46513','46514','46515','46516','46517','46518','46519','46520','46521','46522','46523','46524','46525','46526','46527','46528'];
for (const c of studentCodes) {
  const line = tableLines.find(l => l.includes('| ' + c + ' |'));
  assert('semantic-frame ' + c + ' marked 200', line ? line.includes('200') : false);
}

// 管理端码标记不透传
for (const c of ['46540','46541','46542','46543','46544','46545','46546']) {
  const line = tableLines.find(l => l.includes('| ' + c + ' |'));
  assert('admin ' + c + ' not透传', line ? line.includes('不透传') : false);
}

// LEEC 符号映射(表头声明:46510-46518→LEEC-001~009,46599→LEEC-500)
assert('symbol mapping declared', t.includes('LEEC-001~009') && t.includes('LEEC-500'));

// 必备章节齐全
for (const sec of ['## 1. 概述','## 2. 整体架构','## 3. 核心数据结构','## 4. API 接口设计','## 5. 核心流程','## 6. 关键代码示例','## 7. 守卫规则','## 8. 幂等与并发','## 9. 事件 Outbox','## 10. 错误码','## 11. 降级矩阵与性能','## 12. 监控指标','## 13. 合规红线','## 14. 契约对齐','## 15. 埋点事件','## 16. 验收场景','## 17. 关联文档','## 18. 维护记录']) {
  assert('section: ' + sec, t.includes(sec));
}

// 守卫 G1-G12 / 降级 D1-D10 / 监控 M1-M10 / 合规 C1-C10 / 契约 R1-R14 全覆盖
for (let i = 1; i <= 12; i++) assert('G' + i, t.includes('| G' + i + ' |'));
for (let i = 1; i <= 10; i++) assert('D' + i, t.includes('| D' + i + ' |'));
for (let i = 1; i <= 10; i++) assert('M' + i, t.includes('| M' + i + ' |'));
for (let i = 1; i <= 10; i++) assert('C' + i, t.includes('| C' + i + ' |'));
for (let i = 1; i <= 14; i++) assert('R' + i, t.includes('R' + i));

// AC01-AC18 全覆盖
for (let i = 1; i <= 18; i++) { const n = 'AC' + String(i).padStart(2, '0'); assert(n, t.includes('| ' + n + ' |')); }

// 七题型与七子域枚举
for (const ty of ['SELECT','MULTI','MATCH','SORT','FILL','JUDGE','SCENARIO']) assert('type ' + ty, t.includes(ty));
for (const dm of ['RULE_DAILY','SELF_PROT','PREV_CRIME','CIVIL_LIFE','CONSTITUTION','NET_LAW','CASE_STUDY']) assert('subdomain ' + dm, t.includes(dm));

// 案例三级分级
for (const lv of ['A_PUBLIC','B_GRADE','C_SENSITIVE']) assert('caseLevel ' + lv, t.includes(lv));

// Redis 九键
const redisKeys = (t.match(/lawedu:[a-z:]+/g) || []);
assert('redis keys present', new Set(redisKeys).size >= 9, new Set(redisKeys).size + ' keys');

// 核心 DDL 表齐全
for (const tb of ['lee_topic','lee_course','lee_chapter','lee_item','lee_item_option','lee_content_block','lee_session','lee_answer_log','lee_daily_case','lee_verdict','lee_verdict_statement','lee_pledge','lee_practice','lee_profile','lee_item_mastery','lee_outbox']) {
  assert('table ' + tb, t.includes('CREATE TABLE ' + tb));
}

// 事件类型白名单
for (const ev of ['lawedu.session.finished','lawedu.item.mastered','lawedu.daily_case.answered','lawedu.verdict.closed','lawedu.pledge.signed','lawedu.pledge.revoked','lawedu.assert.hit','lawedu.c_case.consumed']) {
  assert('event ' + ev, t.includes(ev));
}

// 埋点 module=lawedu
assert('module=lawedu', t.includes('module=lawedu'));

console.log(ok ? 'ALL PASSED' : 'HAS FAILURES');
process.exit(ok ? 0 : 1);
