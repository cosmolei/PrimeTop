// 一次性核验: 手抄报创作引导引擎(HPCE) 详细设计
const fs = require('fs');
const t = fs.readFileSync(__dirname + '/服务端-手抄报创作引导引擎-详细设计.md', 'utf8');
let ok = true;
const assert = (name, cond, detail) => { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' | ' + detail : '')); if (!cond) ok = false; };

const fences = (t.match(/```/g) || []).length;
assert('fences balanced', fences % 2 === 0, fences + ' fences');

assert('no TODO', !/TODO/.test(t));

const bom = fs.readFileSync(__dirname + '/服务端-手抄报创作引导引擎-详细设计.md').subarray(0, 3);
assert('no BOM', !(bom[0] === 0xEF && bom[1] === 0xBB && bom[2] === 0xBF));

const tableLines = t.split('\n').filter(l => /^\| 4[0-9]{4} \|/.test(l));
const codes = [...new Set(tableLines.map(l => l.trim().split('|')[1].trim()))].sort();
const outOfRange = codes.filter(c => +c < 43900 || +c > 43999);
assert('error codes within 43900-43999', outOfRange.length === 0, outOfRange.join(',') || 'all ' + codes.length + ' codes in range');

// 声明的 200 语义帧必须在表中标注
for (const c of ['43904', '43907', '43913']) {
  const line = t.split('\n').find(l => l.includes('| ' + c + ' |'));
  assert('semantic-frame ' + c + ' marked 200', line ? line.includes('200 语义') : false);
}

// 必备章节齐全
for (const sec of ['## 1. 模块概述', '## 2. 整体架构', '## 3. 核心数据结构', '## 4. API 接口设计', '## 5. 核心流程', '## 6. 状态机与守卫', '## 7. 幂等与并发', '## 8. 领域事件', '## 9. 错误码', '## 10. 降级矩阵', '## 14. 验收场景', '## 16. 维护记录']) {
  assert('section: ' + sec, t.includes(sec));
}

// 守卫 G1-G12 全覆盖
for (let i = 1; i <= 12; i++) assert('G' + i, t.includes('| G' + i + ' |'));

// AC01-AC16 全覆盖
for (let i = 1; i <= 16; i++) { const n = 'AC' + String(i).padStart(2, '0'); assert(n, t.includes('| ' + n + ' |')); }

console.log(ok ? 'ALL CHECKS PASSED' : 'CHECKS FAILED');
process.exit(ok ? 0 : 1);
