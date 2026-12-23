// 一次性核验: 家庭科学小实验引擎(HSE) 详细设计 (批次一百零五)
const fs = require('fs');
const FILE = __dirname + '/服务端-家庭科学小实验引擎-详细设计.md';
const t = fs.readFileSync(FILE, 'utf8');
let ok = true;
const assert = (name, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' | ' + detail : '')); if (!cond) ok = false; };

// 1. 围栏平衡
const fences = (t.match(/```/g) || []).length;
assert('fences balanced', fences % 2 === 0, fences + ' fences');

// 2. 零 TODO
assert('no TODO', !/TODO/.test(t));

// 3. UTF-8 无 BOM
const bom = fs.readFileSync(FILE).subarray(0, 3);
assert('no BOM', !(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF));

// 4. 错误码全部落在 44100-44199 段
const tableLines = t.split('\n').filter(l => /^\| 441[0-9]{2} \|/.test(l));
const codes = [...new Set(tableLines.map(l => l.trim().split('|')[1].trim()))].sort();
const outOfRange = codes.filter(c => +c < 44100 || +c > 44199);
assert('error codes within 44100-44199', outOfRange.length === 0, outOfRange.join(',') || 'all ' + codes.length + ' codes in range');

// 5. 必备章节齐全
for (const sec of ['## 1. 概述', '## 2. 整体架构', '## 3. 核心数据结构', '## 4. API 接口设计', '## 5. 核心流程', '## 6. 关键代码示例', '## 7. 守卫规则', '## 8. 幂等与并发', '## 9. 事件 Outbox', '## 10. 错误码', '## 11. 降级矩阵与性能', '## 12. 监控指标', '## 13. 合规红线', '## 14. 契约对齐', '## 15. 埋点事件', '## 16. 验收场景', '## 17. 关联文档', '## 18. 维护记录']) {
  assert('section: ' + sec, t.includes(sec));
}

// 6. 守卫 G1-G12 全覆盖
for (let i = 1; i <= 12; i++) assert('G' + i, t.includes('| G' + i + ' |'));

// 7. 降级 D1-D10 全覆盖
for (let i = 1; i <= 10; i++) assert('D' + i, t.includes('| D' + i + ' |'));

// 8. 监控 M1-M10 全覆盖
for (let i = 1; i <= 10; i++) assert('M' + i, t.includes('| M' + i + ' |'));

// 9. 合规 C1-C10 全覆盖
for (let i = 1; i <= 10; i++) assert('C' + i, t.includes('| C' + i + ' |'));

// 10. 契约 R1-R14 全覆盖
for (let i = 1; i <= 14; i++) assert('R' + i, t.includes('R' + i + ' '));

// 11. 验收 AC01-AC18 全覆盖
for (let i = 1; i <= 18; i++) { const n = 'AC' + String(i).padStart(2, '0'); assert(n, t.includes('| ' + n + ' |') || t.includes('. ' + n + ' ')); }

// 12. 12 项 200 语义帧标注
const semFrames = ['44101', '44102', '44103', '44104', '44105', '44106', '44107', '44108', '44109', '44110', '44111', '44112'];
const errLine = c => t.split('\n').find(l => new RegExp('^\\\\| ' + c + ' \\| HSE-').test(l));
for (const c of semFrames) {
  const line = errLine(c);
  assert('semantic-frame ' + c + ' marked 200', line ? line.includes('| 200 |') : false);
}

// 13. 管理端码标注不透传
for (const c of ['44140', '44141', '44142', '44143', '44144', '44145', '44146']) {
  const line = errLine(c);
  assert('admin-code ' + c + ' not-transparent', line ? line.includes('不透传') : false);
}

// 14. 红线断言:零答案泄漏 / S3 认知版 / SAFETY 零 LLM / 零自由文本
assert('no answer leak field in responses', !/\"correct_json\"/.test(t.split('### 4.1')[1] || ''));
assert('S3 cognitive-only red line', t.includes('S3') && t.includes('认知版'));
assert('SAFETY zero-LLM', t.includes('SAFETY 类零 LLM') || t.includes('SAFETY 类讲解零 LLM'));
assert('zero free text', t.includes('零自由文本'));
assert('batch 105', t.includes('批次一百零五'));

// 15. mermaid 图存在
const mermaidCount = (t.match(/```mermaid/g) || []).length;
assert('mermaid diagrams >= 3', mermaidCount >= 3, mermaidCount + ' mermaid blocks');

console.log(ok ? 'ALL CHECKS PASSED' : 'CHECKS FAILED');
process.exit(ok ? 0 : 1);
