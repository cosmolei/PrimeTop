// 一次性核验: 服务端-正念情绪训练引擎(METE) 详细设计 v1.1
const fs = require('fs');
const FILE = __dirname + '/服务端-正念情绪训练引擎-详细设计.md';
const t = fs.readFileSync(FILE, 'utf8');
let ok = true;
const assert = (name, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' | ' + detail : '')); if (!cond) ok = false; };

const fences = (t.match(/```/g) || []).length;
assert('fences balanced', fences % 2 === 0, fences + ' fences');

assert('no TODO', !/TODO/.test(t));

const bom = fs.readFileSync(FILE).subarray(0, 3);
assert('no BOM', !(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF));

// 学生端错误码表行(443xx,可带 *)
const codeRows = t.split('\n').filter(l => /^\|\s*443\d{2}\*?\s*\|/.test(l));
const codes = [...new Set(codeRows.map(l => l.trim().split('|')[1].trim().replace('*', '')))].sort();
assert('student error code rows >= 20', codes.length >= 20, codes.length + ' rows');
const outOfRange = codes.filter(c => +c < 44300 || +c > 44359);
assert('error codes within 44300-44359', outOfRange.length === 0, outOfRange.join(',') || 'all in range');

// 全文五位数扫描:443xx 段唯一归属本引擎(44399 仅出现在头部扫描范围声明)
const all44 = [...new Set((t.match(/\b44\d{3}\b/g) || []))].sort();
const bad44 = all44.filter(c => (+c < 44300 || +c > 44359) && c !== '44399');
assert('no alien 44xxx codes', bad44.length === 0, bad44.join(',') || 'only 443xx');

// 200 语义帧(*)齐全
const starCodes = ['44301','44302','44306','44307','44309','44310','44311','44312','44313','44314','44315','44316','44317','44318','44319','44320'];
for (const c of starCodes) {
  const line = codeRows.find(l => l.includes('| ' + c + '*'));
  assert('semantic-frame ' + c + ' marked *', !!line);
}

// 管理端码表行齐全且声明不透传上下文(管理段独立表,不含学生端通道列)
const adminCodes = ['44340','44341','44342','44343','44344','44345','44346','44347','44348','44359'];
for (const c of adminCodes) assert('admin code ' + c, t.includes('| ' + c + ' |'));

// 必备章节齐全(§1-§18)
for (const sec of ['## 1. 概述','## 2. 整体架构','## 3. 核心数据结构','## 4. 核心算法与流程','## 5. API 接口设计','## 6. 关键代码示例','## 7. 幂等与并发','## 8. 状态机与守卫','## 9. 降级矩阵','## 10. 事件 Outbox','## 11. 错误码','## 12. 监控指标','## 13. 合规红线','## 14. 契约对齐','## 15. 埋点事件','## 16. 验收场景','## 17. 关联文档','## 18. 维护记录']) {
  assert('section: ' + sec, t.includes(sec));
}

// G1-G12 / D1-D10 / M1-M10 / C1-C10 / R1-R14 / AC01-AC18
for (let i = 1; i <= 12; i++) assert('G' + i, t.includes('| G' + i + ' '));
for (let i = 1; i <= 10; i++) assert('D' + i, t.includes('| D' + i + ' '));
for (let i = 1; i <= 10; i++) assert('M' + i, t.includes('| M' + i + ' '));
for (let i = 1; i <= 10; i++) assert('C' + i, t.includes('| C' + i + ' '));
for (let i = 1; i <= 14; i++) assert('R' + i, t.includes('R' + i));
for (let i = 1; i <= 18; i++) { const n = 'AC' + String(i).padStart(2, '0'); assert(n, t.includes('| ' + n + ' |')); }

// 五子域与七题型
for (const dm of ['BREATH','GROUNDING','LABEL','SCAN','REFRAME']) assert('subdomain ' + dm, t.includes(dm));
for (const ty of ['METE_SELECT','METE_MATCH','METE_ORDER','METE_SCALE','METE_PAIR','METE_SCENARIO','METE_FOLLOW']) assert('type ' + ty, t.includes(ty));

// Redis 八键
const redisKeys = (t.match(/mete:[a-z:]+/g) || []);
assert('redis keys >= 8', new Set(redisKeys).size >= 8, new Set(redisKeys).size + ' keys');

// 十二表 DDL 齐全
for (const tb of ['mete_course','mete_item','mete_breath_pattern','mete_protocol','mete_emotion_lexicon','mete_session','mete_answer_log','mete_practice_log','mete_journal','mete_profile','mete_item_mastery','mete_daily_draw','mete_outbox']) {
  assert('table ' + tb, t.includes(tb));
}

// Outbox 7 事件
for (const ev of ['mete.session.finished','mete.item.mastered','mete.practice.followed','mete.journal.written','mete.daily.drawn','mete.content.published','mete.account.deleted']) {
  assert('event ' + ev, t.includes(ev));
}

// 埋点 module=mindful
assert('module=mindful', t.includes('module=mindful'));

// 客户端映射 METEC
assert('METEC mapping', t.includes('METEC-001~023') && t.includes('METEC-500'));

// 关键红线关键词
for (const kw of ['estimated_flag','一日一篇','单活跃','词表','零自由文本','断言词表','呼吸协议','MINDFUL_TRAINING']) assert('keyword ' + kw, t.includes(kw));

// mermaid 图至少 3 个(§2.1 架构 + §8.1/8.2/8.3)
const mermaids = (t.match(/```mermaid/g) || []).length;
assert('mermaid diagrams >= 4', mermaids >= 4, mermaids + ' mermaid');

console.log(ok ? 'ALL PASSED' : 'HAS FAILURES');
process.exit(ok ? 0 : 1);
