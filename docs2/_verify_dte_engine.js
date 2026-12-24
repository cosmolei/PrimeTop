// 一次性核验: 服务端-戏剧课本剧表演训练引擎(DTE) 详细设计
const fs = require('fs');
const FILE = __dirname + '/服务端-戏剧课本剧表演训练引擎-详细设计.md';
const t = fs.readFileSync(FILE, 'utf8');
let ok = true;
const assert = (name, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' | ' + detail : '')); if (!cond) ok = false; };

const fences = (t.match(/```/g) || []).length;
assert('fences balanced', fences % 2 === 0, fences + ' fences');

assert('no TODO', !/TODO/.test(t));

const bom = fs.readFileSync(FILE).subarray(0, 3);
assert('no BOM', !(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF));

// 学生端错误码表行(43505* 带星号语义帧标记)
const codeRows = t.split('\n').filter(l => /^\|\s*43\d{3}\*?\s*\|/.test(l));
const codes = [...new Set(codeRows.map(l => l.trim().split('|')[1].trim().replace('*', '')))].sort();
assert('student error code rows >= 27', codes.length >= 27, codes.length + ' rows');
const outOfRange = codes.filter(c => c !== '43599' && (+c < 43500 || +c > 43529));
assert('student codes within 43500-43529', outOfRange.length === 0, outOfRange.join(',') || 'all in range');

// 全文五位数扫描:435xx 段必须唯一归属本引擎(排除时间戳噪声 17554435xxxxx)
const all43 = [...new Set((t.match(/(?<![0-9])43\d{3}(?![0-9])/g) || []))].sort();
const bad43 = all43.filter(c => +c < 43500 || +c > 43599);
assert('no alien 43xxx codes', bad43.length === 0, bad43.join(',') || 'only 435xx');

// 学生端 200 语义帧标记(*)
const starCodes = ['43505','43506','43507','43509','43510','43511','43512','43515','43516','43518','43519','43520','43521','43524','43525','43526'];
for (const c of starCodes) {
  const line = codeRows.find(l => l.includes('| ' + c + '*') || l.includes('| ' + c + ' |'));
  assert('semantic-frame ' + c + ' marked *', line ? line.trim().split('|')[1].includes('*') : false);
}

// 管理端码(散文式列出):存在且声明不透传
const adminCodes = ['43540','43541','43542','43543','43544','43545','43546','43547','43548','43559'];
const adminPara = t.split('\n').find(l => l.includes('管理端(不透传学生端)') && l.includes('43540'));
assert('admin paragraph exists & 不透传', !!adminPara && adminPara.includes('不透传'));
for (const c of adminCodes) assert('admin code ' + c, t.includes(c));
assert('fence code 43599', t.includes('43599'));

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
for (const ty of ['SELECT','MULTI','MATCH','ORDER','JUDGE','SCENARIO','CASTING']) assert('type ' + ty, t.includes(ty));
for (const dm of ['SCRIPT_STUDY','LINE_READ','ROLE_EXPRESS','STAGE_PLAN','IMPROV']) assert('subdomain ' + dm, t.includes(dm));

// 五维画像
for (const dim of ['m_line','m_emotion','m_rhythm','m_comprehension','m_creativity']) assert('dimension ' + dim, t.includes(dim));

// Redis 键
const redisKeys = (t.match(/dte:[a-z:]+/g) || []);
assert('redis keys >= 8', new Set(redisKeys).size >= 8, new Set(redisKeys).size + ' keys');

// 核心 DDL 表齐全
for (const tb of ['dte_domain','dte_play','dte_role','dte_scene','dte_item','dte_session','dte_answer_log','dte_line_take','dte_performance','dte_improv_template','dte_daily_draw','dte_profile','dte_outbox']) {
  assert('table ' + tb, t.includes('CREATE TABLE ' + tb));
}

// Outbox 事件白名单
for (const ev of ['dte.session.finished','dte.scene.passed','dte.performance.published','dte.profile.updated','dte.content.published','dte.improv.submitted']) {
  assert('event ' + ev, t.includes(ev));
}

// 埋点 module=drama
assert('module=drama', t.includes('module=drama'));

// 关键红线关键词
for (const kw of ['snapshot_hash','FAMILY','24h','单活跃','零自由文本','版权','熔断']) assert('keyword ' + kw, t.includes(kw));

// mermaid 状态机存在
assert('has mermaid', (t.match(/```mermaid/g) || []).length >= 3);

console.log(ok ? 'ALL PASSED' : 'HAS FAILURES');
process.exit(ok ? 0 : 1);
