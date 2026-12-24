// 一次性核验: 服务端-防欺凌自我保护训练引擎(SABE) 详细设计
const fs = require('fs');
const FILE = __dirname + '/服务端-防欺凌自我保护训练引擎-详细设计.md';
const t = fs.readFileSync(FILE, 'utf8');
let ok = true;
const assert = (name, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' | ' + detail : '')); if (!cond) ok = false; };

const fences = (t.match(/```/g) || []).length;
assert('fences balanced', fences % 2 === 0, fences + ' fences');

assert('no TODO', !/TODO/.test(t));

const bom = fs.readFileSync(FILE).subarray(0, 3);
assert('no BOM', !(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF));

// 学生端错误码表行(44005* 带星号语义帧标记)
const codeRows = t.split('\n').filter(l => /^\|\s*44\d{3}\*?\s*\|/.test(l));
const codes = [...new Set(codeRows.map(l => l.trim().split('|')[1].trim().replace('*', '')))].sort();
assert('student error code rows >= 24', codes.length >= 24, codes.length + ' rows');
const outOfRange = codes.filter(c => +c < 44000 || +c > 44099);
assert('error codes within 44000-44099', outOfRange.length === 0, outOfRange.join(',') || 'all in range');

// 全文五位数扫描:44xxx 段必须唯一归属本引擎
const all44 = [...new Set((t.match(/\b44\d{3}\b/g) || []))].sort();
const bad44 = all44.filter(c => +c < 44000 || +c > 44099);
assert('no alien 44xxx codes', bad44.length === 0, bad44.join(',') || 'only 440xx');

// 学生端 200 语义帧标记(*):表内码后带星
const starCodes = ['44005','44006','44007','44009','44010','44011','44012','44015','44016','44018','44019','44020','44021'];
for (const c of starCodes) {
  const line = codeRows.find(l => l.includes('| ' + c + '*') || l.includes('| ' + c + ' |'));
  assert('semantic-frame ' + c + ' marked *', line ? line.trim().split('|')[1].includes('*') : false);
}

// 管理端码(散文式列出):存在且该段声明不透传
const adminCodes = ['44040','44041','44042','44043','44044','44045','44046','44047','44048','44059'];
const adminPara = t.split('\n').find(l => l.includes('管理端(不透传学生端)') && l.includes('44040'));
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
for (const ty of ['SELECT','MULTI','MATCH','ORDER','JUDGE','SCENARIO','ROLE_CHOICE']) assert('type ' + ty, t.includes(ty));
for (const dm of ['RECOGNIZE','SEEKHELP','BYSTAND','SELFPROT','NETWORK']) assert('subdomain ' + dm, t.includes(dm));

// 五要素话术键与求助优先词表
for (const el of ['WHO','WHAT','WHEN_WHERE','NEED','EVID']) assert('drill element ' + el, t.includes(el));
for (const lex of ['TELL_PARENT','TELL_TEACHER','ASK_SCHOOL_PSYCH']) assert('help-first lexicon ' + lex, t.includes(lex));

// Redis 键
const redisKeys = (t.match(/sabe:[a-z:]+/g) || []);
assert('redis keys >= 8', new Set(redisKeys).size >= 8, new Set(redisKeys).size + ' keys');

// 核心 DDL 表齐全
for (const tb of ['sabe_domain','sabe_scenario','sabe_item','sabe_help_card','sabe_session','sabe_answer_log','sabe_drill','sabe_drill_log','sabe_profile','sabe_item_mastery','sabe_daily_draw','sabe_outbox']) {
  assert('table ' + tb, t.includes('CREATE TABLE ' + tb));
}

// Outbox 事件白名单
for (const ev of ['sabe.session.finished','sabe.item.mastered','sabe.drill.completed','sabe.profile.updated','sabe.content.published']) {
  assert('event ' + ev, t.includes(ev));
}

// 埋点 module=sabe
assert('module=sabe', t.includes('module=sabe'));

// 关键红线关键词
for (const kw of ['fiction_flag','help_first','12355','单活跃','零自由文本','零 LLM']) assert('keyword ' + kw, t.includes(kw));

console.log(ok ? 'ALL PASSED' : 'HAS FAILURES');
process.exit(ok ? 0 : 1);
