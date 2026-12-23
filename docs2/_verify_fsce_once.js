// 一次性核验: 节日节气传统文化学习引擎(FSCE) 详细设计
const fs = require('fs');
const FILE = __dirname + '/服务端-节日节气传统文化学习引擎-详细设计.md';
const t = fs.readFileSync(FILE, 'utf8');
let ok = true;
const assert = (name, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' | ' + detail : '')); if (!cond) ok = false; };

const fences = (t.match(/```/g) || []).length;
assert('fences balanced', fences % 2 === 0, fences + ' fences');

assert('no TODO', !/TODO/.test(t));

const bom = fs.readFileSync(FILE).subarray(0, 3);
assert('no BOM', !(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF));

// 错误码表内全部 449xx
const tableLines = t.split('\n').filter(l => /^\| 449\d\d \|/.test(l));
const codes = [...new Set(tableLines.map(l => l.trim().split('|')[1].trim()))].sort();
assert('error code table rows', codes.length >= 20, codes.length + ' rows');
const outOfRange = codes.filter(c => +c < 44900 || +c > 44999);
assert('error codes within 44900-44999', outOfRange.length === 0, outOfRange.join(',') || 'all in range');

// 全文五位数扫描:除 449xx 外不得出现其他 44xxx 段业务码(允许年份等五位数但 44xxx 段必须唯一归属本引擎)
const all44 = [...new Set((t.match(/\b44\d{3}\b/g) || []))].sort();
const bad44 = all44.filter(c => !/^449\d\d$/.test(c));
assert('no alien 44xxx codes', bad44.length === 0, bad44.join(',') || 'only 449xx');

// 学生端 13 项 200 语义帧齐全(在 §10 错误码表行内判定)
const studentCodes = ['44901','44902','44903','44904','44905','44906','44907','44908','44909','44910','44911','44912'];
for (const c of studentCodes) {
  const line = tableLines.find(l => l.includes('| ' + c + ' |'));
  assert('semantic-frame ' + c + ' marked 200', line ? line.includes('200') : false);
}

// FSCEC 符号映射 1:1(44940 起管理端为 FSCE-0xx,学生端为 FSCEC-00x)
for (const [num, sym] of [['44901','FSCE-001'],['44912','FSCE-012'],['44940','FSCE-040'],['44999','FSCE-500']]) {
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

// AC01-AC18 全覆盖(有序列表格式)
for (let i = 1; i <= 18; i++) { const n = 'AC' + String(i).padStart(2, '0'); assert(n, t.includes(n)); }

// 七题型与六子域枚举
for (const ty of ['SELECT','MULTI','MATCH','SORT','FILL','JUDGE','SCENARIO']) assert('type ' + ty, t.includes(ty));
for (const dm of ['FEST_TRAD','SOLAR_TERM','CUSTOM_PRACT','CALENDAR_SCI','POEM_LINK','FOOD_CULT']) assert('domain ' + dm, t.includes(dm));

// 二十四节气固定枚举 24 项
const terms = ['LICHUN','YUSHUI','JINGZHE','CHUNFEN','QINGMING','GUYU','LIXIA','XIAOMAN','MANGZHONG','XIAZHI','XIAOSHU','DASHU','LIQIU','CHUSHU','BAILU','QIUFEN','HANLU','SHUANGJIANG','LIDONG','XIAOXUE','DAXUE','DONGZHI','XIAOHAN','DAHAN'];
const missingTerms = terms.filter(x => !t.includes(x));
assert('24 solar terms all present', missingTerms.length === 0, missingTerms.join(',') || '24/24');

// mermaid 图存在
assert('has mermaid', (t.match(/```mermaid/g) || []).length >= 4, (t.match(/```mermaid/g) || []).length + ' mermaid blocks');

console.log(ok ? 'ALL CHECKS PASSED' : 'CHECKS FAILED');
process.exit(ok ? 0 : 1);
