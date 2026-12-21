// 客户端-对联学习页面架构与交互设计 核验脚本（批次八十二）
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '客户端-对联学习页面架构与交互设计-详细设计.md');
const buf = fs.readFileSync(file);
const text = buf.toString('utf8');
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS' : 'FAIL') + ' - ' + msg); if (!cond) fail++; };

// 1. UTF-8 no BOM
ok(buf[0] !== 0xEF || buf[1] !== 0xBB || buf[2] !== 0xBF, 'UTF-8 无 BOM');

// 2. Fence balance (col-0 strict, same as prior verifiers)
const lines = text.split(/\r?\n/);
let open = false, count = 0;
for (const ln of lines) {
  if (ln.startsWith('```')) { open = !open; count++; }
}
ok(count % 2 === 0 && !open, `CommonMark 严格围栏 BALANCED (${count}/2=${count/2} 块)`);

// 3. No TODO/占位/未实现 markers
ok(!/TODO|FIXME|TBD|UnimplementedError|待补|待完善/.test(text), '零 TODO/占位/UnimplementedError');

// 4. Server codes coverage: 49601-49625 + 49630 must all appear
const serverCodes = [];
for (let c = 49601; c <= 49625; c++) serverCodes.push(c);
serverCodes.push(49630);
const missing = serverCodes.filter(c => !text.includes(String(c)));
ok(missing.length === 0, `服务端 26 码全覆盖 (缺失: ${missing.join(',') || '无'})`);

// 5. CPLC numbering continuity: CPLC-001~026 + CPLC-500
const cplc = new Set([...text.matchAll(/CPLC-(\d{3})/g)].map(m => m[1]));
let gaps = [];
for (let i = 1; i <= 22; i++) { const k = String(i).padStart(3, '0'); if (!cplc.has(k)) gaps.push(k); }
ok(gaps.length === 0, `CPLC-001~022 连续 (缺失: ${gaps.join(',') || '无'})`);
ok(cplc.has('500'), 'CPLC-500 存在');

// 6. Zero new numeric error codes: scan for 4xxxx/5xxxx codes not in server set
const found = new Set([...text.matchAll(/\b([45]\d{4})\b/g)].map(m => m[1]));
const serverSet = new Set(serverCodes.map(String));
const extra = [...found].filter(c => !serverSet.has(c));
ok(extra.length === 0, `零新增数字错误码 (违规: ${extra.join(',') || '无'})`);

// 7. Structural completeness
const needSections = ['## 1. 概述','## 2. 信息架构与页面地图','## 3. 数据模型与 API 契约','## 4. 页面详细设计','## 5. 分龄交互适配参数矩阵','## 6. 状态机','## 7. 关键代码示例','## 8. 错误处理与降级','## 9. 合规红线','## 10. 埋点事件','## 11. 性能设计','## 12. 契约对齐','## 13. 验收场景','## 14. 关联文档','## 15. 维护记录'];
const missSec = needSections.filter(s => !text.includes(s));
ok(missSec.length === 0, `15 章完整 (缺失: ${missSec.join(' | ') || '无'})`);

// 8. AC count
const acs = new Set([...text.matchAll(/AC(\d{2})/g)].map(m => m[1]));
ok(acs.size === 18, `验收 AC01~AC18 共 18 条 (实际 ${acs.size})`);

// 9. R count (R1-R14)
const rs = new Set([...text.matchAll(/\bR(\d{1,2})\b/g)].map(m => m[1]).filter(n => +n >= 1 && +n <= 14));
ok(rs.size === 14, `契约 R1~R14 共 14 条 (实际 ${rs.size})`);

// 10. UI-G count
const uigs = new Set([...text.matchAll(/UI-G(\d{1,2})/g)].map(m => m[1]));
ok(uigs.size === 12, `守卫 UI-G1~G12 共 12 条 (实际 ${uigs.size})`);

// 11. No answer-key fields in Dart model section (rough check: assertNoJudgeKeys exists)
ok(text.includes('assertNoJudgeKeys'), 'DTO 禁词断言存在（UI-G2）');
// 12. RETRY no-score rule present
ok(text.includes('UI-G7') && text.includes('RETRY'), 'RETRY 不露分规则存在（UI-G7）');
// 13. Frozen items F1-F6
const fs6 = new Set([...text.matchAll(/\bF([1-6])\b/g)].map(m => m[1]));
ok(fs6.size === 6, `联调冻结项 F1~F6 (实际 ${fs6.size})`);

// 14. line count
const lc = lines.length;
ok(lc > 600, `行数 ${lc} > 600`);

console.log(fail === 0 ? '\nALL CHECKS PASSED' : `\n${fail} CHECKS FAILED`);
process.exit(fail === 0 ? 0 : 1);
