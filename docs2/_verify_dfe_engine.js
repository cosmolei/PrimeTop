// 一次性核验: 服务端-国防教育与军事素养启蒙引擎(DFE) 详细设计
const fs = require('fs');
const FILE = __dirname + '/服务端-国防教育与军事素养启蒙引擎-详细设计.md';
const t = fs.readFileSync(FILE, 'utf8');
let ok = true;
const assert = (name, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' | ' + detail : '')); if (!cond) ok = false; };

const fences = (t.match(/```/g) || []).length;
assert('fences balanced', fences % 2 === 0, fences + ' fences');

assert('no TODO', !/TODO/.test(t));

const bom = fs.readFileSync(FILE).subarray(0, 3);
assert('no BOM', !(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF));

// 学生端错误码表行(43xxx 带星号语义帧标记)
const codeRows = t.split('\n').filter(l => /^\|\s*43\d{3}\*?\s*\|/.test(l));
const codes = [...new Set(codeRows.map(l => l.trim().split('|')[1].trim().replace('*', '')))].sort();
assert('student error code rows >= 24', codes.length >= 24, codes.length + ' rows');
const outOfRange = codes.filter(c => +c < 43600 || +c > 43699);
assert('error codes within 43600-43699', outOfRange.length === 0, outOfRange.join(',') || 'all in range');

// 全文五位数扫描:43xxx 段必须唯一归属本引擎
const all43 = [...new Set((t.match(/\b43\d{3}\b/g) || []))].sort();
const bad43 = all43.filter(c => +c < 43600 || +c > 43699);
assert('no alien 43xxx codes', bad43.length === 0, bad43.join(',') || 'only 436xx');

// 学生端 200 语义帧标记(*):表内码后带星
const starCodes = ['43605','43606','43607','43609','43610','43611','43612','43615','43616','43618','43619','43620','43621'];
for (const c of starCodes) {
  const line = codeRows.find(l => l.includes('| ' + c + '*') || l.includes('| ' + c + ' |'));
  assert('semantic-frame ' + c + ' marked *', line ? line.trim().split('|')[1].includes('*') : false);
}

// 管理端码(散文式列出):存在且该段声明不透传
const adminCodes = ['43640','43641','43642','43643','43644','43645','43646','43647','43648','43659'];
const adminPara = t.split('\n').find(l => l.includes('管理端(不透传学生端)') && l.includes('43640'));
assert('admin paragraph exists & 不透传', !!adminPara && adminPara.includes('不透传'));
for (const c of adminCodes) assert('admin code ' + c, t.includes(c));

// 必备章节齐全
for (const sec of ['## 1.','## 2. 数据结构设计','## 3. 核心算法与流程','## 4. API 设计','## 5. 关键代码','## 6. 状态机','## 7. 守卫','## 8. 幂等与并发竞态','## 9. 降级','## 10. Outbox','## 11. 错误码','## 12. 监控','## 13. 合规','## 14. 契约','## 15. 埋点','## 16. 验收','## 17. 关联文档','## 18. 维护记录']) {
  assert('section: ' + sec, t.includes(sec));
}

// 守卫 G1-G12 / 降级 D1-D10 / 监控 M1-M10 / 合规 C1-C10 / 契约 R1-R14 / 验收 AC01-AC18
for (let i = 1; i <= 12; i++) assert('G' + i, t.includes('| G' + i + ' '));
for (let i = 1; i <= 10; i++) assert('D' + i, t.includes('| D' + i + ' '));
for (let i = 1; i <= 10; i++) assert('M' + i, t.includes('| M' + i + ' '));
for (let i = 1; i <= 10; i++) assert('C' + i, t.includes('C' + i + ' '));
for (let i = 1; i <= 14; i++) assert('R' + i, t.includes('R' + i + ' '));
for (let i = 1; i <= 18; i++) { const n = 'AC' + String(i).padStart(2, '0'); assert(n, t.includes(n)); }

// 七题型与五子域
for (const ty of ['SELECT','MULTI','MATCH','ORDER','JUDGE','FILL','MAP']) assert('type ' + ty, t.includes(ty));
for (const dm of ['BASICS','HISTORY','TECH','SKILL','CONCEPT']) assert('subdomain ' + dm, t.includes(dm));

// 涉密词表四级与审图号/旗帜合规
for (const lv of ['L1','L2','L3','L4']) assert('lexicon level ' + lv, t.includes(lv));
for (const kw of ['map_audit_no','public_only_flag','classified_lexicon','flag_refs']) assert('keyword ' + kw, t.includes(kw));

// Redis 键
const redisKeys = (t.match(/dfe:[a-z:]+/g) || []);
assert('redis keys >= 8', new Set(redisKeys).size >= 8, new Set(redisKeys).size + ' keys');

// 核心 DDL 表齐全
for (const tb of ['dfe_domain','dfe_lesson','dfe_item','dfe_map','dfe_session','dfe_answer_log','dfe_map_drill','dfe_map_drill_log','dfe_profile','dfe_item_mastery','dfe_daily_draw','dfe_outbox']) {
  assert('table ' + tb, t.includes('CREATE TABLE ' + tb));
}

// Outbox 事件白名单
for (const ev of ['dfe.session.finished','dfe.item.mastered','dfe.drill.completed','dfe.profile.updated','dfe.content.published']) {
  assert('event ' + ev, t.includes(ev));
}

// 埋点 module=defense
assert('module=defense', t.includes('module=defense'));

// 关键红线关键词
for (const kw of ['审图号','零 LLM','单活跃','零自由文本','网格键','DEFENSE_LITERACY','国防教育法']) assert('keyword ' + kw, t.includes(kw));

console.log(ok ? 'ALL PASSED' : 'HAS FAILURES');
process.exit(ok ? 0 : 1);
