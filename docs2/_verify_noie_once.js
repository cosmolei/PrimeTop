// 批次一百一十五 NOIE 引擎核验:围栏平衡 / UTF-8 无 BOM / 码段断言 / 章节齐全 / 零 TODO / 关键标记 / G4 禁词
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '服务端-信息学奥赛训练引擎-详细设计.md');
const buf = fs.readFileSync(file);
const t = buf.toString('utf8');

let ok = true;
const fail = (m) => { ok = false; console.log('FAIL: ' + m); };

// 1. UTF-8 无 BOM
if (buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF) fail('存在 BOM');
else console.log('OK: UTF-8 无 BOM');

// 2. 围栏平衡
const lines = t.split('\n');
let fence = 0;
for (const l of lines) { if (/^```/.test(l)) fence++; }
if (fence % 2 !== 0) fail('围栏未闭合: ' + fence); else console.log('OK: 围栏 ' + fence + '/2=' + fence / 2 + ' BALANCED');

// 3. mermaid 块
const mm = (t.match(/```mermaid/g) || []).length;
console.log('OK: mermaid 块 ' + mm + ' 个');
if (mm < 4) fail('mermaid 块不足 4 个');

// 4. 错误码段断言:42700-42799 声明存在,且文中全部 5 位 427xx 码在段内
if (!t.includes('42700-42799')) fail('缺少码段声明');
const codes = [...new Set((t.match(/(?<![0-9])427[0-9]{2}(?![0-9])/g) || []))].sort();
const out = codes.filter(c => c < '42700' || c > '42799');
if (out.length) fail('越界错误码: ' + out.join(',')); else console.log('OK: 错误码 ' + codes.length + ' 项全在 42700-42799');

// 5. 章节齐全(18 章)
const secs = ['## 1. 概述','## 2. 整体架构','## 3. 核心数据结构','## 4. 核心算法与管线','## 5. AI 辅导与渐进提示','## 6. API 接口设计','## 7. 关键代码示例','## 8. 状态流转','## 9. 幂等与并发','## 10. 领域事件','## 11. 错误处理','## 12. 缓存与性能','## 13. 安全与合规','## 14. 监控指标','## 15. 测试要点','## 16. 与其他文档的关系','## 17. 验收场景','## 18. 维护记录'];
const miss = secs.filter(s => !t.includes(s));
if (miss.length) fail('缺章节: ' + miss.join(' | ')); else console.log('OK: 18 章齐全');

// 6. 零 TODO / 零占位(排除"占位符"类正常词,只查 TODO 与待定)
if (/(TODO|待补|待定)/i.test(t)) fail('存在 TODO/占位'); else console.log('OK: 零 TODO');

// 7. 关键守卫标记
for (const g of ['G1','G4','G6','G12','42709','42710','42716','42720','42729','42744','42743','NOIE_EXPLAIN_V1','noie_outbox','noie_submission_case','noie_domain','noie:judge:sem','COMPETITION_CODING','code_cipher','NoieComparator','TOKEN_SEQ','subtask'])
  if (!t.includes(g)) fail('缺关键标记: ' + g);
if (ok) console.log('OK: 关键标记齐全');

// 8. 学生端响应示例禁测试数据键(G4):先剔除反引号引用键(声明文本),再扫描 6.3 示例块
const sec63raw = t.split('### 6.3')[1] ? t.split('### 6.3')[1].split('### 6.4')[0] : '';
const sec63 = sec63raw.replace(/`[^`]*`/g, '');
if (/answerKey|expectedOutput|caseInput|caseOutput/.test(sec63)) fail('6.3 题面示例泄漏测试数据键');
else console.log('OK: 6.3 题面零测试数据键');
if (!/零测试数据/.test(sec63)) fail('6.3 缺零测试数据声明');

// 9. 行数
console.log('行数: ' + lines.length);
if (lines.length < 600) fail('行数过少: ' + lines.length);

console.log(ok ? '=== NOIE VERIFY PASSED ===' : '=== NOIE VERIFY FAILED ===');
process.exit(ok ? 0 : 1);
