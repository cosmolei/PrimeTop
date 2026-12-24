// 批次一百一十六 GSE 引擎核验:围栏平衡 / UTF-8 无 BOM / 码段断言 / 章节齐全 / 零 TODO / 关键标记
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '服务端-地理研学与地图技能训练引擎-详细设计.md');
const buf = fs.readFileSync(file);
const t = buf.toString('utf8');

let ok = true;
const fail = (m) => { ok = false; console.log('FAIL: ' + m); };

// 1. UTF-8 无 BOM
if (buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) fail('存在 BOM');
else console.log('OK: UTF-8 无 BOM');

// 2. 围栏平衡(``` 计数偶数,逐行)
const lines = t.split('\n');
let fence = 0;
for (const l of lines) { if (/^```/.test(l)) fence++; }
if (fence % 2 !== 0) fail('围栏未闭合: ' + fence); else console.log('OK: 围栏 ' + fence + '/2=' + fence / 2 + ' BALANCED');

// 3. mermaid 块
const mm = (t.match(/```mermaid/g) || []).length;
console.log('OK: mermaid 块 ' + mm + ' 个');
if (mm < 4) fail('mermaid 块不足 4 个');

// 4. 错误码段断言:39200-39299 声明存在,且不越界到 39xxx 其他段
if (!t.includes('39200-39229')) fail('缺少学生端码段声明');
if (!t.includes('39240-39259')) fail('缺少管理端码段声明');
const codes = [...new Set((t.match(/(?<![0-9])39[0-9]{3}(?![0-9])/g) || []))].sort();
const out = codes.filter(c => c < '39200' || c > '39299');
if (out.length) fail('越界错误码: ' + out.join(',')); else console.log('OK: 错误码 ' + codes.length + ' 项全在 39200-39299');

// 5. 章节齐全(18 章)
const secs = ['## 1. 概述','## 2. 整体架构','## 3. 核心数据结构','## 4. 核心算法与管线','## 5. AI 讲解与安全静态卡','## 6. API 接口设计','## 7. 关键代码示例','## 8. 状态流转','## 9. 幂等与并发','## 10. 领域事件','## 11. 错误处理','## 12. 缓存与性能','## 13. 安全与合规','## 14. 监控指标','## 15. 测试要点','## 16. 与其他文档的关系','## 17. 验收场景','## 18. 维护记录'];
for (const s of secs) if (!t.includes(s)) fail('缺章节: ' + s);
if (ok) console.log('OK: 18 章齐全');

// 6. 零 TODO / 零占位
if (/(TODO|待补|占位|xxx)/i.test(t)) fail('存在 TODO/占位'); else console.log('OK: 零 TODO 零占位');

// 7. 关键守卫标记
for (const g of ['G1','G3','G7','G12','39245','39216','39217','39220','GSE_EXPLAIN_V1','gse_outbox','gse_map_asset','gse_field_log','risk_noted','grantToken','module=gse','GRID_NEAR'])
  if (!t.includes(g)) fail('缺关键标记: ' + g);
if (ok) console.log('OK: 关键标记齐全');

// 8. 行数
console.log('行数: ' + lines.length);
if (lines.length < 700) fail('行数过少: ' + lines.length);

console.log(ok ? '=== GSE VERIFY PASSED ===' : '=== GSE VERIFY FAILED ===');
process.exit(ok ? 0 : 1);
