// 一次性核验: 七巧板与拼图空间思维训练引擎(TPE) 详细设计
const fs = require('fs');
const FILE = __dirname + '/服务端-七巧板与拼图空间思维训练引擎-详细设计.md';
const t = fs.readFileSync(FILE, 'utf8');
let ok = true;
const assert = (name, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' | ' + detail : '')); if (!cond) ok = false; };

const fences = (t.match(/```/g) || []).length;
assert('fences balanced', fences % 2 === 0, fences + ' fences');

assert('no TODO', !/TODO/.test(t));

const bom = fs.readFileSync(FILE).subarray(0, 3);
assert('no BOM', !(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF));

// 错误码表内全部 424xx
const tableLines = t.split('\n').filter(l => /^\| 424\d\d \|/.test(l));
const codes = [...new Set(tableLines.map(l => l.trim().split('|')[1].trim()))].sort();
assert('error code table rows', codes.length >= 20, codes.length + ' rows');
const outOfRange = codes.filter(c => +c < 42400 || +c > 42499);
assert('error codes within 42400-42499', outOfRange.length === 0, outOfRange.join(',') || 'all in range');

// 全文五位数扫描:除 424xx 外不得出现其他 42xxx 段数字
const all42 = [...new Set((t.match(/\b42\d{3}\b/g) || []))].sort();
const bad42 = all42.filter(c => !/^424\d\d$/.test(c));
assert('no alien 42xxx numbers', bad42.length === 0, bad42.join(',') || 'only 424xx');

// 学生端 12 项 200 语义帧齐全
const studentCodes = ['42401','42402','42403','42404','42405','42406','42407','42408','42409','42410','42411','42412'];
for (const c of studentCodes) {
  const line = tableLines.find(l => l.includes('| ' + c + ' |'));
  assert('semantic-frame ' + c + ' marked 200', line ? line.includes('200') : false);
}

// TPE 符号映射 1:1
for (const [num, sym] of [['42401','TPE-001'],['42412','TPE-012'],['42440','TPE-040'],['42499','TPE-500']]) {
  assert('symbol ' + sym + ' for ' + num, t.includes('| ' + num + ' | ' + sym + ' |'));
}

// 必备章节齐全
for (const sec of ['## 1. 概述','## 2. 整体架构','## 3. 核心数据结构','## 4. API 接口设计','## 5. 核心流程','## 6. 关键代码示例','## 7. 守卫规则','## 8. 幂等与并发','## 9. 事件 Outbox','## 10. 错误码','## 11. 降级矩阵与性能','## 12. 监控指标','## 13. 合规红线','## 14. 契约对齐','## 15. 埋点事件','## 16. 验收场景','## 17. 关联文档','## 18. 维护记录']) {
  assert('section: ' + sec, t.includes(sec));
}

// 守卫 G1-G12 / 降级 D1-D10 / 监控 M1-M10 / 合规 C1-C10 / 契约 R1-R14 全覆盖
for (let i = 1; i <= 12; i++) assert('G' + i, t.includes('| G' + i + ' |'));
for (let i = 1; i <= 10; i++) assert('D' + i, t.includes('D' + i));
for (let i = 1; i <= 10; i++) assert('M' + i, t.includes('M' + i));
for (let i = 1; i <= 10; i++) assert('C' + i, t.includes('| C' + i + ' |'));
for (let i = 1; i <= 14; i++) assert('R' + i, t.includes('R' + i));

// AC01-AC18 全覆盖
for (let i = 1; i <= 18; i++) { const n = 'AC' + String(i).padStart(2, '0'); assert(n, t.includes(n)); }

// 七题型与六子域枚举
for (const ty of ['SELECT','MULTI','MATCH','SORT','FILL','JUDGE','PLACEMENT']) assert('type ' + ty, t.includes(ty));
for (const dm of ['TANGRAM_CLASSIC','TANGRAM_VARIANT','TRANSFORM','AREA_EQ','SYMMETRY','SCENARIO']) assert('domain ' + dm, t.includes(dm));

// 核心表与键
for (const tbl of ['tpe_puzzle','tpe_solution','tpe_session','tpe_answer_log','tpe_creation','tpe_profile','tpe_outbox','tpe_daily_draw']) assert('table ' + tbl, t.includes(tbl));

// mermaid 图存在(>=4)
assert('has mermaid', (t.match(/```mermaid/g) || []).length >= 4, (t.match(/```mermaid/g) || []).length + ' mermaid blocks');

console.log(ok ? 'ALL CHECKS PASSED' : 'CHECKS FAILED');
process.exit(ok ? 0 : 1);
